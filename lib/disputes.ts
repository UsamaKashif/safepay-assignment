import { getDisputes, type Dispute } from "@/lib/data";

export type DisputeStatus = Dispute["status"];
export type DisputeFilterTab = "all" | DisputeStatus;

export const DISPUTE_STATUSES = ["new", "investigating", "won", "lost"] as const satisfies readonly DisputeStatus[];

/** Strict, case-sensitive guard for the `status` query param. */
export function isDisputeStatus(value: string): value is DisputeStatus {
  return (DISPUTE_STATUSES as readonly string[]).includes(value);
}

export function isResolved(status: DisputeStatus): boolean {
  return status === "won" || status === "lost";
}

/**
 * The shared status-change rule, used by the PATCH API and the optimistic client
 * update: won/lost stamp `resolvedAt`; reopening clears it. Pure (returns a copy).
 */
export function applyStatusChange(
  dispute: Dispute,
  nextStatus: DisputeStatus,
  now: Date = new Date()
): Dispute {
  if (isResolved(nextStatus)) {
    return { ...dispute, status: nextStatus, resolvedAt: now.toISOString() };
  }
  const { resolvedAt: _removed, ...rest } = dispute;
  return { ...rest, status: nextStatus };
}

/**
 * Mutates the in-memory seed record (never writes JSON) using `applyStatusChange`.
 * Returns the updated record, or `undefined` for an unknown id. Does not validate
 * `status`; callers use `isDisputeStatus`.
 */
export function updateDisputeStatus(
  id: string,
  status: DisputeStatus,
  now: Date = new Date()
): Dispute | undefined {
  const record = getDisputes().find((d) => d.id === id);
  if (!record) return undefined;
  const next = applyStatusChange(record, status, now);
  delete (record as { resolvedAt?: string }).resolvedAt;
  return Object.assign(record, next);
}

export type DisputeStatusCounts = {
  all: number;
  new: number;
  investigating: number;
  won: number;
  lost: number;
};

export function countByStatus(disputes: Dispute[]): DisputeStatusCounts {
  const counts: Omit<DisputeStatusCounts, "all"> = {
    new: 0,
    investigating: 0,
    won: 0,
    lost: 0,
  };
  for (const dispute of disputes) {
    counts[dispute.status as keyof Omit<DisputeStatusCounts, "all">] += 1;
  }
  return { all: disputes.length, ...counts };
}

export function filterDisputesByTab<T extends Dispute>(
  disputes: T[],
  tab: DisputeFilterTab
): T[] {
  if (tab === "all") return disputes;
  return disputes.filter((d) => d.status === tab);
}

/**
 * STRETCH (type-ahead search): case-insensitive substring match on dispute id,
 * transaction id, merchant id, reason or status. Blank query returns everything.
 */
export function searchDisputes<T extends Dispute>(disputes: T[], query: string): T[] {
  const q = query.trim().toLowerCase();
  if (!q) return disputes;
  return disputes.filter((d) =>
    [d.id, d.transactionId, d.merchantId, d.reason, d.status].some((field) =>
      field.toLowerCase().includes(q)
    )
  );
}
