"use client"

import {
  CircleCheckIcon,
  InfoIcon,
  Loader2Icon,
  OctagonXIcon,
  TriangleAlertIcon,
} from "lucide-react"
import { useTheme } from "next-themes"
import { Toaster as Sonner, type ToasterProps } from "sonner"

/**
 * Bottom-centre toasts tinted by status (soft surface, ink-coloured icon in a
 * small tile, muted description, close button at the right). All colours come
 * from the theme tokens in styles/global.css; per-type colours are applied by
 * overriding sonner's `--normal-*` variables on the toast itself.
 */
// Written out in full so Tailwind's scanner can see every class.
const TONES = [
  "data-[type=success]:[--normal-bg:var(--success-soft)] data-[type=success]:[--normal-border:color-mix(in_srgb,var(--success)_22%,transparent)] data-[type=success]:[--tone:var(--success-ink)]",
  "data-[type=warning]:[--normal-bg:var(--warning-soft)] data-[type=warning]:[--normal-border:color-mix(in_srgb,var(--warning)_22%,transparent)] data-[type=warning]:[--tone:var(--warning-ink)]",
  "data-[type=error]:[--normal-bg:var(--danger-soft)] data-[type=error]:[--normal-border:color-mix(in_srgb,var(--danger)_22%,transparent)] data-[type=error]:[--tone:var(--danger-ink)]",
].join(" ")

const Toaster = ({ toastOptions, ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme()

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      position="bottom-center"
      closeButton
      className="toaster group"
      icons={{
        success: <CircleCheckIcon className="size-[18px]" />,
        info: <InfoIcon className="size-[18px]" />,
        warning: <TriangleAlertIcon className="size-[18px]" />,
        error: <OctagonXIcon className="size-[18px]" />,
        loading: <Loader2Icon className="size-[18px] animate-spin" />,
      }}
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
          "--border-radius": "var(--radius-lg)",
          "--width": "min(420px, calc(100vw - 2rem))",
        } as React.CSSProperties
      }
      toastOptions={{
        ...toastOptions,
        classNames: {
          toast: `[--tone:var(--muted-foreground)] !items-center !gap-3 !p-3 !pr-14!shadow-lg ${TONES}`,
          icon: "!m-0 !flex !h-9 !w-9 !min-w-9 !shrink-0 !items-center !justify-center !rounded-lg !bg-card/70 text-[var(--tone)] [&>svg]:!m-0 [&>svg]:!shrink-0",
          content: "!flex-1 !gap-0.5",
          title: "!text-sm !font-semibold",
          description: "!text-[13px] !leading-snug !text-muted-foreground",
          closeButton:
            "!left-auto !right-3 !inset-y-0 !my-auto !transform-none !translate-0 !size-9 !rounded-lg !border-0 !bg-transparent !shadow-none !text-muted-foreground transition-colors hover:!bg-foreground/8 hover:!text-foreground [&>svg]:!size-4",
          ...toastOptions?.classNames,
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
