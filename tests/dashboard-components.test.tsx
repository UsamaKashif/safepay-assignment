import { fireEvent, render, screen, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MetricCard } from "@/components/Card";
import { SegmentBar, TickMeter } from "@/components/Meter";
import { AttentionAlert } from "@/components/dashboard/AttentionAlert";
import { DashboardKpis } from "@/components/dashboard/DashboardKpis";
import { MerchantSummaryCard } from "@/components/dashboard/MerchantSummaryCard";
import { TransactionsCard } from "@/components/dashboard/TransactionsCard";
import { TooltipProvider } from "@/components/ui/tooltip";
import { getDisputes, getMerchants, getTransactions } from "@/lib/data";
import {
  countMerchantsByStatus,
  countMerchantsWithPendingPayout,
  summarizeMerchants,
  weightedMonthlyGrowth,
} from "@/lib/metrics";
import type { TransactionPage, TransactionQuery } from "@/lib/transactions";
import { DEFAULT_PAGE_SIZE } from "@/lib/transactions";

const mockReplace = jest.fn();
let mockSearchParams = new URLSearchParams();

jest.mock("next/navigation", () => ({
  useRouter: () => ({ replace: mockReplace }),
  usePathname: () => "/",
  useSearchParams: () => mockSearchParams,
}));

const mockUseTransactions = jest.fn();
jest.mock("@/hooks/use-transactions", () => ({
  useTransactions: (...args: unknown[]) => mockUseTransactions(...args),
}));

// Radix Select / Toggle rely on APIs jsdom lacks.
beforeAll(() => {
  window.HTMLElement.prototype.scrollIntoView = jest.fn();
  window.HTMLElement.prototype.hasPointerCapture = jest.fn();
  window.HTMLElement.prototype.releasePointerCapture = jest.fn();
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
});

const merchants = getMerchants();
const seedTransactions = getTransactions();
const merchantOptions = merchants.map(({ id, name }) => ({ id, name }));

const defaultStatusCounts: TransactionPage["statusCounts"] = {
  all: 6,
  succeeded: 2,
  pending: 1,
  failed: 1,
  manual_review: 1,
  refunded: 1,
};

const defaultInitialQuery: TransactionQuery = { page: 1, pageSize: DEFAULT_PAGE_SIZE };

const newestFirst = [...seedTransactions].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

const defaultInitialPage: TransactionPage = {
  transactions: newestFirst.slice(0, 5),
  total: 6,
  page: 1,
  pageSize: DEFAULT_PAGE_SIZE,
  statusCounts: defaultStatusCounts,
};

function renderTransactionsCard(overrides?: {
  initialPage?: TransactionPage;
  initialQuery?: TransactionQuery;
  hasAnyTransactions?: boolean;
}) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <TransactionsCard
        merchants={merchantOptions}
        initialPage={overrides?.initialPage ?? defaultInitialPage}
        initialQuery={overrides?.initialQuery ?? defaultInitialQuery}
        hasAnyTransactions={overrides?.hasAnyTransactions ?? true}
      />
    </QueryClientProvider>
  );
}

/** Transaction ids currently rendered in the table body. */
function visibleTransactionIds() {
  return screen.queryAllByText(/^txn_\d+$/).map((el) => el.textContent);
}

describe("TransactionsCard", () => {
  beforeEach(() => {
    mockReplace.mockClear();
    mockSearchParams = new URLSearchParams();
    mockUseTransactions.mockReturnValue({
      data: defaultInitialPage,
      isPending: false,
      isError: false,
      error: null,
      refetch: jest.fn(),
    });
  });

  it("renders rows from the hook with merchant links and status badges", () => {
    renderTransactionsCard();
    expect(visibleTransactionIds()).toEqual(["txn_1006", "txn_1005", "txn_1004", "txn_1003", "txn_1002"]);
    expect(screen.getByRole("status")).toHaveTextContent("6 results");

    const failedRow = screen.getByText("txn_1004").closest("tr")!;
    expect(within(failedRow).getByText("Failed")).toBeInTheDocument();

    const reviewRow = screen.getByText("txn_1005").closest("tr")!;
    expect(within(reviewRow).getByText("Manual review")).toBeInTheDocument();

    const crescentRow = screen.getByText("txn_1006").closest("tr")!;
    expect(within(crescentRow).getByRole("link", { name: "Crescent Crafts" })).toHaveAttribute(
      "href",
      "/merchants/mrc_003"
    );
  });

  it("calls router.replace with ?status=failed when Failed is chosen", () => {
    renderTransactionsCard();
    fireEvent.mouseDown(screen.getByRole("tab", { name: /^Failed/ }));
    expect(mockReplace).toHaveBeenCalledWith("/?status=failed", { scroll: false });
  });

  it("calls router.replace with page=2 when Next page is clicked", () => {
    renderTransactionsCard();
    fireEvent.click(screen.getByRole("button", { name: "Next page" }));
    expect(mockReplace).toHaveBeenCalledWith("/?page=2", { scroll: false });
  });

  it("keeps the current filters when paging", () => {
    mockSearchParams = new URLSearchParams("status=succeeded&merchantId=mrc_001");
    renderTransactionsCard();
    fireEvent.click(screen.getByRole("button", { name: "Next page" }));
    expect(mockReplace).toHaveBeenCalledWith("/?status=succeeded&merchantId=mrc_001&page=2", { scroll: false });
  });

  it("drops the page param when a filter changes", () => {
    mockSearchParams = new URLSearchParams("page=2");
    renderTransactionsCard();
    fireEvent.mouseDown(screen.getByRole("tab", { name: /^Failed/ }));
    expect(mockReplace).toHaveBeenCalledWith("/?status=failed", { scroll: false });
  });

  it("extends the date range from the calendar picker", () => {
    mockSearchParams = new URLSearchParams("from=2024-03-04&to=2024-03-08");
    renderTransactionsCard();
    fireEvent.click(screen.getByRole("button", { name: "Date range" }));
    fireEvent.click(screen.getByRole("button", { name: /March 10th, 2024/ }));
    expect(mockReplace).toHaveBeenCalledWith("/?from=2024-03-04&to=2024-03-10", { scroll: false });
  });

  it("jumps to the last page when the URL points past the end", () => {
    mockSearchParams = new URLSearchParams("page=9");
    mockUseTransactions.mockReturnValue({
      data: { ...defaultInitialPage, transactions: [], page: 9 },
      isPending: false,
      isError: false,
      error: null,
      refetch: jest.fn(),
    });
    renderTransactionsCard();
    expect(mockReplace).toHaveBeenCalledWith("/?page=2", { scroll: false });
  });

  it('shows "No transactions match these filters" when the hook returns no rows', () => {
    mockUseTransactions.mockReturnValue({
      data: {
        ...defaultInitialPage,
        transactions: [],
        total: 0,
        statusCounts: { ...defaultStatusCounts, all: 0, succeeded: 0, pending: 0, failed: 0, manual_review: 0 },
      },
      isPending: false,
      isError: false,
      error: null,
      refetch: jest.fn(),
    });
    renderTransactionsCard();
    expect(screen.getByText("No transactions match these filters")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("0 results");
  });

  it("links Export CSV to /api/transactions/export with no filters and sets download", () => {
    renderTransactionsCard();
    const exportLink = screen.getByRole("link", { name: "Export CSV (6 transactions)" });
    expect(exportLink).toHaveAttribute("href", "/api/transactions/export");
    expect(exportLink).toHaveAttribute("download");
  });

  it("omits pagination from the export href when URL has filters and page", () => {
    mockSearchParams = new URLSearchParams("status=failed&merchantId=mrc_001&page=2");
    renderTransactionsCard();
    const exportLink = screen.getByRole("link", { name: "Export CSV (6 transactions)" });
    expect(exportLink).toHaveAttribute("href", "/api/transactions/export?status=failed&merchantId=mrc_001");
  });

  it("disables Export CSV when total is zero and renders no export link", () => {
    mockUseTransactions.mockReturnValue({
      data: {
        ...defaultInitialPage,
        transactions: [],
        total: 0,
        statusCounts: { ...defaultStatusCounts, all: 0 },
      },
      isPending: false,
      isError: false,
      error: null,
      refetch: jest.fn(),
    });
    renderTransactionsCard();
    expect(screen.getByRole("button", { name: "Export CSV" })).toBeDisabled();
    expect(screen.queryByRole("link", { name: /Export CSV/ })).not.toBeInTheDocument();
  });
});

describe("MerchantSummaryCard", () => {
  it("renders identity, status, risk, pending payout and an open link", () => {
    render(<MerchantSummaryCard merchant={merchants[0]} />);
    expect(screen.getByRole("heading", { name: "Aurora Fashions" })).toBeInTheDocument();
    expect(screen.getByText("mrc_001")).toBeInTheDocument();
    expect(screen.getByText("AF")).toBeInTheDocument();
    expect(screen.getByText("Active")).toBeInTheDocument();
    expect(screen.getByText("Low risk")).toBeInTheDocument();
    expect(screen.getByText("Rs 6,400")).toBeInTheDocument();
    expect(screen.queryByText("New")).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Open merchant/ })).toHaveAttribute("href", "/merchants/mrc_001");
  });

  it("adds the New badge for a merchant with no volume", () => {
    render(<MerchantSummaryCard merchant={merchants[3]} />);
    expect(screen.getByText("New")).toBeInTheDocument();
    expect(screen.getByText("Active")).toBeInTheDocument();
  });
});

describe("DashboardKpis", () => {
  it("renders the four KPIs from the seed data", () => {
    render(
      <TooltipProvider>
        <DashboardKpis
          metrics={summarizeMerchants(merchants, getDisputes())}
          growth={weightedMonthlyGrowth(merchants)}
          statusCounts={countMerchantsByStatus(merchants)}
          merchantsWithPayout={countMerchantsWithPendingPayout(merchants)}
        />
      </TooltipProvider>
    );
    expect(screen.getByText(/259,000/)).toBeInTheDocument();
    expect(screen.getByText("+1.0%")).toBeInTheDocument();
    expect(screen.getByText(/15,600/)).toBeInTheDocument();
    expect(screen.getByText("Across 4 merchants")).toBeInTheDocument();
    expect(screen.getByText("Across 2 merchants")).toBeInTheDocument();
    expect(screen.getByText("6% of volume")).toBeInTheDocument();
    expect(screen.getByText("1 with no volume yet")).toBeInTheDocument();
    expect(
      screen.getByRole("img", { name: /2 active, 1 on watchlist, 1 suspended of 4 merchants/ })
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Review disputes/ })).toHaveAttribute("href", "/disputes");
    const open = screen.getByRole("heading", { name: "Open disputes" }).closest("[data-slot=card]")!;
    expect(open).toHaveTextContent("2");
  });

  it("omits the trend when no merchant has volume", () => {
    render(
      <TooltipProvider>
        <DashboardKpis
          metrics={summarizeMerchants([], [])}
          growth={null}
          statusCounts={{ active: 0, watch: 0, suspended: 0 }}
          merchantsWithPayout={0}
        />
      </TooltipProvider>
    );
    expect(screen.queryByText("Up")).not.toBeInTheDocument();
    expect(screen.queryByText(/with no volume yet/)).not.toBeInTheDocument();
  });
});

describe("AttentionAlert", () => {
  it("summarises what needs attention", () => {
    render(<AttentionAlert manualReview={1} suspendedMerchants={1} />);
    const status = screen.getByRole("status");
    expect(status).toHaveTextContent("1 transaction in manual review");
    expect(status).toHaveTextContent("1 merchant suspended");
    expect(within(status).getByRole("link", { name: /Review/ })).toHaveAttribute("href", "/?status=manual_review");
  });

  it("pluralises and skips zero counts", () => {
    render(<AttentionAlert manualReview={0} suspendedMerchants={3} />);
    expect(screen.getByRole("status")).toHaveTextContent(/^3 merchants suspended$/);
  });

  it("renders nothing when there is nothing to flag", () => {
    const { container } = render(<AttentionAlert manualReview={0} suspendedMerchants={0} />);
    expect(container).toBeEmptyDOMElement();
  });
});

describe("AttentionAlert links", () => {
  it("links View to the suspended merchant when there is exactly one", () => {
    render(
      <AttentionAlert
        manualReview={0}
        suspendedMerchants={1}
        suspendedMerchant={{ id: "mrc_003", name: "Crescent Crafts" }}
      />
    );
    expect(screen.getByRole("link", { name: /View/ })).toHaveAttribute("href", "/merchants/mrc_003");
  });

  it("shows no merchant link when several merchants are suspended", () => {
    render(
      <AttentionAlert
        manualReview={0}
        suspendedMerchants={2}
        suspendedMerchant={{ id: "mrc_003", name: "Crescent Crafts" }}
      />
    );
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });
});

describe("DashboardKpis helper text", () => {
  const renderKpis = (totalDisputes?: number) =>
    render(
      <TooltipProvider>
        <DashboardKpis
          metrics={summarizeMerchants(merchants, getDisputes())}
          growth={weightedMonthlyGrowth(merchants)}
          statusCounts={countMerchantsByStatus(merchants)}
          merchantsWithPayout={countMerchantsWithPendingPayout(merchants)}
          totalDisputes={totalDisputes}
        />
      </TooltipProvider>
    );

  it("shows pending as a share of volume and the dispute total as text", () => {
    renderKpis(getDisputes().length);
    // 15,600 / 259,000 = 6%
    expect(screen.getByText("6% of volume")).toBeInTheDocument();
    expect(screen.getByText("of 4 total")).toBeInTheDocument();
    expect(screen.queryByRole("meter", { name: /disputes are open|Pending is/ })).not.toBeInTheDocument();
  });

  it("omits the total line when the total is not provided", () => {
    renderKpis();
    expect(screen.queryByText(/of \d+ total/)).not.toBeInTheDocument();
  });
});

describe("MetricCard", () => {
  it("renders the trend chip with its caption, a tone-coloured icon and a link", () => {
    render(
      <TooltipProvider>
        <MetricCard
          headingLevel="h3"
          title="Growth"
          value="+4.0%"
          icon={<span data-testid="icon" />}
          iconTone="success"
          trend={{ direction: "up", label: "Growing" }}
          trendCaption="vs last month"
          href="/somewhere"
        />
      </TooltipProvider>
    );
    expect(screen.getByText("Growing")).toBeInTheDocument();
    expect(screen.getByText("vs last month")).toBeInTheDocument();
    expect(screen.getByText("Up")).toHaveClass("sr-only");
    expect(screen.getByTestId("icon").parentElement).toHaveClass("text-success");
    expect(screen.getByRole("link", { name: "Open Growth" })).toHaveAttribute("href", "/somewhere");
  });

  it("keeps the old props working (helperText, footer, info)", () => {
    render(
      <TooltipProvider>
        <MetricCard title="Old" value="1" helperText="helper" footer={<a href="/x">more</a>} info="why" />
      </TooltipProvider>
    );
    expect(screen.getByText("helper")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "more" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "About Old" })).toBeInTheDocument();
  });

  it("pins the meta and footer cluster to the bottom of a stretched card", () => {
    const { container } = render(
      <TooltipProvider>
        <MetricCard title="Pinned" value="1" helperText="helper" footer={<span>foot</span>} />
      </TooltipProvider>
    );
    const cluster = container.querySelector(".mt-auto");
    expect(cluster).toHaveTextContent("helper");
    expect(cluster).toHaveTextContent("foot");
  });
});

describe("TickMeter", () => {
  const filledTicks = (meter: HTMLElement) => Array.from(meter.children).filter((c) => c.className.includes("bg-primary"));

  it("fills ticks in proportion to value / max and exposes meter semantics", () => {
    render(<TickMeter value={5} max={10} ticks={10} label="Half" />);
    const meter = screen.getByRole("meter", { name: "Half" });
    expect(meter).toHaveAttribute("aria-valuemin", "0");
    expect(meter).toHaveAttribute("aria-valuemax", "10");
    expect(meter).toHaveAttribute("aria-valuenow", "5");
    expect(meter.children).toHaveLength(10);
    expect(filledTicks(meter)).toHaveLength(5);
  });

  it("lights at least one tick for a small non-zero value and clamps above max", () => {
    const { rerender } = render(<TickMeter value={1} max={1000} ticks={20} label="Tiny" />);
    expect(filledTicks(screen.getByRole("meter", { name: "Tiny" }))).toHaveLength(1);
    rerender(<TickMeter value={50} max={10} ticks={20} label="Tiny" />);
    const meter = screen.getByRole("meter", { name: "Tiny" });
    expect(filledTicks(meter)).toHaveLength(20);
    expect(meter).toHaveAttribute("aria-valuenow", "10");
  });

  it("renders all ticks empty when max is 0 and uses the tone colour", () => {
    const { rerender } = render(<TickMeter value={3} max={0} label="Empty" />);
    const meter = screen.getByRole("meter", { name: "Empty" });
    expect(filledTicks(meter)).toHaveLength(0);
    expect(meter).toHaveAttribute("aria-valuemax", "0");
    rerender(<TickMeter value={10} max={10} ticks={4} tone="warning" label="Empty" />);
    expect(Array.from(screen.getByRole("meter", { name: "Empty" }).children).every((c) => c.className.includes("bg-warning"))).toBe(true);
  });
});

describe("SegmentBar", () => {
  const segments = [
    { key: "a", label: "Active", value: 2, tone: "success" as const },
    { key: "w", label: "Watchlist", value: 1, tone: "warning" as const },
    { key: "s", label: "Suspended", value: 0, tone: "danger" as const },
  ];

  it("renders an accessible bar, skips zero segments and carries the data in a legend", () => {
    render(<SegmentBar segments={segments} label="2 active, 1 on watchlist" />);
    const bar = screen.getByRole("img", { name: "2 active, 1 on watchlist" });
    expect(bar.children).toHaveLength(2);
    const items = screen.getAllByRole("listitem");
    expect(items).toHaveLength(3);
    expect(items[0]).toHaveTextContent("Active2");
    expect(items[2]).toHaveTextContent("Suspended0");
  });

  it("can hide the legend", () => {
    render(<SegmentBar segments={segments} label="bar" showLegend={false} />);
    expect(screen.queryByRole("list")).not.toBeInTheDocument();
  });

  it("renders a compact count-first legend and appends extra copy on the same list", () => {
    render(
      <SegmentBar
        segments={segments}
        label="2 active, 1 on watchlist"
        compact
        legendExtra="1 with no volume yet"
      />
    );
    const items = screen.getAllByRole("listitem");
    expect(items).toHaveLength(4);
    expect(items[0]).toHaveTextContent("2Active");
    expect(items[3]).toHaveTextContent("1 with no volume yet");
  });
});
