"use client";

import { useState } from "react";
import { CalendarIcon, X } from "lucide-react";
import type { DateRange } from "react-day-picker";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

export type DateRangeValue = { from?: string; to?: string };

export type DateRangePickerProps = {
  /** ISO calendar dates (`YYYY-MM-DD`), either bound optional. */
  value: DateRangeValue;
  onChange: (next: DateRangeValue) => void;
  /** Accessible name of the trigger button. */
  label?: string;
  placeholder?: string;
  /** Earliest / latest year offered in the year dropdown. Defaults to 2020 / next year. */
  minYear?: number;
  maxYear?: number;
  className?: string;
};

/** `YYYY-MM-DD` → local-midnight Date (avoids the UTC shift `new Date("YYYY-MM-DD")` causes). */
function parseDay(value?: string): Date | undefined {
  if (!value) return undefined;
  const [y, m, d] = value.split("-").map(Number);
  if (!y || !m || !d) return undefined;
  return new Date(y, m - 1, d);
}

function toDay(date?: Date): string | undefined {
  if (!date) return undefined;
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

const display = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });

/** shadcn `Popover` + range `Calendar` behind one button. Controlled; emits ISO day strings. */
export function DateRangePicker({
  value,
  onChange,
  label = "Date range",
  placeholder = "Date range",
  minYear = 2020,
  maxYear = new Date().getFullYear() + 1,
  className,
}: DateRangePickerProps) {
  const [open, setOpen] = useState(false);
  const from = parseDay(value.from);
  const to = parseDay(value.to);
  const selected: DateRange | undefined = from || to ? { from, to } : undefined;

  let text = placeholder;
  if (from && to) text = `${display.format(from)} – ${display.format(to)}`;
  else if (from) text = `From ${display.format(from)}`;
  else if (to) text = `Until ${display.format(to)}`;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          aria-label={label}
          className={cn(
            "h-11 justify-start gap-2 bg-card px-3 font-normal md:h-9",
            !selected && "text-muted-foreground",
            className
          )}
        >
          <CalendarIcon className="size-4 shrink-0 text-muted-foreground" aria-hidden />
          <span className="truncate tabular-nums">{text}</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-auto p-0">
        <Calendar
          mode="range"
          numberOfMonths={1}
          captionLayout="dropdown"
          startMonth={new Date(minYear, 0)}
          endMonth={new Date(maxYear, 11)}
          defaultMonth={from ?? to}
          selected={selected}
          onSelect={(range) => onChange({ from: toDay(range?.from), to: toDay(range?.to) })}
        />
        {selected ? (
          <div className="flex justify-end border-t p-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                onChange({});
                setOpen(false);
              }}
            >
              <X className="size-4" aria-hidden />
              Clear dates
            </Button>
          </div>
        ) : null}
      </PopoverContent>
    </Popover>
  );
}
