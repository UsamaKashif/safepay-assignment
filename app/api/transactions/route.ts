import { NextResponse, type NextRequest } from "next/server";
import { getTransactions } from "@/lib/data";
import { parseTransactionQuery, queryTransactions, type TransactionPage } from "@/lib/transactions";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const parsed = parseTransactionQuery(request.nextUrl.searchParams);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }
  const page: TransactionPage = queryTransactions(getTransactions(), parsed.query);
  return NextResponse.json(page);
}
