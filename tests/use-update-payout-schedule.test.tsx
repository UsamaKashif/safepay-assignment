import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, renderHook, screen, waitFor } from "@testing-library/react";
import { merchantQueryKey, useUpdatePayoutSchedule } from "@/hooks/use-merchant";
import { MerchantPayoutScheduleCard } from "@/components/merchant/MerchantPayoutScheduleCard";
import { getMerchantById } from "@/lib/data";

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

beforeAll(() => {
  class ResizeObserverMock {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  global.ResizeObserver = ResizeObserverMock;
});

function testMerchant() {
  const base = getMerchantById("mrc_001")!;
  return {
    ...base,
    contact: { ...base.contact },
  };
}

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  const Wrapper = ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
  return { Wrapper, queryClient };
}

describe("useUpdatePayoutSchedule", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  it("restores the previous schedule in the query cache on failure", async () => {
    const merchant = testMerchant();
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
    });
    queryClient.setQueryData(merchantQueryKey(merchant.id), merchant);

    (global.fetch as jest.Mock).mockResolvedValue({
      ok: false,
      json: async () => ({ error: "Simulated server error" }),
    });

    const { result } = renderHook(() => useUpdatePayoutSchedule(merchant.id), {
      wrapper: ({ children }) => (
        <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
      ),
    });

    await act(async () => {
      result.current.mutate("daily");
    });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(
      queryClient.getQueryData<typeof merchant>(merchantQueryKey(merchant.id))
        ?.payoutSchedule
    ).toBe("weekly");
  });
});

describe("MerchantPayoutScheduleCard payout update", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  it("optimistically shows Daily and disables controls while save is pending", async () => {
    let resolveFetch: (value: unknown) => void = () => {};
    const fetchPromise = new Promise((resolve) => {
      resolveFetch = resolve;
    });
    (global.fetch as jest.Mock).mockReturnValue(fetchPromise);

    const merchant = testMerchant();
    const { Wrapper } = createWrapper();
    render(<MerchantPayoutScheduleCard merchant={merchant} />, {
      wrapper: Wrapper,
    });

    expect(screen.getByRole("radio", { name: /Weekly/i })).toBeChecked();

    fireEvent.click(screen.getByRole("radio", { name: /Daily/i }));
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));

    await waitFor(() => {
      expect(screen.getByRole("radio", { name: /Daily/i })).toBeChecked();
    });

    expect(screen.getByRole("button", { name: /Saving/i })).toBeDisabled();
    expect(screen.getByRole("radio", { name: /Weekly/i })).toBeDisabled();
    expect(screen.getByRole("radio", { name: /Daily/i })).toBeDisabled();

    resolveFetch({
      ok: true,
      json: async () => ({
        merchant: { ...merchant, payoutSchedule: "daily" },
      }),
    });

    await waitFor(() => {
      expect(screen.queryByRole("button", { name: /Saving/i })).not.toBeInTheDocument();
    });
    expect(screen.getByRole("radio", { name: /Daily/i })).toBeChecked();
    expect(screen.getByRole("button", { name: "Save changes" })).toBeDisabled();
  });

  it("shows success toast and keeps the new schedule on success", async () => {
    const merchant = testMerchant();
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: async () => ({
        merchant: { ...merchant, payoutSchedule: "daily" },
      }),
    });

    const { Wrapper } = createWrapper();
    render(<MerchantPayoutScheduleCard merchant={merchant} />, {
      wrapper: Wrapper,
    });

    fireEvent.click(screen.getByRole("radio", { name: /Daily/i }));
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));

    await waitFor(() => {
      expect(toast.success).toHaveBeenCalledWith("Payout schedule set to Daily");
    });
    expect(screen.getByRole("radio", { name: /Daily/i })).toBeChecked();
    expect(mockRefresh).toHaveBeenCalled();
  });

  it("rolls back selection and shows error toast on server failure", async () => {
    const merchant = testMerchant();
    (global.fetch as jest.Mock).mockImplementation(
      (input: RequestInfo | URL, init?: RequestInit) => {
        const method = init?.method ?? "GET";
        if (method === "PATCH") {
          return Promise.resolve({
            ok: false,
            json: async () => ({ error: "Simulated server error" }),
          });
        }
        return Promise.resolve({
          ok: true,
          json: async () => ({ merchant: testMerchant() }),
        });
      }
    );

    const { Wrapper, queryClient } = createWrapper();
    render(<MerchantPayoutScheduleCard merchant={merchant} />, {
      wrapper: Wrapper,
    });

    fireEvent.click(screen.getByRole("radio", { name: /Daily/i }));
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith(
        "Couldn't update payout schedule",
        expect.objectContaining({
          description: expect.stringMatching(
            /Simulated server error.*Reverted to Weekly/
          ),
        })
      );
    });
    await waitFor(() => {
      expect(
        queryClient.getQueryData<ReturnType<typeof testMerchant>>(
          merchantQueryKey(merchant.id)
        )?.payoutSchedule
      ).toBe("weekly");
    });
    await waitFor(() => {
      expect(screen.getByRole("radio", { name: /Weekly/i })).toBeChecked();
    });
  });

  it("sends simulateError=1 when demo checkbox is checked", async () => {
    const merchant = testMerchant();
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: async () => ({
        merchant: { ...merchant, payoutSchedule: "monthly" },
      }),
    });

    const { Wrapper } = createWrapper();
    render(<MerchantPayoutScheduleCard merchant={merchant} />, {
      wrapper: Wrapper,
    });

    fireEvent.click(screen.getByRole("checkbox", { name: /Simulate server error/i }));
    fireEvent.click(screen.getByRole("radio", { name: /Monthly/i }));
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));

    await waitFor(() => expect(global.fetch).toHaveBeenCalled());
    const [url, init] = (global.fetch as jest.Mock).mock.calls[0] as [string, RequestInit];
    expect(url).toContain("/api/merchants/mrc_001");
    expect(url).toContain("simulateError=1");
    expect(init?.method).toBe("PATCH");
    expect(init?.body).toBe(JSON.stringify({ payoutSchedule: "monthly" }));
  });
});