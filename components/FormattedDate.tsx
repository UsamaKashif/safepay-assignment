import { formatDate, formatDateTime } from "@/lib/format";

export type FormattedDateProps = {
  /** ISO 8601 timestamp (UTC), e.g. `2024-03-06T09:00:00.000Z`. */
  value: string | null | undefined;
  /** `date` → `6 Mar 2024`; `datetime` → `6 Mar 2024, 09:00 UTC`. Default `date`. */
  variant?: "date" | "datetime";
  className?: string;
};

/**
 * Semantic `<time dateTime>` wrapper around the UTC formatters (no hydration mismatch).
 * Missing/invalid values render an em dash without a `<time>` element.
 */
export function FormattedDate({ value, variant = "date", className }: FormattedDateProps) {
  const text = variant === "datetime" ? formatDateTime(value) : formatDate(value);
  if (!value || text === "—") return <span className={className}>{text}</span>;
  return (
    <time dateTime={value} className={className}>
      {text}
    </time>
  );
}
