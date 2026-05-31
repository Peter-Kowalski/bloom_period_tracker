import type { CyclePhase } from "@/lib/types";

const DEFAULT_CYCLE_LENGTH = 28;

export function getCycleDay(
  date: Date,
  lastPeriodStart: Date
): number {
  const diff = Math.floor(
    (date.getTime() - lastPeriodStart.getTime()) / (1000 * 60 * 60 * 24)
  );
  return diff + 1;
}

export function getPhaseForDay(
  cycleDay: number,
  cycleLength: number = DEFAULT_CYCLE_LENGTH
): CyclePhase {
  const menstrualEnd = 5;
  const ovulationCenter = Math.round(cycleLength / 2);
  const ovulationStart = ovulationCenter - 1;
  const ovulationEnd = ovulationCenter + 1;
  const lutealStart = ovulationEnd + 1;

  if (cycleDay <= menstrualEnd) return "menstrual";
  if (cycleDay < ovulationStart) return "follicular";
  if (cycleDay <= ovulationEnd) return "ovulation";
  if (cycleDay < cycleLength) return "luteal";
  return "menstrual";
}

export function phaseLabel(phase: CyclePhase): string {
  const labels: Record<CyclePhase, string> = {
    menstrual: "Menstrual",
    follicular: "Follicular",
    ovulation: "Ovulation",
    luteal: "Luteal",
  };
  return labels[phase];
}

export function phaseEmoji(phase: CyclePhase): string {
  const emojis: Record<CyclePhase, string> = {
    menstrual: "🌙",
    follicular: "🌱",
    ovulation: "✨",
    luteal: "🍂",
  };
  return emojis[phase];
}
