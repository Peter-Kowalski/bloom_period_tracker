"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ReminderSettings } from "@/components/reminder-settings";
import { useTrackerData } from "@/hooks/use-tracker-data";
import {
  DEFAULT_REMINDER_PREFS,
} from "@/lib/constants";
import type { ReminderPrefs } from "@/lib/types";
import {
  requestReminderPermission,
  startReminderChecker,
} from "@/lib/reminders/scheduler";
import { subscribeToPush } from "@/lib/push/subscribe";

export default function SettingsPage() {
  const router = useRouter();
  const { profile, supabase, refresh } = useTrackerData();
  const [name, setName] = useState("");
  const [reminders, setReminders] = useState<ReminderPrefs>(
    DEFAULT_REMINDER_PREFS
  );
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (profile) {
      setName(profile.display_name ?? "");
      setReminders({
        ...DEFAULT_REMINDER_PREFS,
        ...(profile.reminder_prefs as ReminderPrefs),
      });
    }
  }, [profile]);

  useEffect(() => {
    const cleanup = startReminderChecker(reminders);
    return cleanup;
  }, [reminders]);

  const saveProfile = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    await supabase
      .from("profiles")
      .update({
        display_name: name,
        reminder_prefs: reminders,
      })
      .eq("id", user.id);

    await requestReminderPermission();
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
    refresh();
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    router.push("/");
  };

  const enablePush = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) await subscribeToPush(user.id);
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Settings</h1>

      <Card>
        <h3 className="mb-3 font-bold">Profile</h3>
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Display name"
        />
        <Button className="mt-3 w-full" onClick={saveProfile}>
          {saved ? "Saved!" : "Save profile"}
        </Button>
      </Card>

      <ReminderSettings prefs={reminders} onChange={setReminders} />

      <Card>
        <h3 className="mb-2 font-bold">Notifications</h3>
        <p className="mb-3 text-sm text-muted">
          Enable browser push for partner alerts and PWA reminders.
        </p>
        <Button variant="secondary" onClick={enablePush}>
          Enable push notifications
        </Button>
      </Card>

      <Card>
        <h3 className="mb-2 font-bold">Install app</h3>
        <p className="text-sm text-muted">
          On iPhone: Share → Add to Home Screen. On Android: menu → Install app.
          This unlocks the best notification experience.
        </p>
      </Card>

      <Card className="border-coral/30">
        <p className="mb-3 text-xs text-muted">
          Bloom is for personal wellness tracking only and is not medical advice.
          Consult a healthcare provider for health concerns.
        </p>
        <Button variant="ghost" className="w-full text-coral" onClick={signOut}>
          <LogOut className="h-4 w-4" />
          Sign out
        </Button>
      </Card>
    </div>
  );
}
