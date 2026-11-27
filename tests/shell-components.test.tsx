import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { Inbox } from "lucide-react";
import { MetricCard } from "@/components/Card";
import { DataTable, type Column } from "@/components/DataTable";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import { FormattedDate } from "@/components/FormattedDate";
import { PageHeader } from "@/components/PageHeader";
import { MerchantSearch } from "@/components/app-shell/MerchantSearch";
import { SidebarProvider } from "@/components/ui/sidebar";

const mockPush = jest.fn();
jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush }),
}));

beforeAll(() => {
  class ResizeObserverMock {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  global.ResizeObserver = ResizeObserverMock;
  Element.prototype.scrollIntoView = jest.fn();

  Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: (q: string) => ({
      matches: false,
      media: q,
      onchange: null,
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
      addListener: jest.fn(),
      removeListener: jest.fn(),
      dispatchEvent: jest.fn(),
    }),
  });
});

beforeEach(() => {
  mockPush.mockClear();
});

const searchMerchants = [
  { id: "mrc_001", name: "Aurora Fashions", status: "active" as const },
  { id: "mrc_002", name: "Beta Shop", status: "watch" as const },
];

describe("PageHeader", () => {
  it("renders one h1 with description, meta and actions", () => {
    render(
      <PageHeader title="Disputes" description="Track disputes." meta={<span>meta</span>} actions={<button>Act</button>} />
    );
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1, name: "Disputes" })).toBeInTheDocument();
    expect(screen.getByText("Track disputes.")).toBeInTheDocument();
    expect(screen.getByText("meta")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Act" })).toBeInTheDocument();
  });

  it("renders the trail as a breadcrumb with the title as the current-page h1", () => {
    render(<PageHeader title="Aurora Fashions" trail={[{ label: "Dashboard", href: "/" }]} />);
    const nav = screen.getByRole("navigation", { name: "Breadcrumb" });
    expect(within(nav).getByRole("link", { name: "Dashboard" })).toHaveAttribute("href", "/");
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    const h1 = screen.getByRole("heading", { level: 1, name: "Aurora Fashions" });
    expect(h1.closest("li")).toHaveAttribute("aria-current", "page");
  });
});

describe("EmptyState", () => {
  it("renders title, description and action", () => {
    render(<EmptyState icon={Inbox} title="Nothing here" description="Try again." action={<button>Reset</button>} />);
    expect(screen.getByText("Nothing here")).toBeInTheDocument();
    expect(screen.getByText("Try again.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Reset" })).toBeInTheDocument();
  });
});

describe("ErrorState", () => {
  it("is an alert with a Retry button that calls onRetry", () => {
    const onRetry = jest.fn();
    render(<ErrorState title="Could not load" description="Network error" onRetry={onRetry} />);
    expect(screen.getByRole("alert")).toHaveTextContent("Could not load");
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

describe("MetricCard", () => {
  it("renders value, trend with sr-only direction, helper and footer", () => {
    render(
      <MetricCard
        headingLevel="h3"
        title="Total volume"
        value="Rs 259,000"
        trend={{ direction: "up", label: "+1.0%" }}
        helperText="Volume-weighted"
        footer={<a href="/disputes">Review</a>}
      />
    );
    expect(screen.getByRole("heading", { level: 3, name: "Total volume" })).toBeInTheDocument();
    expect(screen.getByText("Rs 259,000")).toBeInTheDocument();
    expect(screen.getByText("Up")).toHaveClass("sr-only");
    expect(screen.getByText("+1.0%").parentElement).toHaveClass("text-success-ink");
    expect(screen.getByText("Volume-weighted")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Review" })).toBeInTheDocument();
  });

  it("uses danger ink for a down trend", () => {
    render(<MetricCard title="Growth" value="x" trend={{ direction: "down", label: "-5.0%" }} />);
    expect(screen.getByText("Down")).toHaveClass("sr-only");
    expect(screen.getByText("-5.0%").parentElement).toHaveClass("text-danger-ink");
  });
});

describe("DataTable pager", () => {
  type Row = { id: string };
  const columns: Column<Row>[] = [{ id: "id", header: "Id", cell: (r) => r.id }];

  it("shows Page X of Y and disables Previous on the first page", () => {
    render(
      <DataTable
        columns={columns}
        rows={[{ id: "a" }]}
        getRowId={(r) => r.id}
        pagination={{ page: 1, pageSize: 5, total: 11, onPageChange: jest.fn() }}
      />
    );
    expect(screen.getByText("Page 1 of 3")).toBeInTheDocument();
    expect(screen.getByText(/Showing 1–5 of 11/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Previous page" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Next page" })).toBeEnabled();
  });

  it("shows Page 1 of 1 for an empty result", () => {
    render(
      <DataTable
        columns={columns}
        rows={[]}
        getRowId={(r) => r.id}
        pagination={{ page: 1, pageSize: 5, total: 0, onPageChange: jest.fn() }}
      />
    );
    expect(screen.getByText("Page 1 of 1")).toBeInTheDocument();
  });
});

describe("FormattedDate", () => {
  it("wraps the UTC date in a <time dateTime>", () => {
    render(<FormattedDate value="2024-03-06T09:00:00.000Z" />);
    const el = screen.getByText("6 Mar 2024");
    expect(el.tagName).toBe("TIME");
    expect(el).toHaveAttribute("datetime", "2024-03-06T09:00:00.000Z");
  });

  it("renders an em dash without a <time> for missing values", () => {
    const { container } = render(<FormattedDate value={undefined} />);
    expect(container.querySelector("time")).toBeNull();
    expect(container).toHaveTextContent("—");
  });
});

describe("MerchantSearch", () => {
  function renderSearch() {
    return render(
      <SidebarProvider>
        <MerchantSearch merchants={searchMerchants} />
      </SidebarProvider>
    );
  }

  it("opens on Ctrl+K and navigates to a filtered merchant", async () => {
    renderSearch();
    fireEvent.keyDown(document, { key: "k", ctrlKey: true });
    const dialog = await screen.findByRole("dialog");
    const input = within(dialog).getByPlaceholderText(/Search pages, merchants or disputes/i);
    fireEvent.change(input, { target: { value: "Beta" } });
    fireEvent.click(await within(dialog).findByText("Beta Shop"));
    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith("/merchants/mrc_002");
    });
  });

  it("offers Open merchant for an unknown id", async () => {
    renderSearch();
    fireEvent.click(screen.getByRole("button", { name: /Search merchants/i }));
    const dialog = await screen.findByRole("dialog");
    const input = within(dialog).getByPlaceholderText(/Search pages, merchants or disputes/i);
    fireEvent.change(input, { target: { value: "mrc_999" } });
    fireEvent.click(await within(dialog).findByText(/Open merchant/i));
    expect(mockPush).toHaveBeenCalledWith("/merchants/mrc_999");
  });
});
