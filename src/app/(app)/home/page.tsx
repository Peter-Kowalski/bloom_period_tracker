"use client";

import Link from "next/link";
import { format } from "date-fns";
import { motion } from "framer-motion";
import { CalendarPlus, Droplets } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useTrackerData } from "@/hooks/use-tracker-data";
import { predictNextPeriod } from "@/lib/cycle/prediction";
import { phaseEmoji, phaseLabel } from "@/lib/cycle/phases";
import { COMFORT_TIPS } from "@/lib/constants";

export default function HomePage() {
  const { profile, events, loading, periodDays } = useTrackerData();
  const prediction = predictNextPeriod(events);
  const today = new Date();
  const todayKey = today.toISOString().split("T")[0];
  const onPeriodToday = periodDays.has(todayKey);

  const tips =
    prediction?.phase
      ? COMFORT_TIPS[prediction.phase]
      : COMFORT_TIPS.menstrual;

  if (loading) {
    return (
      <div className="flex min-h-[50dvh] items-center justify-center">
        <span className="text-4xl animate-pulse">🌸</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header>
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-sm text-muted"
        >
          Hello{profile?.display_name ? `, ${profile.display_name}` : ""} ✨
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="text-3xl font-extrabold"
        >
          {onPeriodToday ? "Take it easy today" : "How are you feeling?"}
        </motion.h1>
      </header>

      {prediction && (
        <Card className="bg-gradient-to-br from-blush/60 to-lavender/40">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-muted">Cycle day</p>
              <p className="text-3xl font-bold">{prediction.cycleDay}</p>
              <p className="mt-1 flex items-center gap-1 text-sm font-semibold">
                {phaseEmoji(prediction.phase)} {phaseLabel(prediction.phase)} phase
              </p>
            </div>
            <span className="rounded-full bg-card/80 px-2 py-1 text-xs font-medium capitalize">
              {prediction.confidence} confidence
            </span>
          </div>
          <div className="mt-4 border-t border-blush-deep/10 pt-4">
            <p className="text-sm text-muted">Next period likely</p>
            <p className="font-bold">
              {format(prediction.rangeStart, "MMM d")} –{" "}
              {format(prediction.rangeEnd, "MMM d")}
            </p>
          </div>
        </Card>
      )}

      {!prediction && (
        <Card>
          <p className="text-sm text-muted">
            Log a few cycles to unlock predictions. Tap the calendar to log your
            period days.
          </p>
        </Card>
      )}

      <div className="flex gap-3">
        <Link href="/calendar" className="flex-1">
          <Button className="w-full" variant="primary">
            <CalendarPlus className="h-4 w-4" />
            Log today
          </Button>
        </Link>
        <Link href="/settings" className="flex-1">
          <Button className="w-full" variant="secondary">
            <Droplets className="h-4 w-4" />
            Reminders
          </Button>
        </Link>
      </div>

      <Card>
        <h2 className="mb-2 font-bold">Comfort tip</h2>
        <p className="text-sm text-muted">
          {tips[Math.floor(Date.now() / 86400000) % tips.length]}
        </p>
      </Card>
    </div>
  );
}
