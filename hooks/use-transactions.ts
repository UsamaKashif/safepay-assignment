"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { TransactionPage, TransactionQuery } from "@/lib/transactions";
import { toTransactionSearchParams } from "@/lib/transactions";

function queriesMatch(a: TransactionQuery, b: TransactionQuery): boolean {
  return (
    a.page === b.page &&
    a.pageSize === b.pageSize &&
    a.status === b.status &&
    a.merchantId === b.merchantId &&
    a.from === b.from &&
    a.to === b.to
  );
}

export function useTransactions(
  query: TransactionQuery,
  initialData?: { query: TransactionQuery; data: TransactionPage }
) {
  const matches = initialData ? queriesMatch(query, initialData.query) : false;

  return useQuery({
    queryKey: ["transactions", query],
    queryFn: async () => {
      const res = await fetch(`/api/transactions?${toTransactionSearchParams(query)}`);
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(typeof body.error === "string" ? body.error : "Request failed");
      }
      return res.json() as Promise<TransactionPage>;
    },
    initialData: matches ? initialData!.data : undefined,
    placeholderData: keepPreviousData,
  });
}