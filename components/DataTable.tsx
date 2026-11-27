"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

export type Column<T> = {
  id: string;
  header: React.ReactNode;
  cell: (row: T) => React.ReactNode;
  align?: "left" | "right" | "center";
  /** Applied to body cells. Use for responsive hiding, e.g. `hidden md:table-cell`. */
  className?: string;
  /** Applied to the header cell. Repeat the responsive hiding classes here. */
  headerClassName?: string;
};

export type DataTablePagination = {
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
};

export type DataTableProps<T> = {
  columns: Column<T>[];
  rows: T[];
  /** Stable row key for React lists; required for generic row types. */
  getRowId: (row: T) => string;
  caption?: string;
  /** When false, caption is visually hidden but available to screen readers. */
  captionVisible?: boolean;
  isLoading?: boolean;
  loadingRowCount?: number;
  /** Rendered in a full-width cell when `rows` is empty. Pass an `EmptyState` for a designed placeholder. */
  emptyState?: React.ReactNode;
  pagination?: DataTablePagination;
  className?: string;
};

const alignClass = {
  left: "text-left",
  right: "text-right",
  center: "text-center",
} as const;

const DEFAULT_EMPTY = "No results.";

/** Page numbers to show: first, last, and a window around the current page, with gaps as "gap". */
function pageItems(page: number, totalPages: number): (number | "gap")[] {
  if (totalPages <= 5) return Array.from({ length: totalPages }, (_, i) => i + 1);
  const pages = new Set([1, totalPages, page - 1, page, page + 1]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= totalPages).sort((a, b) => a - b);
  const out: (number | "gap")[] = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) out.push("gap");
    out.push(p);
  });
  return out;
}

export function DataTable<T>({
  columns,
  rows,
  getRowId,
  caption,
  captionVisible = true,
  isLoading = false,
  loadingRowCount = 5,
  emptyState = DEFAULT_EMPTY,
  pagination,
  className,
}: DataTableProps<T>) {
  const columnCount = columns.length;
  const showEmpty = !isLoading && rows.length === 0;

  const pageStart = pagination
    ? (pagination.page - 1) * pagination.pageSize + 1
    : 0;
  const pageEnd = pagination
    ? Math.min(pagination.page * pagination.pageSize, pagination.total)
    : 0;
  const totalPages = pagination
    ? Math.max(1, Math.ceil(pagination.total / pagination.pageSize))
    : 1;
  const canGoPrev = pagination ? pagination.page > 1 : false;
  const canGoNext = pagination ? pagination.page < totalPages : false;

  const cellClass = (column: Column<T>) =>
    cn(
      "px-4 py-2",
      column.align && alignClass[column.align],
      column.align === "right" && "tabular-nums",
      column.className
    );

  return (
    <div className={cn("space-y-4", className)}>
      <Table aria-busy={isLoading || undefined}>
        {caption ? (
          <TableCaption
            className={cn(!captionVisible && "sr-only")}
          >
            {caption}
          </TableCaption>
        ) : null}
        <TableHeader>
          <TableRow>
            {columns.map((column) => (
              <TableHead
                key={column.id}
                scope="col"
                className={cn(
                  "h-10 bg-muted/50 px-4 text-xs font-medium text-muted-foreground",
                  column.align && alignClass[column.align],
                  column.headerClassName
                )}
              >
                {column.header}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading
            ? Array.from({ length: loadingRowCount }, (_, rowIndex) => (
                <TableRow key={`loading-${rowIndex}`} className="h-12">
                  {columns.map((column) => (
                    <TableCell key={column.id} className={cellClass(column)}>
                      <Skeleton className="h-5 w-full max-w-[12rem]" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            : null}
          {!isLoading
            ? rows.map((row) => (
                <TableRow key={getRowId(row)} className="h-12 hover:bg-muted/50">
                  {columns.map((column) => (
                    <TableCell key={column.id} className={cellClass(column)}>
                      {column.cell(row)}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            : null}
          {showEmpty ? (
            <TableRow className="hover:bg-transparent">
              <TableCell colSpan={columnCount} className="h-24 text-center whitespace-normal">
                {emptyState}
              </TableCell>
            </TableRow>
          ) : null}
        </TableBody>
      </Table>

      {pagination ? (
        <nav
          aria-label="Pagination"
          className="flex flex-col gap-3 px-4 pb-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <p className="text-sm text-muted-foreground tabular-nums">
            Showing {pagination.total === 0 ? 0 : pageStart}–{pageEnd} of{" "}
            {pagination.total}
          </p>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
            <span className="text-sm text-muted-foreground tabular-nums">
              Page {Math.min(pagination.page, totalPages)} of {totalPages}
            </span>
            <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center sm:gap-1.5">
              <Button
                type="button"
                variant="outline"
                aria-label="Previous page"
                className="h-11 sm:h-9"
                disabled={!canGoPrev}
                onClick={() => pagination.onPageChange(pagination.page - 1)}
              >
                <ChevronLeft className="size-4" aria-hidden />
                Previous
              </Button>
              <div className="hidden items-center gap-1 sm:flex">
                {pageItems(Math.min(pagination.page, totalPages), totalPages).map((item, i) =>
                  item === "gap" ? (
                    <span key={`gap-${i}`} aria-hidden className="px-1 text-sm text-muted-foreground">
                      …
                    </span>
                  ) : (
                    <Button
                      key={item}
                      type="button"
                      size="sm"
                      variant={item === pagination.page ? "default" : "ghost"}
                      aria-label={`Page ${item}`}
                      aria-current={item === pagination.page ? "page" : undefined}
                      className="size-9 px-0 tabular-nums"
                      onClick={() => pagination.onPageChange(item)}
                    >
                      {item}
                    </Button>
                  )
                )}
              </div>
              <Button
                type="button"
                variant="outline"
                aria-label="Next page"
                className="h-11 sm:h-9"
                disabled={!canGoNext}
                onClick={() => pagination.onPageChange(pagination.page + 1)}
              >
                Next
                <ChevronRight className="size-4" aria-hidden />
              </Button>
            </div>
          </div>
        </nav>
      ) : null}
    </div>
  );
}
