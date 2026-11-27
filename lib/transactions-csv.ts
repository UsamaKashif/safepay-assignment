// STRETCH (ticket 12): CSV export.
import { toCsv, type CsvColumn } from "@/lib/csv";
import type { Transaction } from "@/lib/data";
import type { TransactionFilters } from "@/lib/transactions";

/** Serialises transactions to CSV. Raw values (status, ISO UTC timestamp, unformatted amount) so the file is machine-friendly. */
export function transactionsToCsv(transactions: readonly Transaction[], merchantNames: ReadonlyMap<string, string>): string {
  const columns: CsvColumn<Transaction>[] = [
    { header: "Transaction ID", value: (t) => t.id },
    { header: "Merchant ID", value: (t) => t.merchantId },
    { header: "Merchant", value: (t) => merchantNames.get(t.merchantId) ?? "" },
    { header: "Amount", value: (t) => t.amount },
    { header: "Currency", value: (t) => t.currency },
    { header: "Status", value: (t) => t.status },
    { header: "Card brand", value: (t) => t.cardBrand },
    { header: "Card last 4", value: (t) => t.cardLast4 },
    { header: "Created at (UTC)", value: (t) => t.createdAt },
  ];
  return toCsv(transactions, columns);
}

/** `safepay-transactions[-status][-merchantId][-from-X][-to-Y].csv`; merchant id is sanitised to `[A-Za-z0-9_-]`. */
export function transactionsCsvFilename(filters: TransactionFilters): string {
  const parts = ["safepay-transactions"];
  if (filters.status) parts.push(filters.status);
  if (filters.merchantId) parts.push(filters.merchantId.replace(/[^A-Za-z0-9_-]/g, "_"));
  if (filters.from) parts.push(`from-${filters.from}`);
  if (filters.to) parts.push(`to-${filters.to}`);
  return `${parts.join("-")}.csv`;
}
