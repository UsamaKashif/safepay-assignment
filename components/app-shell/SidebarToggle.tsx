"use client";

// STRETCH: extra responsive polish (collapsible sidebar, Ctrl/⌘ B). Not required by the brief.

import { useEffect, useState } from "react";
import { PanelLeftIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Kbd, KbdGroup } from "@/components/ui/kbd";
import { useSidebar } from "@/components/ui/sidebar";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

/**
 * Header sidebar toggle with a tooltip naming the shortcut (Ctrl B, or ⌘ B on Apple devices; the
 * shortcut itself lives in `ui/sidebar.tsx`). Needs the `TooltipProvider` that `SidebarProvider` supplies.
 */
export function SidebarToggle() {
  const { toggleSidebar } = useSidebar();
  // Resolved after mount so server and client markup match.
  const [isApple, setIsApple] = useState(false);
  useEffect(() => {
    setIsApple(/Mac|iPhone|iPad/i.test(navigator.platform || navigator.userAgent));
  }, []);

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          data-sidebar="trigger"
          aria-label="Toggle sidebar"
          aria-keyshortcuts="Control+B Meta+B"
          onClick={toggleSidebar}
          className="size-11 md:size-9"
        >
          <PanelLeftIcon aria-hidden />
        </Button>
      </TooltipTrigger>
      <TooltipContent className="flex items-center gap-2">
        Toggle sidebar
        <KbdGroup>
          <Kbd>{isApple ? "⌘" : "Ctrl"}</Kbd>
          <Kbd>B</Kbd>
        </KbdGroup>
      </TooltipContent>
    </Tooltip>
  );
}
