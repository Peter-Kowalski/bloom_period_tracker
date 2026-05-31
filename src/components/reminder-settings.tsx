"use client";

import { REMINDER_TYPES } from "@/lib/constants";
import type { ReminderPrefs } from "@/lib/types";
import { Card } from "@/components/ui/card";

interface ReminderSettingsProps {
  prefs: ReminderPrefs;
  onChange: (prefs: ReminderPrefs) => void;
}

export function ReminderSettings({ prefs, onChange }: ReminderSettingsProps) {
  const update = (
    id: keyof ReminderPrefs,
    patch: Partial<{ enabled: boolean; hour: number }>
  ) => {
    onChange({
      ...prefs,
      [id]: { ...prefs[id], ...patch },
    });
  };

  return (
    <Card>
      <h3 className="mb-1 font-bold">Daily reminders</h3>
      <p className="mb-4 text-sm text-muted">
        Gentle nudges via your browser. Keep Bloom installed on your home screen.
      </p>
      <div className="space-y-4">
        {REMINDER_TYPES.map((r) => {
          const pref = prefs[r.id as keyof ReminderPrefs];
          return (
            <div
              key={r.id}
              className="flex items-center justify-between gap-3 border-b border-blush/40 pb-4 last:border-0 last:pb-0"
            >
              <div className="flex-1">
                <label className="flex items-center gap-2 font-medium">
                  <input
                    type="checkbox"
                    checked={pref?.enabled ?? false}
                    onChange={(e) =>
                      update(r.id as keyof ReminderPrefs, {
                        enabled: e.target.checked,
                      })
                    }
                    className="h-4 w-4 accent-blush-deep"
                  />
                  {r.label}
                </label>
                <p className="mt-0.5 text-xs text-muted">{r.message}</p>
              </div>
              {pref?.enabled && (
                <select
                  value={pref.hour}
                  onChange={(e) =>
                    update(r.id as keyof ReminderPrefs, {
                      hour: Number(e.target.value),
                    })
                  }
                  className="rounded-xl border border-blush-deep/20 bg-card px-2 py-1 text-sm"
                >
                  {Array.from({ length: 24 }, (_, h) => (
                    <option key={h} value={h}>
                      {h === 0
                        ? "12 AM"
                        : h < 12
                          ? `${h} AM`
                          : h === 12
                            ? "12 PM"
                            : `${h - 12} PM`}
                    </option>
                  ))}
                </select>
              )}
            </div>
          );
        })}
      </div>
    </Card>
  );
}
