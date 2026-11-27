const navActiveClasses =
  "hover:bg-card/60 data-[active=true]:bg-card data-[active=true]:font-medium data-[active=true]:text-foreground data-[active=true]:shadow-xs data-[active=true]:ring-1 data-[active=true]:ring-sidebar-border";

/** Shared menu-button active/hover styling for workspace + recent merchants (D3). */
export const sidebarNavItemClassName = `${navActiveClasses} data-[active=true]:[&_svg]:text-primary`;
