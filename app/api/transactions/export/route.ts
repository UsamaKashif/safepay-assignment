// STRETCH (ticket 12): CSV export.
import { NextResponse, type NextRequest } from "next/server";
import { getMerchants, getTransactions } from "@/lib/data";
import { filterTransactions, parseTransactionQuery } from "@/lib/transactions";
import { transactionsCsvFilename, transactionsToCsv } from "@/lib/transactions-csv";

export const dynamic = "force-dynamic";

/** Downloads EVERY transaction matching the filters as CSV. `page`/`pageSize` are ignored (never paginated). */
export async function GET(request: NextRequest) {
  const params = new URLSearchParams(request.nextUrl.searchParams);
  params.delete("page");
  params.delete("pageSize");

  const parsed = parseTransactionQuery(params);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  const merchantNames = new Map(getMerchants().map((m) => [m.id, m.name]));
  const rows = filterTransactions(getTransactions(), parsed.query);
  // BOM so Excel reads the file as UTF-8.
  const body = `\uFEFF${transactionsToCsv(rows, merchantNames)}`;

  return new NextResponse(body, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${transactionsCsvFilename(parsed.query)}"`,
      "Cache-Control": "no-store",
    },
  });
}
