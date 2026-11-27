import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { RecentMerchantCard } from "@/components/dashboard/RecentMerchantCard";
import { SidebarRecentMerchantsFromStore } from "@/components/app-shell/SidebarRecentMerchantsFromStore";
import { SidebarProvider } from "@/components/ui/sidebar";
import { getMerchants } from "@/lib/data";
import {
  RECENT_MERCHANTS_STORAGE_KEY,
  recordMerchantView,
  resetRecentMerchantsHydration,
} from "@/lib/recent-merchants";

const mockPush = jest.fn();

jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush, replace: jest.fn() }),
  usePathname: () => "/",
  useSearchParams: () => new URLSearchParams(),
}));

const merchants = getMerchants();
const merchantNames = Object.fromEntries(merchants.map((m) => [m.id, m.name]));

const seedIds = (ids: string[]) =>
  localStorage.setItem(
    RECENT_MERCHANTS_STORAGE_KEY,
    JSON.stringify({ state: { ids }, version: 1 })
  );

beforeAll(() => {
  window.HTMLElement.prototype.scrollIntoView = jest.fn();
  window.HTMLElement.prototype.hasPointerCapture = jest.fn();
  window.HTMLElement.prototype.releasePointerCapture = jest.fn();
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: jest.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: jest.fn(),
      removeListener: jest.fn(),
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
      dispatchEvent: jest.fn(),
    })),
  });
});

beforeEach(() => {
  mockPush.mockClear();
  localStorage.clear();
  resetRecentMerchantsHydration();
});

const filterLabel = "Filter merchants by name or ID";
const merchantLinks = () => within(screen.getByRole("list")).getAllByRole("link");

describe("RecentMerchantCard", () => {
  it("shows a placeholder until storage is read, then lists every merchant with no pinned row when nothing was viewed", async () => {
    // The server and first client render can't know the stored history, so neither orders rows by it.
    render(<RecentMerchantCard merchants={merchants} />);
    expect(screen.queryByRole("link", { name: /Aurora Fashions/ })).not.toBeInTheDocument();
    await waitFor(() => {
      expect(merchantLinks()).toHaveLength(merchants.length);
    });
    expect(screen.queryByText("Last viewed")).not.toBeInTheDocument();
  });

  it("pins the merchant with a recorded view first with a Last viewed tag and an open link", async () => {
    render(<RecentMerchantCard merchants={merchants} />);
    await act(async () => {
      await recordMerchantView("mrc_003");
    });
    await waitFor(() => {
      expect(screen.getByText("Last viewed")).toBeInTheDocument();
    });
    const first = merchantLinks()[0]!;
    expect(first).toHaveTextContent("Crescent Crafts");
    expect(first).toHaveTextContent("Last viewed");
    expect(first).toHaveAttribute("href", "/merchants/mrc_003");
    expect(merchantLinks()).toHaveLength(merchants.length);
  });

  it("lists merchants in seed order with no tag when the stored id does not resolve", async () => {
    seedIds(["mrc_unknown"]);
    render(<RecentMerchantCard merchants={merchants} />);
    await waitFor(() => {
      expect(merchantLinks()).toHaveLength(merchants.length);
    });
    expect(merchantLinks()[0]).toHaveTextContent("Aurora Fashions");
    expect(screen.queryByText("Last viewed")).not.toBeInTheDocument();
  });

  it("skips a stale newest id and pins the next merchant that resolves", async () => {
    seedIds(["mrc_unknown", "mrc_002"]);
    render(<RecentMerchantCard merchants={merchants} />);
    await waitFor(() => {
      expect(screen.getByText("Last viewed")).toBeInTheDocument();
    });
    expect(merchantLinks()[0]).toHaveTextContent("ByteWorks");
  });

  it("links each merchant row to its details page", async () => {
    render(<RecentMerchantCard merchants={merchants} />);
    const link = await screen.findByRole("link", { name: /Aurora Fashions/ });
    expect(link).toHaveAttribute("href", "/merchants/mrc_001");
    expect(link).toHaveTextContent("mrc_001");
    expect(link).toHaveTextContent("Active");
    expect(link).toHaveTextContent("Pending payout Rs 6,400");
  });

  it("filters by name or id, keeping the pinned merchant first among the matches", async () => {
    seedIds(["mrc_002"]);
    render(<RecentMerchantCard merchants={merchants} />);
    await screen.findByText("Last viewed");

    fireEvent.change(screen.getByLabelText(filterLabel), { target: { value: "b" } });
    // "b" matches ByteWorks, Desert Bloom Florists (and Crescent Crafts has no b); ByteWorks stays first.
    await waitFor(() => {
      expect(merchantLinks()[0]).toHaveTextContent("ByteWorks");
    });
    expect(screen.queryByRole("link", { name: /Aurora Fashions/ })).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(filterLabel), { target: { value: "mrc_003" } });
    await waitFor(() => {
      expect(merchantLinks()).toHaveLength(1);
    });
    expect(merchantLinks()[0]).toHaveTextContent("Crescent Crafts");
  });

  it("opens the only match when the filter is submitted", async () => {
    render(<RecentMerchantCard merchants={merchants} />);
    await screen.findByRole("link", { name: /Aurora Fashions/ });
    const input = screen.getByLabelText(filterLabel);
    fireEvent.change(input, { target: { value: "crescent" } });
    fireEvent.submit(input.closest("form")!);
    expect(mockPush).toHaveBeenCalledWith("/merchants/mrc_003");
  });

  it("navigates to a typed merchant id that isn't in the list", async () => {
    render(<RecentMerchantCard merchants={merchants} />);
    await screen.findByRole("link", { name: /Aurora Fashions/ });
    fireEvent.change(screen.getByLabelText(filterLabel), {
      target: { value: " mrc_999 " },
    });
    fireEvent.click(await screen.findByRole("button", { name: /Open merchant mrc_999/ }));
    expect(mockPush).toHaveBeenCalledWith("/merchants/mrc_999");
  });

  it("submitting an unknown id opens it", async () => {
    render(<RecentMerchantCard merchants={merchants} />);
    await screen.findByRole("link", { name: /Aurora Fashions/ });
    const input = screen.getByLabelText(filterLabel);
    fireEvent.change(input, { target: { value: "mrc_999" } });
    fireEvent.submit(input.closest("form")!);
    expect(mockPush).toHaveBeenCalledWith("/merchants/mrc_999");
  });

  it("doesn't offer the typed-id shortcut for an id already in the list", async () => {
    render(<RecentMerchantCard merchants={merchants} />);
    await screen.findByRole("link", { name: /Aurora Fashions/ });
    fireEvent.change(screen.getByLabelText(filterLabel), {
      target: { value: "mrc_001" },
    });
    expect(screen.queryByRole("button", { name: /Open merchant/ })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Aurora Fashions/ })).toBeInTheDocument();
  });
});

describe("SidebarRecentMerchantsFromStore", () => {
  function renderSidebar() {
    return render(
      <SidebarProvider>
        <SidebarRecentMerchantsFromStore merchantNames={merchantNames} />
      </SidebarProvider>
    );
  }

  it("shows the empty hint when there are no recent merchants", async () => {
    renderSidebar();
    expect(screen.getByRole("group", { name: "Recent merchants" })).toBeInTheDocument();
    // The hint waits for stored history to be read, so it never flashes for returning users.
    expect(await screen.findByText("Merchants you open appear here.")).toBeInTheDocument();
    expect(screen.queryByRole("link")).toBeNull();
  });

  it("lists resolved recent merchants with links after hydration", async () => {
    seedIds(["mrc_002", "mrc_001"]);
    renderSidebar();
    await waitFor(() => {
      expect(screen.getByRole("group", { name: "Recent merchants" })).toBeInTheDocument();
    });
    const links = screen.getAllByRole("link");
    expect(links[0]).toHaveAttribute("href", "/merchants/mrc_002");
    expect(links[0]).toHaveTextContent("ByteWorks");
    expect(links[1]).toHaveAttribute("href", "/merchants/mrc_001");
    expect(links[1]).toHaveTextContent("Aurora Fashions");
  });

  it("drops ids that are not in merchantNames", async () => {
    seedIds(["mrc_unknown", "mrc_001"]);
    renderSidebar();
    await waitFor(() => {
      expect(screen.getByRole("link", { name: /Aurora Fashions/ })).toBeInTheDocument();
    });
    expect(screen.getAllByRole("link")).toHaveLength(1);
  });
});