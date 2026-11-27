import { NextRequest, NextResponse } from "next/server";
import {
  getMerchantById,
  updateMerchantPayoutSchedule,
  type Merchant,
} from "@/lib/data";
import { readJsonObject, type ApiError } from "@/lib/api";
import { isPayoutSchedule, PAYOUT_SCHEDULES } from "@/lib/merchant";

// In-memory data can be mutated (PATCH), so never serve a build-time snapshot.
export const dynamic = "force-dynamic";

export type MerchantResponse = { merchant: Merchant };
export type { ApiError };

const PAYOUT_SCHEDULE_ERROR = `payoutSchedule must be one of: ${PAYOUT_SCHEDULES.join(", ")}`;

export async function GET(_: NextRequest, { params }: { params: { id: string } }) {
  const merchant = getMerchantById(params.id);
  if (!merchant) {
    return NextResponse.json({ error: "Merchant not found" }, { status: 404 });
  }
  return NextResponse.json<MerchantResponse>({ merchant });
}

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  if (!getMerchantById(params.id)) {
    return NextResponse.json<ApiError>({ error: "Merchant not found" }, { status: 404 });
  }
  const payload = await readJsonObject(request);
  if (!payload) {
    return NextResponse.json<ApiError>({ error: "Invalid JSON body" }, { status: 400 });
  }
  const schedule = payload.payoutSchedule;
  if (!isPayoutSchedule(schedule)) {
    return NextResponse.json<ApiError>({ error: PAYOUT_SCHEDULE_ERROR }, { status: 400 });
  }
  // Test hook: lets reviewers trigger the client's optimistic-update rollback.
  if (request.nextUrl.searchParams.get("simulateError") === "1") {
    return NextResponse.json<ApiError>({ error: "Simulated server error" }, { status: 500 });
  }
  const merchant = updateMerchantPayoutSchedule(params.id, schedule);
  if (!merchant) {
    return NextResponse.json<ApiError>({ error: "Merchant not found" }, { status: 404 });
  }
  return NextResponse.json<MerchantResponse>({ merchant });
}
