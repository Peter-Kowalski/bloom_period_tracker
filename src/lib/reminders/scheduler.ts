import { REMINDER_TYPES } from "@/lib/constants";
import type { ReminderPrefs } from "@/lib/types";

const STORAGE_KEY = "bloom_reminder_scheduled";

export async function requestReminderPermission(): Promise<boolean> {
  if (!("Notification" in window)) return false;
  const perm = await Notification.requestPermission();
  return perm === "granted";
}

export function scheduleLocalReminders(prefs: ReminderPrefs): void {
  if (!("Notification" in window) || Notification.permission !== "granted") {
    return;
  }

  const scheduled = JSON.parse(
    localStorage.getItem(STORAGE_KEY) || "{}"
  ) as Record<string, number>;

  for (const type of REMINDER_TYPES) {
    const pref = prefs[type.id as keyof ReminderPrefs];
    if (!pref?.enabled) continue;

    const lastShown = scheduled[type.id] ?? 0;
    const now = Date.now();
    const hourMs = pref.hour * 60 * 60 * 1000;
    const todayStart = new Date();
    todayStart.setHours(pref.hour, 0, 0, 0);
    const targetTime = todayStart.getTime();

    if (now >= targetTime && now - lastShown > 20 * 60 * 60 * 1000) {
      new Notification("Bloom reminder", {
        body: type.message,
        icon: "/icons/icon-192.png",
        tag: `bloom-${type.id}`,
      });
      scheduled[type.id] = now;
    }
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(scheduled));
}

export function startReminderChecker(prefs: ReminderPrefs): () => void {
  scheduleLocalReminders(prefs);
  const interval = setInterval(() => scheduleLocalReminders(prefs), 60_000);
  return () => clearInterval(interval);
}
