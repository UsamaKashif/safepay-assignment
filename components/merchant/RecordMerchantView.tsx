"use client";

import { useEffect } from "react";
import { recordMerchantView } from "@/lib/recent-merchants";

/** Records this merchant as last-viewed (client-side persisted). Renders nothing. */
export function RecordMerchantView({ merchantId }: { merchantId: string }) {
  useEffect(() => {
    void recordMerchantView(merchantId);
  }, [merchantId]);

  return null;
}
