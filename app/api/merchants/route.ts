import { NextResponse } from "next/server";
import { getMerchants, type Merchant } from "@/lib/data";

// In-memory data can be mutated (PATCH), so never serve a build-time snapshot.
export const dynamic = "force-dynamic";

export type MerchantsResponse = { merchants: Merchant[] };

export async function GET() {
  return NextResponse.json<MerchantsResponse>({ merchants: getMerchants() });
}
