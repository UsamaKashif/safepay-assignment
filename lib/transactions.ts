import type { Transaction } from "@/lib/data";

/**
 * Transaction filtering + pagination (ticket 03). Shared by `GET /api/transactions` (strict parsing)
 * and the dashboard UI (lenient URL reading). Pure functions only.
 *
 * CONTRACT (agreed before implementation; keep signatures stable):
 * - Dates are `YYYY-MM-DD` real calendar dates, compared to the UTC date prefix of `createdAt`; both ends inclusive.
 * - Rows are sorted newest first (`createdAt` desc, then `id` desc for ties).
 * - A page past the end returns `transactions: []` with the real `total` (not an error).
 * - `statusCounts` counts rows matching merchant + date filters, IGNORING the status filter,
 *   so each status toggle's count equals the rows you get by choosing it. `all` is their sum.
 */

export const TRANSACTION_STATUSES = ["succeeded", "pending", "failed", "manual_review", "refunded"] as const;
export type TransactionStatus = (typeof TRANSACTION_STATUSES)[number];

export const DEFAULT_PAGE_SIZE = 5;
export const MAX_PAGE_SIZE = 100;

/** Filters a user can set. Missing = no filter. */
export type TransactionFilters = {
  status?: TransactionStatus;
  merchantId?: string;
  /** `YYYY-MM-DD`, inclusive. */
  from?: string;
  /** `YYYY-MM-DD`, inclusive. */
  to?: string;
};

export type TransactionQuery = TransactionFilters & {
  /** 1-based. */
  page: number;
  pageSize: number;
};

export type TransactionStatusCounts = Record<TransactionStatus | "all", number>;

/** JSON body of `GET /api/transactions` (200). Errors are `{ error: string }` with status 400. */
export type TransactionPage = {
  transactions: Transaction[];
  total: number;
  page: number;
  pageSize: number;
  statusCounts: TransactionStatusCounts;
};

export type ParseResult = { ok: true; query: TransactionQuery } | { ok: false; error: string };

const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const INT_RE = /^[1-9]\d*$/;

function isStatus(value: string): value is TransactionStatus {
  return (TRANSACTION_STATUSES as readonly string[]).includes(value);
}

function isRealDate(value: string): boolean {
  const m = DATE_RE.exec(value);
  if (!m) return false;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const date = new Date(Date.UTC(y, mo - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === mo - 1 && date.getUTCDate() === d;
}

function isPositiveInt(value: string): boolean {
  return INT_RE.test(value) && Number.isSafeInteger(Number(value));
}

/** Param value, with empty string treated as absent. */
function param(params: URLSearchParams, key: string): string | undefined {
  const value = params.get(key);
  return value === null || value === "" ? undefined : value;
}

/**
 * Strict parse for the API. Empty-string params count as absent.
 * Errors (each with a clear, human-readable message naming the param and value):
 * unknown `status`; `from`/`to` not a real `YYYY-MM-DD` date; `from` after `to`;
 * `page`/`pageSize` not a positive integer; `pageSize` > MAX_PAGE_SIZE.
 * Unknown `merchantId` is NOT an error (just matches nothing).
 */
export function parseTransactionQuery(params: URLSearchParams): ParseResult {
  const query: TransactionQuery = { page: 1, pageSize: DEFAULT_PAGE_SIZE };

  const status = param(params, "status");
  if (status !== undefined) {
    if (!isStatus(status)) {
      return { ok: false, error: `Invalid status "${status}". Expected one of: ${TRANSACTION_STATUSES.join(", ")}.` };
    }
    query.status = status;
  }

  const merchantId = param(params, "merchantId");
  if (merchantId !== undefined) query.merchantId = merchantId;

  for (const key of ["from", "to"] as const) {
    const value = param(params, key);
    if (value === undefined) continue;
    if (!isRealDate(value)) {
      return { ok: false, error: `Invalid ${key} "${value}". Expected a real date in YYYY-MM-DD format.` };
    }
    query[key] = value;
  }
  if (query.from && query.to && query.from > query.to) {
    return { ok: false, error: `Invalid date range: from "${query.from}" is after to "${query.to}".` };
  }

  for (const key of ["page", "pageSize"] as const) {
    const value = param(params, key);
    if (value === undefined) continue;
    if (!isPositiveInt(value)) {
      return { ok: false, error: `Invalid ${key} "${value}". Expected a positive integer.` };
    }
    if (key === "pageSize" && Number(value) > MAX_PAGE_SIZE) {
      return { ok: false, error: `Invalid pageSize "${value}". Must be at most ${MAX_PAGE_SIZE}.` };
    }
    query[key] = Number(value);
  }

  return { ok: true, query };
}

/**
 * Lenient parse for the UI (URL search params can be hand-edited): drops each invalid field
 * individually and falls back to defaults (page 1, DEFAULT_PAGE_SIZE). If `from` > `to`, drops both. Never throws.
 */
export function readTransactionQuery(params: URLSearchParams): TransactionQuery {
  const query: TransactionQuery = { page: 1, pageSize: DEFAULT_PAGE_SIZE };

  const status = param(params, "status");
  if (status !== undefined && isStatus(status)) query.status = status;

  const merchantId = param(params, "merchantId");
  if (merchantId !== undefined) query.merchantId = merchantId;

  const from = param(params, "from");
  const to = param(params, "to");
  const validFrom = from !== undefined && isRealDate(from) ? from : undefined;
  const validTo = to !== undefined && isRealDate(to) ? to : undefined;
  if (!(validFrom && validTo && validFrom > validTo)) {
    if (validFrom) query.from = validFrom;
    if (validTo) query.to = validTo;
  }

  const page = param(params, "page");
  if (page !== undefined && isPositiveInt(page)) query.page = Number(page);
  const pageSize = param(params, "pageSize");
  if (pageSize !== undefined && isPositiveInt(pageSize) && Number(pageSize) <= MAX_PAGE_SIZE) {
    query.pageSize = Number(pageSize);
  }

  return query;
}

/**
 * Serialises a query to search params, omitting defaults/empties (page 1, DEFAULT_PAGE_SIZE, absent filters)
 * so the URL stays clean. Stable key order: status, merchantId, from, to, page, pageSize.
 */
export function toTransactionSearchParams(query: Partial<TransactionQuery>): URLSearchParams {
  const params = new URLSearchParams();
  if (query.status) params.set("status", query.status);
  if (query.merchantId) params.set("merchantId", query.merchantId);
  if (query.from) params.set("from", query.from);
  if (query.to) params.set("to", query.to);
  if (query.page !== undefined && query.page !== 1) params.set("page", String(query.page));
  if (query.pageSize !== undefined && query.pageSize !== DEFAULT_PAGE_SIZE) params.set("pageSize", String(query.pageSize));
  return params;
}

/** Rows matching merchant + date filters (status ignored), in input order. */
function filterIgnoringStatus(transactions: readonly Transaction[], filters: TransactionFilters): Transaction[] {
  const day = (t: Transaction) => t.createdAt.slice(0, 10);
  return transactions.filter(
    (t) =>
      (!filters.merchantId || t.merchantId === filters.merchantId) &&
      (!filters.from || day(t) >= filters.from) &&
      (!filters.to || day(t) <= filters.to),
  );
}

/** Narrows already-scoped rows to `status` (if set) and sorts newest first (`createdAt` desc, then `id` desc). Returns a new array. */
function withStatusNewestFirst(scoped: readonly Transaction[], status: TransactionFilters["status"]): Transaction[] {
  return (status ? scoped.filter((t) => t.status === status) : [...scoped]).sort((a, b) =>
    a.createdAt === b.createdAt ? (a.id < b.id ? 1 : a.id > b.id ? -1 : 0) : a.createdAt < b.createdAt ? 1 : -1,
  );
}

/**
 * Every row matching status + merchant + date filters, newest first, with no pagination
 * (STRETCH, ticket 12: CSV export). Same filter/sort as `queryTransactions`. Does not mutate `transactions`.
 */
export function filterTransactions(transactions: readonly Transaction[], filters: TransactionFilters): Transaction[] {
  const scoped = filterIgnoringStatus(transactions, filters);
  return withStatusNewestFirst(scoped, filters.status);
}

/** Applies filters, sorting, counting and pagination. Does not mutate `transactions`. */
export function queryTransactions(transactions: readonly Transaction[], query: TransactionQuery): TransactionPage {
  const scoped = filterIgnoringStatus(transactions, query);

  const statusCounts: TransactionStatusCounts = {
    all: 0,
    succeeded: 0,
    pending: 0,
    failed: 0,
    manual_review: 0,
    refunded: 0,
  };
  // Seed types widen status to string; skip unknown values so counts never become NaN.
  for (const t of scoped) {
    if (!isStatus(t.status)) continue;
    statusCounts[t.status] += 1;
    statusCounts.all += 1;
  }

  const matching = withStatusNewestFirst(scoped, query.status);

  const start = (query.page - 1) * query.pageSize;
  return {
    transactions: matching.slice(start, start + query.pageSize),
    total: matching.length,
    page: query.page,
    pageSize: query.pageSize,
    statusCounts,
  };
}
