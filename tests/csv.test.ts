import { toCsv, type CsvColumn } from "../lib/csv";

type Row = { a: string | number | null | undefined; b?: string | number | null };

const cols: CsvColumn<Row>[] = [
  { header: "A", value: (r) => r.a },
  { header: "B", value: (r) => r.b },
];

describe("toCsv", () => {
  it("writes a header row and plain rows, each record ending in CRLF", () => {
    expect(toCsv([{ a: "x", b: "y" }], cols)).toBe("A,B\r\nx,y\r\n");
  });

  it("quotes fields containing a comma", () => {
    expect(toCsv([{ a: "Acme, Inc", b: "y" }], cols)).toBe('A,B\r\n"Acme, Inc",y\r\n');
  });

  it("doubles inner quotes and wraps the field", () => {
    expect(toCsv([{ a: 'say "hi"', b: "y" }], cols)).toBe('A,B\r\n"say ""hi""",y\r\n');
  });

  it("quotes fields containing newlines (LF and CRLF)", () => {
    expect(toCsv([{ a: "line1\nline2", b: "p\r\nq" }], cols)).toBe('A,B\r\n"line1\nline2","p\r\nq"\r\n');
  });

  it("quotes fields with leading or trailing whitespace", () => {
    expect(toCsv([{ a: " pad", b: "pad " }], cols)).toBe('A,B\r\n" pad","pad "\r\n');
  });

  it("writes null and undefined as empty fields", () => {
    expect(toCsv([{ a: null, b: undefined }], cols)).toBe("A,B\r\n,\r\n");
  });

  it("still writes the header row when there are no rows", () => {
    expect(toCsv([], cols)).toBe("A,B\r\n");
  });

  it("escapes headers the same way as values", () => {
    const tricky: CsvColumn<Row>[] = [{ header: 'Amount, "PKR"', value: (r) => r.a }];
    expect(toCsv([{ a: 1 }], tricky)).toBe('"Amount, ""PKR"""\r\n1\r\n');
  });

  it("prefixes spreadsheet formula triggers with an apostrophe", () => {
    const rows: Row[] = [{ a: "=SUM(A1)", b: "+1" }, { a: "-2+3", b: "@cmd" }, { a: "\tx", b: "\rx" }];
    expect(toCsv(rows, cols)).toBe("A,B\r\n'=SUM(A1),'+1\r\n'-2+3,'@cmd\r\n'\tx,\"'\rx\"\r\n");
  });

  it("guards first, then quotes (formula text with a comma)", () => {
    expect(toCsv([{ a: "=1,2", b: "y" }], cols)).toBe("A,B\r\n\"'=1,2\",y\r\n");
  });

  it("writes numbers as-is, including negatives and decimals, without the formula guard", () => {
    expect(toCsv([{ a: 2450, b: -12.5 }, { a: 0, b: -3 }], cols)).toBe("A,B\r\n2450,-12.5\r\n0,-3\r\n");
  });

  it("does not guard text that merely contains a trigger character", () => {
    expect(toCsv([{ a: "a=b", b: "x-y" }], cols)).toBe("A,B\r\na=b,x-y\r\n");
  });
});
