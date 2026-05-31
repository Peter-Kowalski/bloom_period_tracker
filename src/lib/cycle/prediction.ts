import { addDays, differenceInCalendarDays, subDays } from "date-fns";
import type { CycleEvent, CyclePrediction } from "@/lib/types";
import { getCycleDay, getPhaseForDay } from "./phases";

function median(values: number[]): number {
  if (values.length === 0) return 28;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 !== 0
    ? sorted[mid]
    : (sorted[mid - 1] + sorted[mid]) / 2;
}

function stdDev(values: number[]): number {
  if (values.length < 2) return 2;
  const avg = values.reduce((a, b) => a + b, 0) / values.length;
  const squareDiffs = values.map((v) => Math.pow(v - avg, 2));
  return Math.sqrt(squareDiffs.reduce((a, b) => a + b, 0) / values.length);
}

export function computeCycleLengths(events: CycleEvent[]): number[] {
  const sorted = [...events].sort(
    (a, b) => new Date(a.start_date).getTime() - new Date(b.start_date).getTime()
  );
  const lengths: number[] = [];
  for (let i = 1; i < sorted.length; i++) {
    const days = differenceInCalendarDays(
      new Date(sorted[i].start_date),
      new Date(sorted[i - 1].start_date)
    );
    if (days >= 21 && days <= 45) lengths.push(days);
  }
  return lengths;
}

export function predictNextPeriod(
  events: CycleEvent[],
  today: Date = new Date()
): CyclePrediction | null {
  if (events.length === 0) return null;

  const sorted = [...events].sort(
    (a, b) => new Date(b.start_date).getTime() - new Date(a.start_date).getTime()
  );
  const lastStart = new Date(sorted[0].start_date);
  const lengths = computeCycleLengths(events);
  const medianLength = Math.round(median(lengths.length ? lengths : [28]));
  const variability = Math.max(1, Math.round(stdDev(lengths.length ? lengths : [3])));

  const nextStart = addDays(lastStart, medianLength);
  const rangeStart = subDays(nextStart, variability);
  const rangeEnd = addDays(nextStart, variability);

  const cycleDay = getCycleDay(today, lastStart);
  const phase = getPhaseForDay(cycleDay, medianLength);

  let confidence: CyclePrediction["confidence"] = "low";
  if (lengths.length >= 6) confidence = "high";
  else if (lengths.length >= 2) confidence = "medium";

  return {
    nextStart,
    rangeStart,
    rangeEnd,
    medianCycleLength: medianLength,
    confidence,
    cycleDay: cycleDay > 0 ? cycleDay : 1,
    phase,
  };
}

export function isDateInPredictedWindow(
  date: Date,
  prediction: CyclePrediction | null
): boolean {
  if (!prediction) return false;
  const t = date.getTime();
  return (
    t >= prediction.rangeStart.getTime() &&
    t <= prediction.rangeEnd.getTime()
  );
}

export function isPeriodDay(
  date: Date,
  events: CycleEvent[],
  dailyOnPeriod: boolean
): boolean {
  if (dailyOnPeriod) return true;
  const key = date.toISOString().split("T")[0];
  for (const ev of events) {
    const start = ev.start_date;
    const end = ev.end_date ?? ev.start_date;
    if (key >= start && key <= end) return true;
  }
  return false;
}
