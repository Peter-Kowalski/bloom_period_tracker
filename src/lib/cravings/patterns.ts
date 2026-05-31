import type { CycleEvent, CravingInsight, CyclePhase } from "@/lib/types";
import { getCycleDay, getPhaseForDay } from "@/lib/cycle/phases";

export interface CravingLogRow {
  log_date: string;
  label: string;
  custom_text?: string | null;
}

export function analyzeCravingPatterns(
  cravings: CravingLogRow[],
  cycleEvents: CycleEvent[]
): CravingInsight[] {
  if (cravings.length === 0 || cycleEvents.length === 0) return [];

  const sorted = [...cycleEvents].sort(
    (a, b) => new Date(b.start_date).getTime() - new Date(a.start_date).getTime()
  );

  const phaseCounts: Record<CyclePhase, Record<string, number>> = {
    menstrual: {},
    follicular: {},
    ovulation: {},
    luteal: {},
  };
  const phaseTotals: Record<CyclePhase, number> = {
    menstrual: 0,
    follicular: 0,
    ovulation: 0,
    luteal: 0,
  };

  for (const c of cravings) {
    const logDate = new Date(c.log_date);
    const periodStart = sorted.find(
      (ev) => new Date(ev.start_date) <= logDate
    );
    if (!periodStart) continue;

    const cycleDay = getCycleDay(logDate, new Date(periodStart.start_date));
    if (cycleDay < 1) continue;

    const phase = getPhaseForDay(cycleDay);
    const label = c.custom_text?.trim() || c.label;
    phaseCounts[phase][label] = (phaseCounts[phase][label] || 0) + 1;
    phaseTotals[phase]++;
  }

  const insights: CravingInsight[] = [];
  const phases: CyclePhase[] = ["menstrual", "follicular", "ovulation", "luteal"];

  for (const phase of phases) {
    const entries = Object.entries(phaseCounts[phase]).sort(
      (a, b) => b[1] - a[1]
    );
    if (entries.length === 0) continue;
    const [topLabel, count] = entries[0];
    const total = phaseTotals[phase];
    insights.push({
      phase,
      label: topLabel,
      count,
      percentage: total > 0 ? Math.round((count / total) * 100) : 0,
    });
  }

  return insights.sort((a, b) => b.percentage - a.percentage);
}

export function getTopCravingsOverall(
  cravings: CravingLogRow[],
  limit = 5
): { label: string; count: number }[] {
  const counts: Record<string, number> = {};
  for (const c of cravings) {
    const label = c.custom_text?.trim() || c.label;
    counts[label] = (counts[label] || 0) + 1;
  }
  return Object.entries(counts)
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}
