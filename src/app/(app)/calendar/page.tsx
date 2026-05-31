"use client";

import { useState } from "react";
import { PeriodCalendar } from "@/components/period-calendar";
import { LogDrawer, type LogFormState } from "@/components/log-drawer";
import { useTrackerData } from "@/hooks/use-tracker-data";
import { predictNextPeriod } from "@/lib/cycle/prediction";
import { saveDailyLog, notifyPartner } from "@/lib/data/logs";
import { formatDateKey } from "@/lib/utils";
import { CRAVING_OPTIONS } from "@/lib/constants";

const emptyForm = (): LogFormState => ({
  onPeriod: false,
  flowLevel: null,
  mood: null,
  symptoms: [],
  cravings: [],
  customCraving: "",
  notes: "",
});

export default function CalendarPage() {
  const { events, logs, periodDays, logDays, cravingsByLogId, refresh, supabase } =
    useTrackerData();
  const prediction = predictNextPeriod(events);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [form, setForm] = useState<LogFormState>(emptyForm());
  const [saving, setSaving] = useState(false);

  const openDay = (date: Date) => {
    const key = formatDateKey(date);
    const existing = logs.find((l) => l.log_date === key);
    setSelectedDate(date);

    if (existing) {
      const savedCravings = cravingsByLogId[existing.id] ?? [];
      const chipIds: string[] = [];
      let custom = "";
      for (const c of savedCravings) {
        const match = CRAVING_OPTIONS.find((o) => o.label === c.label);
        if (match) chipIds.push(match.id);
        else custom = c.custom_text ?? c.label;
      }
      setForm({
        onPeriod: existing.on_period,
        flowLevel: existing.flow_level,
        mood: existing.mood,
        symptoms: (existing.symptoms as string[]) ?? [],
        cravings: chipIds,
        customCraving: custom,
        notes: existing.notes ?? "",
      });
    } else {
      setForm({
        ...emptyForm(),
        onPeriod: periodDays.has(key),
      });
    }
    setDrawerOpen(true);
  };

  const handleSave = async () => {
    if (!selectedDate) return;
    setSaving(true);
    const key = formatDateKey(selectedDate);
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    try {
      await saveDailyLog(supabase, user.id, key, form);
      await refresh();

      if (form.onPeriod) {
        await notifyPartner({
          eventType: "period",
          title: "Period day logged — send something kind?",
        });
      }
      if (form.cravings.length > 0 || form.customCraving.trim()) {
        const labels = form.cravings
          .map((id) => CRAVING_OPTIONS.find((c) => c.id === id)?.label ?? id)
          .concat(form.customCraving.trim() ? [form.customCraving.trim()] : [])
          .join(", ");
        await notifyPartner({
          eventType: "craving",
          title: `Craving logged: ${labels}`,
        });
      }
      if (form.mood) {
        await notifyPartner({
          eventType: "mood",
          title: `Mood logged for the day`,
        });
      }

      setDrawerOpen(false);
    } catch (e) {
      console.error(e);
      alert("Could not save. Check Supabase connection.");
    }
    setSaving(false);
  };

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Calendar</h1>
      <p className="text-sm text-muted">Tap any day to log period, mood & cravings</p>

      <PeriodCalendar
        events={events}
        periodDays={periodDays}
        logDays={logDays}
        prediction={prediction}
        onDayClick={openDay}
      />

      <LogDrawer
        open={drawerOpen}
        date={selectedDate}
        form={form}
        onChange={setForm}
        onClose={() => setDrawerOpen(false)}
        onSave={handleSave}
        saving={saving}
      />
    </div>
  );
}
