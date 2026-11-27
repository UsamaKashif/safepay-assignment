import type { Merchant } from "@/lib/data";
import { Separator } from "@/components/ui/separator";
import { MerchantSearch } from "./MerchantSearch";
import { SidebarToggle } from "./SidebarToggle";
import { ThemeToggle } from "./ThemeToggle";

export type AppHeaderProps = {
  /** Merchant list for the global search (id, name, status). */
  merchants: Pick<Merchant, "id" | "name" | "status">[];
};

/** Top strip inside the sidebar inset: sidebar toggle + global search on the left; theme toggle on the right. The page heading carries the breadcrumb. */
export function AppHeader({ merchants }: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center gap-2 border-b bg-card px-4">
      <SidebarToggle />
      <Separator orientation="vertical" className="mr-1 data-[orientation=vertical]:h-5" />
      <MerchantSearch merchants={merchants} />
      <div className="ml-auto">
        <ThemeToggle />
      </div>
    </header>
  );
}
