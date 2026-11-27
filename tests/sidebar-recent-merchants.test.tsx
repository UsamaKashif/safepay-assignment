import { render, screen } from "@testing-library/react";
import { SidebarProvider } from "@/components/ui/sidebar";
import {
  MAX_RECENT_MERCHANTS,
  SidebarRecentMerchants,
} from "@/components/app-shell/SidebarRecentMerchants";

let mockPath = "/merchants/m2";
jest.mock("next/navigation", () => ({ usePathname: () => mockPath, useRouter: () => ({ push: jest.fn() }) }));

beforeAll(() => {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: (q: string) => ({
      matches: false, media: q, onchange: null,
      addEventListener: jest.fn(), removeEventListener: jest.fn(),
      addListener: jest.fn(), removeListener: jest.fn(), dispatchEvent: jest.fn(),
    }),
  });
});

const make = (n: number) =>
  Array.from({ length: n }, (_, i) => ({
    id: `m${i + 1}`,
    name: `Merchant ${i + 1}`,
    status: i === 0 ? ("watch" as const) : i === 1 ? ("suspended" as const) : ("active" as const),
  }));

const renderGroup = (n: number) =>
  render(
    <SidebarProvider>
      <SidebarRecentMerchants merchants={make(n)} />
    </SidebarProvider>
  );

describe("SidebarRecentMerchants", () => {
  it("marks the current merchant and exposes attention status as text", () => {
    renderGroup(3);
    expect(screen.getByRole("link", { name: /Merchant 2/ })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: /Merchant 1/ })).not.toHaveAttribute("aria-current");
    expect(screen.getByText("Watchlist")).toBeInTheDocument();
    expect(screen.getByText("Suspended")).toBeInTheDocument();
  });

  it("caps the list", () => {
    renderGroup(9);
    expect(screen.getAllByRole("link")).toHaveLength(MAX_RECENT_MERCHANTS);
  });

  it("shows an empty-state hint when there are no recents", () => {
    render(
      <SidebarProvider>
        <SidebarRecentMerchants merchants={[]} />
      </SidebarProvider>
    );
    expect(screen.getByText("Merchants you open appear here.")).toBeInTheDocument();
    expect(screen.queryByRole("link")).toBeNull();
  });
});
