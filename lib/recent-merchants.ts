"use client";

import { useEffect, useState } from "react";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export const RECENT_MERCHANTS_LIMIT = 5;
export const RECENT_MERCHANTS_STORAGE_KEY = "safepay:recent-merchants";

const EMPTY_IDS: string[] = [];

/** Pure: move/insert id at front, dedupe, cap at limit. */
export function pushRecentMerchantId(
  ids: string[],
  id: string,
  limit: number = RECENT_MERCHANTS_LIMIT
): string[] {
  return [id, ...ids.filter((existing) => existing !== id)].slice(0, limit);
}

function sanitizeIds(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((v): v is string => typeof v === "string")
    .slice(0, RECENT_MERCHANTS_LIMIT);
}

type RecentMerchantsState = {
  ids: string[];
  recordView: (id: string) => void;
  clear: () => void;
};

// Ids only; consumers resolve them against fresh server data.
// skipHydration: persist writes the whole state on every set, so we rehydrate
// explicitly (client-side, after mount) before recording anything.
export const useRecentMerchantsStore = create<RecentMerchantsState>()(
  persist(
    (set) => ({
      ids: EMPTY_IDS,
      recordView: (id) =>
        set((state) => ({ ids: pushRecentMerchantId(state.ids, id) })),
      clear: () => set({ ids: EMPTY_IDS }),
    }),
    {
      name: RECENT_MERCHANTS_STORAGE_KEY,
      version: 1,
      skipHydration: true,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ ids: state.ids }),
      migrate: (persisted) => ({
        ids: sanitizeIds((persisted as { ids?: unknown } | null)?.ids),
      }),
      merge: (persisted, current) => ({
        ...current,
        ids: sanitizeIds((persisted as { ids?: unknown } | null)?.ids),
      }),
    }
  )
);

let hydration: Promise<void> | null = null;

function ensureHydrated(): Promise<void> {
  if (!hydration) {
    hydration = Promise.resolve(useRecentMerchantsStore.persist.rehydrate())
      .then(() => undefined)
      .catch(() => undefined);
  }
  return hydration;
}

/** Test helper: forget that hydration happened and clear in-memory ids. */
export function resetRecentMerchantsHydration(): void {
  hydration = null;
  useRecentMerchantsStore.setState({ ids: EMPTY_IDS });
}

/** Rehydrates from storage (once; safe to call repeatedly / concurrently) then records the view. */
export async function recordMerchantView(id: string): Promise<void> {
  await ensureHydrated();
  useRecentMerchantsStore.getState().recordView(id);
}

/**
 * False on the server, the first client render and until storage has been read; then true. Lets
 * consumers show a placeholder instead of a wrong "nothing viewed" state while hydrating.
 */
export function useRecentMerchantsHydrated(): boolean {
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void ensureHydrated().then(() => {
      if (!cancelled) setHydrated(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return hydrated;
}

/** Most-recent-first ids. [] on the server and first client render; persisted ids after mount. */
export function useRecentMerchantIds(): string[] {
  const ids = useRecentMerchantsStore((state) => state.ids);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    void ensureHydrated();
  }, []);

  return mounted ? ids : EMPTY_IDS;
}
