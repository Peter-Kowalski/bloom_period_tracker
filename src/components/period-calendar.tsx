"use client";

import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  startOfMonth,
  startOfWeek,
  subMonths,
} from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useMemo, useState } from "react";
import { cn, formatDateKey } from "@/lib/utils";
import type { CycleEvent, CyclePrediction } from "@/lib/types";
import { isDateInPredictedWindow } from "@/lib/cycle/prediction";

interface PeriodCalendarProps {
  events: CycleEvent[];
  periodDays: Set<string>;
  logDays: Set<string>;
  prediction: CyclePrediction | null;
  onDayClick: (date: Date) => void;
}

export function PeriodCalendar({
  events,
  periodDays,
  logDays,
  prediction,
  onDayClick,
}: PeriodCalendarProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const today = new Date();

  const days = useMemo(() => {
    const start = startOfWeek(startOfMonth(currentMonth), { weekStartsOn: 0 });
    const end = endOfWeek(endOfMonth(currentMonth), { weekStartsOn: 0 });
    return eachDayOfInterval({ start, end });
  }, [currentMonth]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
          className="rounded-full p-2 hover:bg-blush/60"
          aria-label="Previous month"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <h2 className="text-lg font-bold">
          {format(currentMonth, "MMMM yyyy")}
        </h2>
        <button
          type="button"
          onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
          className="rounded-full p-2 hover:bg-blush/60"
          aria-label="Next month"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-muted">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
          <div key={d}>{d}</div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {days.map((day) => {
          const key = formatDateKey(day);
          const isPeriod = periodDays.has(key);
          const isPredicted =
            !isPeriod && isDateInPredictedWindow(day, prediction);
          const hasLog = logDays.has(key);
          const isToday = isSameDay(day, today);
          const inMonth = isSameMonth(day, currentMonth);

          return (
            <button
              key={key}
              type="button"
              onClick={() => onDayClick(day)}
              className={cn(
                "relative flex aspect-square flex-col items-center justify-center rounded-2xl text-sm transition-all",
                !inMonth && "opacity-30",
                isPeriod && "bg-period text-white font-semibold shadow-sm",
                isPredicted && !isPeriod && "bg-predicted/60 text-foreground",
                !isPeriod && !isPredicted && "hover:bg-blush/50",
                isToday && "ring-2 ring-blush-deep ring-offset-2 ring-offset-background"
              )}
            >
              {format(day, "d")}
              {hasLog && (
                <span className="absolute bottom-1 h-1 w-1 rounded-full bg-lavender-deep" />
              )}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap gap-4 text-xs text-muted">
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full bg-period" /> Period
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full bg-predicted" /> Predicted
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-lavender-deep" /> Logged
        </span>
      </div>
    </div>
  );
}
