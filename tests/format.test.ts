import { formatCount, formatCurrency } from "@/lib/format";

describe("formatCount", () => {
  it("groups thousands with commas", () => {
    expect(formatCount(1234)).toBe("1,234");
  });

  it("formats non-finite values as 0", () => {
    expect(formatCount(NaN)).toBe("0");
    expect(formatCount(Infinity)).toBe("0");
  });
});

describe("formatCurrency", () => {
  it("formats PKR amounts with grouping and a currency marker", () => {
    const out = formatCurrency(128400);
    expect(out).toContain("128,400");
    expect(out).toMatch(/PKR|Rs/);
  });

  it("drops fractional digits", () => {
    expect(formatCurrency(1999.6)).toContain("2,000");
  });

  it("formats non-finite amounts as 0", () => {
    expect(formatCurrency(NaN)).toMatch(/0/);
    expect(formatCurrency(NaN)).not.toMatch(/NaN/);
    expect(formatCurrency(-Infinity)).not.toMatch(/∞|Infinity/);
  });

  it("honours a custom currency", () => {
    expect(formatCurrency(5000, "USD")).toMatch(/USD|\$/);
  });
});
