import type { Merchant, Transaction } from "@/lib/data";
import { getTransactions } from "@/lib/data";

export type PayoutSchedule = Merchant["payoutSchedule"];

export const PAYOUT_SCHEDULES = [
  "daily",
  "weekly",
  "monthly",
  "manual",
] as const satisfies readonly PayoutSchedule[];

/** Runtime guard for untrusted input (e.g. the PATCH request body). */
export function isPayoutSchedule(value: unknown): value is PayoutSchedule {
  return (
    typeof value === "string" &&
    (PAYOUT_SCHEDULES as readonly string[]).includes(value)
  );
}

export const PAYOUT_SCHEDULE_OPTIONS: {
  value: PayoutSchedule;
  label: string;
  description: string;
}[] = [
  {
    value: "daily",
    label: "Daily",
    description: "Funds settle and pay out every business day.",
  },
  {
    value: "weekly",
    label: "Weekly",
    description: "Bundled payout once per week.",
  },
  {
    value: "monthly",
    label: "Monthly",
    description: "Single payout on a fixed monthly date.",
  },
  {
    value: "manual",
    label: "Manual",
    description: "Operations releases payouts on request.",
  },
];

export function formatScheduleCycle(schedule: PayoutSchedule): string {
  return schedule.charAt(0).toUpperCase() + schedule.slice(1);
}

/** A merchant with no processed volume yet (e.g. awaiting first transactions). */
export function isNewMerchant(m: Pick<Merchant, "totalVolume">): boolean {
  return m.totalVolume === 0;
}

export type PayoutsEmptyReason = "no-volume" | "suspended" | "none-settled";

/**
 * Why a merchant's recent-payouts list is empty. Only meaningful when the list
 * is empty. Precedence: no volume → suspended → nothing settled yet.
 */
export function getPayoutsEmptyReason(m: Merchant): PayoutsEmptyReason {
  if (isNewMerchant(m)) return "no-volume";
  if (m.status === "suspended") return "suspended";
  return "none-settled";
}

/**
 * Recent payouts source: the seeds have no payout history, so payouts are
 * derived from settled (succeeded) transactions, newest first.
 */
export function getSucceededTransactionsForMerchant(
  merchantId: string,
  transactions: Transaction[] = getTransactions(),
  limit = 10
): Transaction[] {
  return transactions
    .filter((t) => t.merchantId === merchantId && t.status === "succeeded")
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
    .slice(0, limit);
}
