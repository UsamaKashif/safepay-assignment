"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export type PendingLinkProps = Omit<React.ComponentPropsWithoutRef<typeof Link>, "href" | "children"> & {
  href: string;
  /** Plain nodes, or a function that receives `{ pending }` (e.g. to swap an icon for a spinner). */
  children?: React.ReactNode | ((state: { pending: boolean }) => React.ReactNode);
};

/**
 * `next/link` that shows it is working until the new route commits. Next 14 has no `useLinkStatus`
 * (15.3+), so a plain left-click runs `router.push` inside `startTransition` and `isPending` drives
 * `data-pending` + `aria-busy` on the anchor. It stays a real anchor with a real `href` and keeps
 * Link's prefetching; modified clicks, other targets and no-op navigations are left to the browser.
 *
 * Style with `data-[pending]:` variants. The default dims the link after a short delay so instant
 * navigations never flash.
 */
export const PendingLink = React.forwardRef<HTMLAnchorElement, PendingLinkProps>(function PendingLink(
  { href, children, className, onClick, target, scroll, ...rest },
  ref
) {
  const router = useRouter();
  const [pending, startTransition] = React.useTransition();

  function handleClick(event: React.MouseEvent<HTMLAnchorElement>) {
    onClick?.(event);
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      (target && target !== "_self")
    ) {
      return;
    }
    // Already here: nothing to wait for, let Link handle it.
    if (typeof window !== "undefined" && href === window.location.pathname + window.location.search) return;
    event.preventDefault();
    startTransition(() => {
      router.push(href, { scroll });
    });
  }

  return (
    <Link
      ref={ref}
      href={href}
      target={target}
      scroll={scroll}
      onClick={handleClick}
      data-pending={pending ? "" : undefined}
      aria-busy={pending ? true : undefined}
      className={cn("transition-opacity data-[pending]:opacity-60 data-[pending]:delay-150", className)}
      {...rest}
    >
      {typeof children === "function" ? children({ pending }) : children}
    </Link>
  );
});

/** Small spinner for `PendingLink` children functions. Fades in after a short delay; static under reduced motion. */
export function PendingSpinner({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn("inline-flex transition-opacity delay-150 duration-150 starting:opacity-0", className)}
    >
      <Loader2 className="size-3.5 animate-spin motion-reduce:animate-none" aria-hidden />
    </span>
  );
}
