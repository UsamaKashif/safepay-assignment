import { DisputesView } from "@/components/disputes/DisputesView";
import { getDisputes, getMerchants } from "@/lib/data";

// Dispute statuses change at runtime (PATCH /api/disputes), so render per request:
// a build-time snapshot would show stale rows after a change and keep the sidebar badge stale.
export const dynamic = "force-dynamic";

export default function DisputesPage({
  searchParams,
}: {
  searchParams?: { q?: string | string[] };
}) {
  const raw = searchParams?.q;
  const q = Array.isArray(raw) ? raw[0] : raw;
  const merchants = getMerchants();
  const merchantById = new Map(merchants.map((m) => [m.id, m.name]));
  const disputes = getDisputes().map((dispute) => ({
    ...dispute,
    merchantName: merchantById.get(dispute.merchantId) ?? dispute.merchantId,
  }));

  return <DisputesView initialDisputes={disputes} merchants={merchants} initialQuery={q ?? ""} />;
}