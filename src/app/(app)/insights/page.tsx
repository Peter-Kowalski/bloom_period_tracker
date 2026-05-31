"use client";

import { format } from "date-fns";
import { Card } from "@/components/ui/card";
import { useTrackerData } from "@/hooks/use-tracker-data";
import { predictNextPeriod, computeCycleLengths } from "@/lib/cycle/prediction";
import {
  analyzeCravingPatterns,
  getTopCravingsOverall,
} from "@/lib/cravings/patterns";
import { phaseLabel, phaseEmoji } from "@/lib/cycle/phases";

export default function InsightsPage() {
  const { events, cravings, loading } = useTrackerData();
  const prediction = predictNextPeriod(events);
  const lengths = computeCycleLengths(events);
  const cravingInsights = analyzeCravingPatterns(cravings, events);
  const topOverall = getTopCravingsOverall(cravings);

  if (loading) {
    return (
      <div className="flex min-h-[40dvh] items-center justify-center text-4xl animate-pulse">
        🌸
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Insights</h1>
      <p className="text-sm text-muted">
        Patterns learned from your logs — the more you track, the smarter it gets.
      </p>

      <Card>
        <h2 className="mb-3 font-bold">Cycle prediction</h2>
        {prediction ? (
          <div className="space-y-2 text-sm">
            <p>
              <span className="text-muted">Median cycle length:</span>{" "}
              <strong>{prediction.medianCycleLength} days</strong>
            </p>
            {lengths.length > 0 && (
              <p>
                <span className="text-muted">Based on:</span>{" "}
                {lengths.length} recorded cycle{lengths.length !== 1 ? "s" : ""}
              </p>
            )}
            <p>
              <span className="text-muted">Next period window:</span>{" "}
              <strong>
                {format(prediction.rangeStart, "MMM d")} –{" "}
                {format(prediction.rangeEnd, "MMM d")}
              </strong>
            </p>
            <span className="inline-block rounded-full bg-lavender/60 px-3 py-1 text-xs font-medium capitalize">
              {prediction.confidence} confidence
            </span>
          </div>
        ) : (
          <p className="text-sm text-muted">
            Log at least 2 period starts to see predictions.
          </p>
        )}
      </Card>

      <Card>
        <h2 className="mb-3 font-bold">Cravings by phase</h2>
        {cravingInsights.length > 0 ? (
          <ul className="space-y-3">
            {cravingInsights.map((ins) => (
              <li
                key={ins.phase}
                className="flex items-center justify-between rounded-2xl bg-blush/30 px-3 py-2"
              >
                <span className="text-sm font-medium">
                  {phaseEmoji(ins.phase)} {phaseLabel(ins.phase)}
                </span>
                <span className="text-sm">
                  <strong>{ins.label}</strong> ({ins.percentage}%)
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted">
            Log cravings on different cycle days to discover patterns.
          </p>
        )}
      </Card>

      <Card>
        <h2 className="mb-3 font-bold">Top cravings overall</h2>
        {topOverall.length > 0 ? (
          <ul className="space-y-2">
            {topOverall.map((c) => (
              <li
                key={c.label}
                className="flex justify-between text-sm"
              >
                <span>{c.label}</span>
                <span className="text-muted">{c.count}×</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted">No cravings logged yet.</p>
        )}
      </Card>
    </div>
  );
}
