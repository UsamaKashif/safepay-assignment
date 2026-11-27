import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import { useTransactions } from "@/hooks/use-transactions";
import type { TransactionPage, TransactionQuery } from "@/lib/transactions";
import { DEFAULT_PAGE_SIZE } from "@/lib/transactions";

const baseQuery: TransactionQuery = {
  page: 1,
  pageSize: DEFAULT_PAGE_SIZE,
};

const samplePage: TransactionPage = {
  transactions: [],
  total: 0,
  page: 1,
  pageSize: DEFAULT_PAGE_SIZE,
  statusCounts: {
    all: 0,
    succeeded: 0,
    pending: 0,
    failed: 0,
    manual_review: 0,
    refunded: 0,
  },
};

function createWrapper() {
  const queryClient = new QueryClient({
    // Mirrors app/providers.tsx so initialData is treated as fresh, as in the app.
    defaultOptions: { queries: { retry: false, staleTime: 30_000 } },
  });
  return function Wrapper({ children }: { children: React.ReactNode }) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
  };
}

describe("useTransactions", () => {
  beforeEach(() => {
    global.fetch = jest.fn();
  });

  it("fetches with the serialised query string", async () => {
    const query: TransactionQuery = { ...baseQuery, status: "failed", merchantId: "mrc_001", page: 2 };
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: async () => samplePage,
    });

    renderHook(() => useTransactions(query), { wrapper: createWrapper() });

    await waitFor(() => expect(global.fetch).toHaveBeenCalled());
    expect((global.fetch as jest.Mock).mock.calls[0][0]).toBe("/api/transactions?status=failed&merchantId=mrc_001&page=2");
  });

  it("throws the API error message on 400", async () => {
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: false,
      json: async () => ({ error: "Unknown status: bogus" }),
    });

    const { result } = renderHook(() => useTransactions(baseQuery), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error).toEqual(new Error("Unknown status: bogus"));
  });

  it("uses server initialData without fetching when the query matches", () => {
    const { result } = renderHook(() => useTransactions(baseQuery, { query: { ...baseQuery }, data: samplePage }), {
      wrapper: createWrapper(),
    });
    expect(result.current.data).toBe(samplePage);
    expect(global.fetch).not.toHaveBeenCalled();
  });

  it("ignores initialData and fetches when the query differs", async () => {
    (global.fetch as jest.Mock).mockResolvedValue({ ok: true, json: async () => samplePage });
    const query: TransactionQuery = { ...baseQuery, status: "pending" };
    const { result } = renderHook(() => useTransactions(query, { query: baseQuery, data: samplePage }), {
      wrapper: createWrapper(),
    });
    expect(result.current.isPending).toBe(true);
    await waitFor(() => expect(global.fetch).toHaveBeenCalledWith("/api/transactions?status=pending"));
  });
});
