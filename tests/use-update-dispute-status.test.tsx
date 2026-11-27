import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import {
  disputesQueryKey,
  useUpdateDisputeStatus,
  type DisputeWithMerchant,
} from "@/hooks/use-disputes";

const mockRefresh = jest.fn();

jest.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: mockRefresh }),
}));

jest.mock("sonner", () => ({
  toast: {
    success: jest.fn(),
    error: jest.fn(),
  },
}));

import { toast } from "sonner";

function sampleDisputes(): DisputeWithMerchant[] {
  return [
    {
      id: "dsp_a",
      transactionId: "txn_1",
      merchantId: "mrc_001",
      merchantName: "Alpha",
      reason: "Not delivered",
      status: "new",
      openedAt: "2024-03-06T09:00:00.000Z",
    },
    {
      id: "dsp_b",
      transactionId: "txn_2",
      merchantId: "mrc_002",
      merchantName: "Beta",
      reason: "Duplicate",
      status: "won",
      openedAt: "2024-03-03T17:20:00.000Z",
      resolvedAt: "2024-03-04T10:00:00.000Z",
    },
  ];
}

function createWrapper(queryClient: QueryClient) {
  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}

describe("useUpdateDisputeStatus", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  it("optimistically updates status and resolvedAt in the cache before fetch resolves", async () => {
  let resolveFetch: (value: unknown) => void = () => {};
    const fetchPromise = new Promise((resolve) => {
      resolveFetch = resolve;
    });
    (global.fetch as jest.Mock).mockReturnValue(fetchPromise);

    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
    });
    const initial = sampleDisputes();
    queryClient.setQueryData(disputesQueryKey, initial);

    const fixedIso = "2024-06-01T12:00:00.000Z";
    jest.spyOn(Date.prototype, "toISOString").mockReturnValue(fixedIso);

    const { result } = renderHook(() => useUpdateDisputeStatus(), {
      wrapper: createWrapper(queryClient),
    });

    act(() => {
      result.current.mutate({ id: "dsp_a", status: "won" });
    });

    await waitFor(() => {
      const cached = queryClient.getQueryData<DisputeWithMerchant[]>(disputesQueryKey);
      expect(cached?.find((d) => d.id === "dsp_a")?.status).toBe("won");
    });

    const cached = queryClient.getQueryData<DisputeWithMerchant[]>(disputesQueryKey);
    const row = cached?.find((d) => d.id === "dsp_a");
    expect(row?.status).toBe("won");
    expect(row?.resolvedAt).toBe(fixedIso);
    expect(row?.merchantName).toBe("Alpha");

    resolveFetch({
      ok: true,
      json: async () => ({
        dispute: {
          ...initial[0],
          status: "won",
          resolvedAt: fixedIso,
        },
      }),
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    jest.restoreAllMocks();
  });

  it("clears resolvedAt when reopening to an open status", async () => {
    let resolveFetch: (value: unknown) => void = () => {};
    (global.fetch as jest.Mock).mockReturnValue(
      new Promise((resolve) => {
        resolveFetch = resolve;
      })
    );

    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
    });
    const initial = sampleDisputes();
    queryClient.setQueryData(disputesQueryKey, initial);

    const { result } = renderHook(() => useUpdateDisputeStatus(), {
      wrapper: createWrapper(queryClient),
    });

    await act(async () => {
      result.current.mutate({ id: "dsp_b", status: "investigating" });
    });

    const cached = queryClient.getQueryData<DisputeWithMerchant[]>(disputesQueryKey);
    const row = cached?.find((d) => d.id === "dsp_b");
    expect(row?.status).toBe("investigating");
    expect(row?.resolvedAt).toBeUndefined();

    resolveFetch({
      ok: true,
      json: async () => ({
        dispute: { ...initial[1], status: "investigating", resolvedAt: undefined },
      }),
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
  });

  it("restores the snapshot and shows error toast on server failure", async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
    });
    const initial = sampleDisputes();
    queryClient.setQueryData(disputesQueryKey, initial);

    (global.fetch as jest.Mock).mockResolvedValue({
      ok: false,
      json: async () => ({ error: "Simulated server error" }),
    });

    const { result } = renderHook(() => useUpdateDisputeStatus(), {
      wrapper: createWrapper(queryClient),
    });

    await act(async () => {
      result.current.mutate({ id: "dsp_a", status: "won" });
    });

    await waitFor(() => expect(result.current.isError).toBe(true));

    const cached = queryClient.getQueryData<DisputeWithMerchant[]>(disputesQueryKey);
    expect(cached?.find((d) => d.id === "dsp_a")?.status).toBe("new");
    expect(toast.error).toHaveBeenCalledWith(
      "Couldn't update dispute dsp_a",
      expect.objectContaining({
        description: expect.stringMatching(
          /Simulated server error.*Reverted to New/
        ),
      })
    );
  });

  it("rolls back only the failed row, keeping a concurrent change to another row", async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
    });
    queryClient.setQueryData(disputesQueryKey, sampleDisputes());

    let failFirst: (value: unknown) => void = () => {};
    (global.fetch as jest.Mock)
      .mockReturnValueOnce(new Promise((resolve) => (failFirst = resolve)))
      .mockReturnValueOnce(new Promise(() => {})); // second request stays in flight

    const { result } = renderHook(() => useUpdateDisputeStatus(), {
      wrapper: createWrapper(queryClient),
    });

    await act(async () => {
      result.current.mutate({ id: "dsp_a", status: "won" });
    });
    await act(async () => {
      result.current.mutate({ id: "dsp_b", status: "lost" });
    });
    await act(async () => {
      failFirst({ ok: false, json: async () => ({ error: "Simulated server error" }) });
    });

    await waitFor(() => expect(toast.error).toHaveBeenCalled());
    const cached = queryClient.getQueryData<DisputeWithMerchant[]>(disputesQueryKey);
    expect(cached?.find((d) => d.id === "dsp_a")?.status).toBe("new");
    expect(cached?.find((d) => d.id === "dsp_b")?.status).toBe("lost");
  });

  it("shows success toast, merges server data, and invalidates on success", async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
    });
    const initial = sampleDisputes();
    queryClient.setQueryData(disputesQueryKey, initial);
    const invalidateSpy = jest.spyOn(queryClient, "invalidateQueries");

    const serverResolved = "2024-06-02T08:00:00.000Z";
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: async () => ({
        dispute: {
          ...initial[0],
          status: "won",
          resolvedAt: serverResolved,
        },
      }),
    });

    const { result } = renderHook(() => useUpdateDisputeStatus(), {
      wrapper: createWrapper(queryClient),
    });

    await act(async () => {
      result.current.mutate({ id: "dsp_a", status: "won" });
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(toast.success).toHaveBeenCalledWith("Dispute dsp_a marked Won");
    const cached = queryClient.getQueryData<DisputeWithMerchant[]>(disputesQueryKey);
    expect(cached?.find((d) => d.id === "dsp_a")?.resolvedAt).toBe(serverResolved);
    expect(cached?.find((d) => d.id === "dsp_a")?.merchantName).toBe("Alpha");
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: disputesQueryKey });
    expect(mockRefresh).toHaveBeenCalled();
  });

  it("sends PATCH with body and simulateError=1 when option is set", async () => {
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: async () => ({
        dispute: { ...sampleDisputes()[0], status: "investigating" },
      }),
    });

    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
    });
    queryClient.setQueryData(disputesQueryKey, sampleDisputes());

    const { result } = renderHook(
      () => useUpdateDisputeStatus({ simulateError: true }),
      { wrapper: createWrapper(queryClient) }
    );

    await act(async () => {
      result.current.mutate({ id: "dsp_a", status: "investigating" });
    });

    await waitFor(() => expect(global.fetch).toHaveBeenCalled());
    const [url, init] = (global.fetch as jest.Mock).mock.calls[0] as [string, RequestInit];
    expect(url).toContain("/api/disputes");
    expect(url).toContain("simulateError=1");
    expect(init?.method).toBe("PATCH");
    expect(init?.body).toBe(
      JSON.stringify({ id: "dsp_a", status: "investigating" })
    );
  });
});