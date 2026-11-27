"use client";

import {
  useMutation,
  useMutationState,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { disputeStatusMeta } from "@/components/StatusBadge";
import type { Dispute } from "@/lib/data";
import { applyStatusChange } from "@/lib/disputes";

export type DisputeWithMerchant = Dispute & { merchantName: string };

export const disputesQueryKey = ["disputes"] as const;
export const updateDisputeStatusMutationKey = ["disputes", "update-status"] as const;

type UpdateDisputeStatusVars = { id: string; status: Dispute["status"] };

/** Ids of disputes with a status change in flight (tracks every pending mutation, not just the latest). */
export function usePendingDisputeIds(): Set<string> {
  const ids = useMutationState({
    filters: { mutationKey: updateDisputeStatusMutationKey, status: "pending" },
    select: (mutation) => (mutation.state.variables as UpdateDisputeStatusVars | undefined)?.id,
  });
  return new Set(ids.filter((id): id is string => typeof id === "string"));
}

function resolveMerchantName(
  merchantId: string,
  merchantNames: Record<string, string> | Map<string, string>
): string {
  if (merchantNames instanceof Map) {
    return merchantNames.get(merchantId) ?? merchantId;
  }
  return merchantNames[merchantId] ?? merchantId;
}

export function useDisputes(
  initialData: DisputeWithMerchant[],
  merchantNames: Record<string, string> | Map<string, string>
) {
  return useQuery({
    queryKey: disputesQueryKey,
    queryFn: async () => {
      const res = await fetch("/api/disputes");
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(typeof body.error === "string" ? body.error : "Request failed");
      }
      const data = (await res.json()) as { disputes: Dispute[] };
      return data.disputes.map((dispute) => ({
        ...dispute,
        merchantName: resolveMerchantName(dispute.merchantId, merchantNames),
      }));
    },
    initialData,
    staleTime: 30_000,
  });
}

export function useUpdateDisputeStatus(opts?: { simulateError?: boolean }) {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationKey: updateDisputeStatusMutationKey,
    mutationFn: async (variables: UpdateDisputeStatusVars) => {
      const qs = opts?.simulateError ? "?simulateError=1" : "";
      const res = await fetch(`/api/disputes${qs}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(variables),
      });
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(typeof body.error === "string" ? body.error : "Request failed");
      }
      const data = (await res.json()) as { dispute: Dispute };
      return data.dispute;
    },
    onMutate: async ({ id, status }) => {
      await queryClient.cancelQueries({ queryKey: disputesQueryKey });
      const previous = queryClient.getQueryData<DisputeWithMerchant[]>(disputesQueryKey);
      const snapshot = previous?.map((row) => ({ ...row }));

      if (previous) {
        queryClient.setQueryData<DisputeWithMerchant[]>(
          disputesQueryKey,
          previous.map((row) => {
            if (row.id !== id) return row;
            const { merchantName } = row;
            return {
              ...applyStatusChange(row, status),
              merchantName,
            };
          })
        );
      }

      return { previous: snapshot };
    },
    onError: (err, { id }, onMutateResult) => {
      const prevRow = onMutateResult?.previous?.find((d) => d.id === id);
      // Roll back only this row so a concurrent change to another row survives.
      if (prevRow) {
        queryClient.setQueryData<DisputeWithMerchant[]>(disputesQueryKey, (current) =>
          current?.map((row) => (row.id === id ? prevRow : row))
        );
      }
      const prevStatus = prevRow?.status ?? "new";
      const revertedLabel =
        disputeStatusMeta[prevStatus]?.label ?? prevStatus;
      toast.error(`Couldn't update dispute ${id}`, {
        description: `${err.message}. Reverted to ${revertedLabel}.`,
      });
    },
    onSuccess: (updated, { id, status }) => {
      const label = disputeStatusMeta[status]?.label ?? status;
      toast.success(`Dispute ${id} marked ${label}`);
      queryClient.setQueryData<DisputeWithMerchant[]>(disputesQueryKey, (current) => {
        if (!current) return current;
        return current.map((row) => {
          if (row.id !== id) return row;
          const { merchantName } = row;
          return { ...updated, merchantName };
        });
      });
    },
    onSettled: async () => {
      // With several rows in flight, refetching after the first one settles
      // could overwrite the others' optimistic rows; wait for the last one.
      if (queryClient.isMutating({ mutationKey: updateDisputeStatusMutationKey }) > 1) return;
      await queryClient.invalidateQueries({ queryKey: disputesQueryKey });
      router.refresh();
    },
  });
}