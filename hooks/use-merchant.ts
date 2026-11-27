"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import type { Merchant } from "@/lib/data";
import {
  formatScheduleCycle,
  PAYOUT_SCHEDULE_OPTIONS,
  type PayoutSchedule,
} from "@/lib/merchant";

export function merchantQueryKey(id: string) {
  return ["merchant", id] as const;
}

export function useMerchant(id: string, initialData: Merchant) {
  return useQuery({
    queryKey: merchantQueryKey(id),
    queryFn: async () => {
      const res = await fetch(`/api/merchants/${id}`);
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(typeof body.error === "string" ? body.error : "Request failed");
      }
      const data = (await res.json()) as { merchant: Merchant };
      return data.merchant;
    },
    initialData,
    staleTime: 30_000,
  });
}

export function useUpdatePayoutSchedule(
  id: string,
  opts?: { simulateError?: boolean }
) {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: async (payoutSchedule: PayoutSchedule) => {
      const qs = opts?.simulateError ? "?simulateError=1" : "";
      const res = await fetch(`/api/merchants/${id}${qs}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ payoutSchedule }),
      });
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(typeof body.error === "string" ? body.error : "Request failed");
      }
      const data = (await res.json()) as { merchant: Merchant };
      return data.merchant;
    },
    onMutate: async (payoutSchedule) => {
      await queryClient.cancelQueries({ queryKey: merchantQueryKey(id) });
      const cached = queryClient.getQueryData<Merchant>(merchantQueryKey(id));
      const previous = cached
        ? { ...cached, contact: { ...cached.contact } }
        : undefined;
      if (previous) {
        queryClient.setQueryData<Merchant>(merchantQueryKey(id), {
          ...previous,
          payoutSchedule,
        });
      }
      return { previous };
    },
    onError: (err, _payoutSchedule, onMutateResult) => {
      if (onMutateResult?.previous) {
        queryClient.setQueryData(
          merchantQueryKey(id),
          onMutateResult.previous
        );
      }
      const prev = onMutateResult?.previous?.payoutSchedule;
      const reverted =
        prev !== undefined ? formatScheduleCycle(prev) : "the previous schedule";
      toast.error("Couldn't update payout schedule", {
        description: `${err.message}. Reverted to ${reverted}.`,
      });
    },
    onSuccess: (updated, payoutSchedule) => {
      const label =
        PAYOUT_SCHEDULE_OPTIONS.find((o) => o.value === payoutSchedule)?.label ??
        formatScheduleCycle(payoutSchedule);
      toast.success(`Payout schedule set to ${label}`);
      queryClient.setQueryData(merchantQueryKey(id), updated);
    },
    onSettled: async () => {
      await queryClient.invalidateQueries({ queryKey: merchantQueryKey(id) });
      router.refresh();
    },
  });
}