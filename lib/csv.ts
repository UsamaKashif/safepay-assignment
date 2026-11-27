// STRETCH (ticket 12): CSV export.

export type CsvValue = string | number | null | undefined;
export type CsvColumn<T> = { header: string; value: (row: T) => CsvValue };

const FORMULA_TRIGGER = /^[=+\-@\t\r]/;
const NEEDS_QUOTES = /[,"\r\n]|^\s|\s$/;

function field(value: CsvValue): string {
  if (value === null || value === undefined) return "";
  // Numbers are never formula-guarded: a negative amount must stay `-12`, not `'-12`.
  if (typeof value === "number") return String(value);
  const text = FORMULA_TRIGGER.test(value) ? `'${value}` : value;
  return NEEDS_QUOTES.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/** Serialises rows to RFC 4180-style CSV (CRLF records, header always present). */
export function toCsv<T>(rows: readonly T[], columns: readonly CsvColumn<T>[]): string {
  const record = (cells: string[]) => `${cells.join(",")}\r\n`;
  return (
    record(columns.map((c) => field(c.header))) + rows.map((row) => record(columns.map((c) => field(c.value(row))))).join("")
  );
}
