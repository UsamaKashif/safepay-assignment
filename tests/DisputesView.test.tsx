import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, within, waitFor } from "@testing-library/react";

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

beforeAll(() => {
  class ResizeObserverMock {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  global.ResizeObserver = ResizeObserverMock;

  Element.prototype.hasPointerCapture = jest.fn();
  Element.prototype.releasePointerCapture = jest.fn();
  Element.prototype.scrollIntoView = jest.fn();
});
import { DisputesView } from "@/components/disputes/DisputesView";
import type { DisputeWithMerchant } from "@/components/disputes/DisputesView";
import { TooltipProvider } from "@/components/ui/tooltip";
import { disputeStatusMeta } from "@/components/StatusBadge";

const sample: DisputeWithMerchant[] = [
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

function renderDisputes(
  initialDisputes: DisputeWithMerchant[],
  initialTab: "all" | "new" | "investigating" | "won" | "lost" = "all"
) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <DisputesView
          initialDisputes={initialDisputes}
          merchants={[]}
          initialTab={initialTab}
        />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

describe("DisputesView", () => {
  it("filters rows when the status tab is New", () => {
    renderDisputes(sample, "new");

    expect(screen.getByRole("status")).toHaveTextContent("1 dispute");
    expect(screen.getAllByText("dsp_a").length).toBeGreaterThan(0);
    expect(screen.queryAllByText("dsp_b")).toHaveLength(0);
  });

  it("renders opened and resolved dates in time elements with ISO dateTime", () => {
    renderDisputes(sample);

    const openedTimes = screen.getAllByText("6 Mar 2024", {
      selector: "time",
    });
    expect(openedTimes.length).toBeGreaterThan(0);
    for (const el of openedTimes) {
      expect(el).toHaveAttribute("dateTime", "2024-03-06T09:00:00.000Z");
    }

    const resolvedTimes = screen.getAllByText("4 Mar 2024", {
      selector: "time",
    });
    expect(resolvedTimes.length).toBeGreaterThan(0);
    for (const el of resolvedTimes) {
      expect(el).toHaveAttribute("dateTime", "2024-03-04T10:00:00.000Z");
    }
  });

  it("shows sr-only Not resolved and no resolved time for unresolved disputes", () => {
    renderDisputes(sample);

    expect(screen.getAllByText("Not resolved").length).toBeGreaterThan(0);

    const dspARows = screen.getAllByText("dsp_a");
    for (const rowContext of dspARows.map((el) => within(el.closest("tr, li")!))) {
      expect(rowContext.queryByText("4 Mar 2024", { selector: "time" })).toBeNull();
    }
  });

  it("links merchant name to the merchant detail page", () => {
    renderDisputes(sample);

    const alphaLinks = screen.getAllByRole("link", { name: "Alpha" });
    expect(alphaLinks.length).toBeGreaterThan(0);
    for (const link of alphaLinks) {
      expect(link).toHaveAttribute("href", "/merchants/mrc_001");
    }

    const betaLinks = screen.getAllByRole("link", { name: "Beta" });
    for (const link of betaLinks) {
      expect(link).toHaveAttribute("href", "/merchants/mrc_002");
    }
  });

  it("shows Won and Lost labels on the status select trigger", () => {
    renderDisputes(sample);

    const wonTriggers = screen.getAllByRole("combobox", {
      name: /Change status for dispute dsp_b/,
    });
    expect(wonTriggers.length).toBeGreaterThan(0);
    for (const trigger of wonTriggers) {
      expect(trigger).toHaveTextContent("Won");
    }

    const lostDispute: DisputeWithMerchant[] = [
      {
        id: "dsp_lost",
        transactionId: "txn_9",
        merchantId: "mrc_009",
        merchantName: "Lost Co",
        reason: "Chargeback",
        status: "lost",
        openedAt: "2024-01-01T00:00:00.000Z",
        resolvedAt: "2024-01-02T00:00:00.000Z",
      },
    ];
    renderDisputes(lostDispute);

    const lostTriggers = screen.getAllByRole("combobox", {
      name: /Change status for dispute dsp_lost/,
    });
    for (const trigger of lostTriggers) {
      expect(trigger).toHaveTextContent("Lost");
    }
  });

  it("renders No disputes empty state when there are zero disputes", () => {
    renderDisputes([]);

    expect(screen.queryByText("No results.")).not.toBeInTheDocument();
    expect(screen.getAllByText("No disputes").length).toBeGreaterThan(0);
    expect(
      screen.getAllByText(
        "Disputes raised against merchant transactions will appear here."
      ).length
    ).toBeGreaterThan(0);
  });

  it("renders all dispute status chip labels from disputeStatusMeta", () => {
    const allStatuses: DisputeWithMerchant[] = (
      ["new", "investigating", "won", "lost"] as const
    ).map((status, i) => ({
      id: `dsp_${status}`,
      transactionId: `txn_${i}`,
      merchantId: `mrc_${i}`,
      merchantName: `Merchant ${i}`,
      reason: `Reason ${status}`,
      status,
      openedAt: "2024-03-01T12:00:00.000Z",
      ...(status === "won" || status === "lost"
        ? { resolvedAt: "2024-03-02T12:00:00.000Z" }
        : {}),
    }));

    renderDisputes(allStatuses);

    for (const status of ["new", "investigating", "won", "lost"] as const) {
      const label = disputeStatusMeta[status].label;
      expect(screen.getAllByText(label).length).toBeGreaterThanOrEqual(2);
    }
  });

  it("optimistically marks a new dispute Won and shows a resolved time", async () => {
    let resolveFetch: (value: unknown) => void = () => {};
    global.fetch = jest.fn().mockReturnValue(
      new Promise((resolve) => {
        resolveFetch = resolve;
      })
    );

    renderDisputes(sample);

    const trigger = screen.getAllByRole("combobox", {
      name: /Change status for dispute dsp_a/,
    })[0];
    expect(trigger).toHaveTextContent("New");

    fireEvent.click(trigger);
    const wonOption = await screen.findByRole("option", { name: /Won/i });
    fireEvent.click(wonOption);

    await waitFor(() => {
      expect(
        screen.getAllByRole("combobox", {
          name: /Change status for dispute dsp_a/,
        })[0]
      ).toHaveTextContent("Won");
    });

    const resolvedTimes = screen.getAllByText(/\d+ \w+ \d{4}/, {
      selector: "time",
    });
    const hasOptimisticResolved = resolvedTimes.some(
      (el) => el.getAttribute("dateTime")?.includes("T")
    );
    expect(hasOptimisticResolved).toBe(true);

    resolveFetch({
      ok: true,
      json: async () => ({
        dispute: {
          ...sample[0],
          status: "won",
          resolvedAt: new Date().toISOString(),
        },
      }),
    });
  });
});