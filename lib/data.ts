import merchants from "@/mock-api/merchants.json";
import transactions from "@/mock-api/transactions.json";
import disputes from "@/mock-api/disputes.json";

type Merchant = (typeof merchants)[number];
type Transaction = (typeof transactions)[number];
type Dispute = (typeof disputes)[number];

export type { Merchant, Transaction, Dispute };

export function getMerchants() {
  return merchants as Merchant[];
}

export function getMerchantById(id: string): Merchant | undefined {
  return getMerchants().find((m) => m.id === id);
}

/**
 * Update a merchant's payout schedule in the in-memory seed (per server
 * process; never written back to the JSON files). `undefined` for unknown ids.
 * Callers must validate `schedule` (see `isPayoutSchedule` in `lib/merchant.ts`).
 */
export function updateMerchantPayoutSchedule(
  id: string,
  schedule: Merchant["payoutSchedule"]
): Merchant | undefined {
  const merchant = getMerchantById(id);
  if (!merchant) return undefined;
  merchant.payoutSchedule = schedule;
  return merchant;
}

export function getTransactions() {
  return transactions as Transaction[];
}

export function getDisputes() {
  return disputes as Dispute[];
}
