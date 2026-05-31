"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type {
  CycleEvent,
  DailyLog,
  LogCraving,
  PartnerFeedItem,
  Profile,
} from "@/lib/types";
import { formatDateKey } from "@/lib/utils";

export function useTrackerData() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [events, setEvents] = useState<CycleEvent[]>([]);
  const [logs, setLogs] = useState<DailyLog[]>([]);
  const [cravings, setCravings] = useState<
    { log_date: string; label: string; custom_text: string | null }[]
  >([]);
  const [cravingsByLogId, setCravingsByLogId] = useState<
    Record<string, { label: string; custom_text: string | null }[]>
  >({});
  const [feed, setFeed] = useState<PartnerFeedItem[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  const refresh = useCallback(async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setLoading(false);
      return;
    }

    const [profileRes, eventsRes, logsRes] = await Promise.all([
      supabase.from("profiles").select("*").eq("id", user.id).single(),
      supabase
        .from("cycle_events")
        .select("*")
        .eq("user_id", user.id)
        .order("start_date", { ascending: false }),
      supabase
        .from("daily_logs")
        .select("*")
        .eq("user_id", user.id)
        .order("log_date", { ascending: false }),
    ]);

    if (profileRes.data) setProfile(profileRes.data as Profile);
    if (eventsRes.data) setEvents(eventsRes.data as CycleEvent[]);
    if (logsRes.data) setLogs(logsRes.data as DailyLog[]);

    const logIds = (logsRes.data ?? []).map((l: DailyLog) => l.id);
    if (logIds.length > 0) {
      const { data: cravingRows } = await supabase
        .from("log_cravings")
        .select("label, custom_text, daily_log_id, daily_logs(log_date)")
        .in("daily_log_id", logIds);

      const byLog: Record<string, { label: string; custom_text: string | null }[]> =
        {};
      const flat: { log_date: string; label: string; custom_text: string | null }[] =
        [];

      for (const row of cravingRows ?? []) {
        const c = row as LogCraving & {
          daily_logs: { log_date: string } | { log_date: string }[];
        };
        const dl = Array.isArray(c.daily_logs) ? c.daily_logs[0] : c.daily_logs;
        const logDate = dl?.log_date ?? "";
        flat.push({
          log_date: logDate,
          label: c.label,
          custom_text: c.custom_text,
        });
        if (!byLog[c.daily_log_id]) byLog[c.daily_log_id] = [];
        byLog[c.daily_log_id].push({
          label: c.label,
          custom_text: c.custom_text,
        });
      }

      setCravings(flat);
      setCravingsByLogId(byLog);
    } else {
      setCravings([]);
      setCravingsByLogId({});
    }

    const { data: membership } = await supabase
      .from("couple_members")
      .select("couple_id")
      .eq("user_id", user.id)
      .maybeSingle();

    if (membership?.couple_id) {
      const { data: feedData } = await supabase
        .from("partner_feed")
        .select("*")
        .eq("couple_id", membership.couple_id)
        .order("created_at", { ascending: false })
        .limit(30);
      setFeed((feedData as PartnerFeedItem[]) ?? []);
    }

    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const periodDays = new Set<string>();
  for (const ev of events) {
    const start = new Date(ev.start_date);
    const end = new Date(ev.end_date ?? ev.start_date);
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      periodDays.add(formatDateKey(new Date(d)));
    }
  }
  for (const log of logs) {
    if (log.on_period) periodDays.add(log.log_date);
  }

  const logDays = new Set(logs.map((l) => l.log_date));

  return {
    profile,
    events,
    logs,
    cravings,
    cravingsByLogId,
    feed,
    loading,
    periodDays,
    logDays,
    refresh,
    supabase,
  };
}
