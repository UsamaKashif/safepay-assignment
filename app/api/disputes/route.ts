import { NextRequest, NextResponse } from "next/server";
import { readJsonObject, type ApiError } from "@/lib/api";
import { getDisputes, type Dispute } from "@/lib/data";
import { DISPUTE_STATUSES, isDisputeStatus, searchDisputes, updateDisputeStatus } from "@/lib/disputes";

// In-memory data can be mutated (PATCH), so never serve a build-time snapshot.
export const dynamic = "force-dynamic";

export type DisputesResponse = { disputes: Dispute[] };
export type DisputeResponse = { dispute: Dispute };

const STATUS_ERROR = `status must be one of: ${DISPUTE_STATUSES.join(", ")}`;

export async function GET(request: NextRequest) {
  const status = request.nextUrl.searchParams.get("status");
  // STRETCH (type-ahead search): optional `q` matches id / transaction / merchant / reason / status.
  const q = request.nextUrl.searchParams.get("q") ?? "";
  if (status && !isDisputeStatus(status)) {
    return NextResponse.json<ApiError>({ error: STATUS_ERROR }, { status: 400 });
  }
  const byStatus = status ? getDisputes().filter((d) => d.status === status) : getDisputes();
  return NextResponse.json<DisputesResponse>({ disputes: searchDisputes(byStatus, q) });
}

export async function PATCH(request: NextRequest) {
  const payload = await readJsonObject(request);
  if (!payload) {
    return NextResponse.json<ApiError>({ error: "Invalid JSON body" }, { status: 400 });
  }
  const { id, status } = payload;
  if (typeof id !== "string" || id === "") {
    return NextResponse.json<ApiError>({ error: "id is required" }, { status: 400 });
  }
  if (typeof status !== "string" || !isDisputeStatus(status)) {
    return NextResponse.json<ApiError>({ error: STATUS_ERROR }, { status: 400 });
  }
  if (!getDisputes().some((d) => d.id === id)) {
    return NextResponse.json<ApiError>({ error: "Dispute not found" }, { status: 404 });
  }
  // Test hook: lets reviewers trigger the client's optimistic-update rollback.
  if (request.nextUrl.searchParams.get("simulateError") === "1") {
    return NextResponse.json<ApiError>({ error: "Simulated server error" }, { status: 500 });
  }
  const dispute = updateDisputeStatus(id, status);
  if (!dispute) {
    return NextResponse.json<ApiError>({ error: "Dispute not found" }, { status: 404 });
  }
  return NextResponse.json<DisputeResponse>({ dispute });
}
