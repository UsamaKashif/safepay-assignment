import type { Merchant, Dispute } from "@/lib/data";

/** Aggregate figures shown on the dashboard summary cards. */
export type DashboardMetrics = {
  /** Sum of `totalVolume` across ALL merchants (historical, includes suspended). */
  totalVolume: number;
  /** Sum of `pendingPayout` across all merchants. */
  pendingPayouts: number;
  /** Merchants whose status is not "suspended" ("active", "watch" and new zero-volume ones count). */
  activeMerchants: number;
  totalMerchants: number;
  /** Merchants with `totalVolume <= 0`. */
  merchantsWithoutVolume: number;
  /** Disputes with status "new" or "investigating" (i.e. not "won"/"lost"). */
  openDisputes: number;
};

/** Coerces NaN, Infinity, undefined and non-numbers to 0. */
function finiteOrZero(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

/** Disputes that still need work: status "new" or "investigating" (i.e. not "won"/"lost"). */
export function countOpenDisputes(disputes: readonly Dispute[]): number {
  let open = 0;
  for (const d of disputes) {
    if (d.status === "new" || d.status === "investigating") open += 1;
  }
  return open;
}

/**
 * Pure aggregation over merchants and disputes for the dashboard.
 * Non-finite or missing numeric values count as 0, so totals are never NaN.
 * Inputs are not mutated; empty inputs yield all zeros.
 */
export function summarizeMerchants(
  merchants: readonly Merchant[],
  disputes: readonly Dispute[] = [],
): DashboardMetrics {
  let totalVolume = 0;
  let pendingPayouts = 0;
  let activeMerchants = 0;
  let merchantsWithoutVolume = 0;
  for (const m of merchants) {
    const volume = finiteOrZero(m.totalVolume);
    totalVolume += volume;
    pendingPayouts += finiteOrZero(m.pendingPayout);
    if (m.status !== "suspended") activeMerchants += 1;
    if (volume <= 0) merchantsWithoutVolume += 1;
  }

  return {
    totalVolume,
    pendingPayouts,
    activeMerchants,
    totalMerchants: merchants.length,
    merchantsWithoutVolume,
    openDisputes: countOpenDisputes(disputes),
  };
}

/**
 * Volume-weighted average of `monthlyGrowth` (a ratio, `0.12` = +12%) across merchants.
 *
 * Merchants with no (or non-finite) volume are excluded: they carry no weight, so their `0` growth
 * must not drag the average down. Returns `null` when no merchant has volume (nothing to compare),
 * which also guards the divide-by-zero. Non-finite growth values count as 0.
 *
 * Note this weights by *current* total volume, so it is an approximation of portfolio growth, not
 * the exact figure (that would need prior-period volumes, which the seed doesn't have).
 */
export function weightedMonthlyGrowth(merchants: readonly Merchant[]): number | null {
  let weighted = 0;
  let totalWeight = 0;
  for (const m of merchants) {
    const volume = finiteOrZero(m.totalVolume);
    if (volume <= 0) continue;
    weighted += volume * finiteOrZero(m.monthlyGrowth);
    totalWeight += volume;
  }
  return totalWeight > 0 ? weighted / totalWeight : null;
}

export type MerchantStatusCounts = Record<Merchant["status"], number>;

/** Merchant counts per status (`active`, `watch`, `suspended`). Unknown statuses are ignored. */
export function countMerchantsByStatus(merchants: readonly Merchant[]): MerchantStatusCounts {
  const counts: MerchantStatusCounts = { active: 0, watch: 0, suspended: 0 };
  for (const m of merchants) {
    if (m.status in counts) counts[m.status] += 1;
  }
  return counts;
}

/** Merchants with a payout waiting to be paid (`pendingPayout > 0`). */
export function countMerchantsWithPendingPayout(merchants: readonly Merchant[]): number {
  return merchants.filter((m) => finiteOrZero(m.pendingPayout) > 0).length;
}
