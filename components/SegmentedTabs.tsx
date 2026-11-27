"use client";

import { useLayoutEffect, useRef, useState, type ComponentProps } from "react";
import { TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

/**
 * Segmented control built on shadcn Tabs: a muted track with one raised thumb that
 * slides to the active tab (instead of an underline). The thumb is measured from the
 * active trigger, so it follows label/count width changes and wrapping. Motion is a
 * short ease-out, skipped on first paint and under `prefers-reduced-motion`.
 * Use inside a `<Tabs>` root.
 */
export function SegmentedTabsList({
  className,
  children,
  ...props
}: Omit<ComponentProps<typeof TabsList>, "variant">) {
  const ref = useRef<HTMLDivElement>(null);
  const [thumb, setThumb] = useState<{ x: number; w: number } | null>(null);
  const [animate, setAnimate] = useState(false);

  useLayoutEffect(() => {
    const list = ref.current;
    if (!list) return;

    const measure = () => {
      const active = list.querySelector<HTMLElement>('[data-state="active"]');
      setThumb(active ? { x: active.offsetLeft, w: active.offsetWidth } : null);
    };
    measure();
    const frame = requestAnimationFrame(() => setAnimate(true));

    const mutations = new MutationObserver(measure);
    mutations.observe(list, { attributes: true, subtree: true, attributeFilter: ["data-state"] });
    const resizes = new ResizeObserver(measure);
    resizes.observe(list);
    Array.from(list.children).forEach((child) => resizes.observe(child));

    return () => {
      cancelAnimationFrame(frame);
      mutations.disconnect();
      resizes.disconnect();
    };
  }, []);

  return (
    <TabsList ref={ref} className={cn("relative overflow-y-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden", className)} {...props}>
      {thumb ? (
        <span
          aria-hidden
          className={cn(
            "pointer-events-none absolute inset-y-[3px] left-0 rounded-sm bg-card shadow-sm ring-1 ring-border/60",
            animate &&
              "transition-[transform,width] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none"
          )}
          style={{ width: thumb.w, transform: `translateX(${thumb.x}px)` }}
        />
      ) : null}
      {children}
    </TabsList>
  );
}

export function SegmentedTabsTrigger({ className, ...props }: ComponentProps<typeof TabsTrigger>) {
  return (
    <TabsTrigger
      className={cn(
        "relative z-10 shrink-0 flex-none px-3 data-[state=active]:!bg-transparent data-[state=active]:!shadow-none data-[state=active]:!text-foreground dark:data-[state=active]:!bg-transparent dark:data-[state=active]:!border-transparent",
        className
      )}
      {...props}
    />
  );
}
