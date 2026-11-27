function finiteOrZero(value: number): number {
  return Number.isFinite(value) ? value : 0;
}

/** Formats an amount as a whole-unit currency string (default PKR). Non-finite values format as 0. */
export function formatCurrency(amount: number, currency = "PKR"): string {
  return new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(finiteOrZero(amount));
}

/** Formats an integer count with thousands separators. Non-finite values format as "0". */
export function formatCount(n: number): string {
  return new Intl.NumberFormat("en-US").format(finiteOrZero(n));
}

const EMPTY = "—";

/**
 * Formats a ratio as a signed percentage with one decimal: `0.12` → `+12.0%`, `-0.05` → `-5.0%`,
 * `0` → `0.0%`. Missing or non-finite values render as an em dash.
 */
export function formatPercent(ratio: number | null | undefined): string {
  if (typeof ratio !== "number" || !Number.isFinite(ratio)) return EMPTY;
  const percent = ratio * 100;
  // Avoid "-0.0%" for tiny negatives that round to zero.
  const rounded = Math.round(percent * 10) / 10;
  const sign = rounded > 0 ? "+" : "";
  return `${sign}${rounded.toFixed(1)}%`;
}

function toValidDate(iso: string | null | undefined): Date | null {
  if (!iso) return null;
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? null : date;
}

// timeZone "UTC" is required: server and browser would otherwise format in different zones and
// cause a hydration mismatch.
const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

const dateTimeFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
  timeZone: "UTC",
});

/** `2025-11-10T14:05:00Z` → `10 Nov 2025` (UTC). Missing or invalid input renders as an em dash. */
export function formatDate(iso: string | null | undefined): string {
  const date = toValidDate(iso);
  return date ? dateFormatter.format(date) : EMPTY;
}

/** `2025-11-10T14:05:00Z` → `10 Nov 2025, 14:05 UTC`. Missing or invalid input renders as an em dash. */
export function formatDateTime(iso: string | null | undefined): string {
  const date = toValidDate(iso);
  return date ? `${dateTimeFormatter.format(date)} UTC` : EMPTY;
}

/** Up to two initials for avatars: `Aurora Fashions` → `AF`, `ByteWorks` → `BY`. Empty input → `?`. */
export function getInitials(name: string | null | undefined): string {
  const words = (name ?? "").trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "?";
  const letters =
    words.length === 1 ? words[0].slice(0, 2) : `${words[0][0]}${words[1][0]}`;
  return letters.toUpperCase();
}
