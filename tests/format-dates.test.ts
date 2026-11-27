import { formatDate, formatDateTime, formatPercent, getInitials } from "@/lib/format";

describe("formatPercent", () => {
  it("signs positive ratios and keeps one decimal", () => {
    expect(formatPercent(0.12)).toBe("+12.0%");
    expect(formatPercent(0.01)).toBe("+1.0%");
  });

  it("keeps the minus sign on negative ratios", () => {
    expect(formatPercent(-0.05)).toBe("-5.0%");
  });

  it("renders zero without a sign, and never -0.0%", () => {
    expect(formatPercent(0)).toBe("0.0%");
    expect(formatPercent(-0.00001)).toBe("0.0%");
  });

  it("renders an em dash for null, undefined and non-finite values", () => {
    expect(formatPercent(null)).toBe("—");
    expect(formatPercent(undefined)).toBe("—");
    expect(formatPercent(NaN)).toBe("—");
    expect(formatPercent(Infinity)).toBe("—");
  });
});

describe("formatDate / formatDateTime", () => {
  it("formats an en-GB medium date in UTC", () => {
    expect(formatDate("2024-03-06T09:00:00.000Z")).toBe("6 Mar 2024");
  });

  it("uses UTC, not the local zone, near midnight", () => {
    // 23:30 UTC on 31 Dec must stay on the 31st for every runtime time zone.
    expect(formatDate("2024-12-31T23:30:00.000Z")).toBe("31 Dec 2024");
  });

  it("formats date and 24h time with a UTC suffix", () => {
    expect(formatDateTime("2024-03-06T09:05:00.000Z")).toBe("6 Mar 2024, 09:05 UTC");
  });

  it("falls back to an em dash for missing or invalid input", () => {
    expect(formatDate(undefined)).toBe("—");
    expect(formatDate(null)).toBe("—");
    expect(formatDate("")).toBe("—");
    expect(formatDate("not a date")).toBe("—");
    expect(formatDateTime("not a date")).toBe("—");
  });
});

describe("getInitials", () => {
  it("uses the first letters of the first two words", () => {
    expect(getInitials("Aurora Fashions")).toBe("AF");
    expect(getInitials("  north  star  traders ")).toBe("NS");
  });

  it("uses two letters of a single word", () => {
    expect(getInitials("ByteWorks")).toBe("BY");
  });

  it("falls back to ? for empty input", () => {
    expect(getInitials("")).toBe("?");
    expect(getInitials(null)).toBe("?");
  });
});
