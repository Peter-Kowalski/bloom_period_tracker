import type { SupabaseClient } from "@supabase/supabase-js";
import { CRAVING_OPTIONS } from "@/lib/constants";
import type { LogFormState } from "@/components/log-drawer";

export async function saveDailyLog(
  supabase: SupabaseClient,
  userId: string,
  logDate: string,
  form: LogFormState
) {
  const { data: log, error: logError } = await supabase
    .from("daily_logs")
    .upsert(
      {
        user_id: userId,
        log_date: logDate,
        on_period: form.onPeriod,
        flow_level: form.flowLevel,
        mood: form.mood,
        symptoms: form.symptoms,
        notes: form.notes || null,
      },
      { onConflict: "user_id,log_date" }
    )
    .select("id")
    .single();

  if (logError) throw logError;

  await supabase.from("log_cravings").delete().eq("daily_log_id", log.id);

  const cravingRows: { daily_log_id: string; label: string; custom_text: string | null }[] =
    [];

  for (const id of form.cravings) {
    const opt = CRAVING_OPTIONS.find((c) => c.id === id);
    cravingRows.push({
      daily_log_id: log.id,
      label: opt?.label ?? id,
      custom_text: null,
    });
  }

  if (form.customCraving.trim()) {
    cravingRows.push({
      daily_log_id: log.id,
      label: form.customCraving.trim(),
      custom_text: form.customCraving.trim(),
    });
  }

  if (cravingRows.length > 0) {
    const { error: cravingError } = await supabase
      .from("log_cravings")
      .insert(cravingRows);
    if (cravingError) throw cravingError;
  }

  if (form.onPeriod) {
    const { data: existing } = await supabase
      .from("cycle_events")
      .select("id, start_date, end_date")
      .eq("user_id", userId)
      .lte("start_date", logDate)
      .or(`end_date.gte.${logDate},end_date.is.null`)
      .order("start_date", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (!existing) {
      await supabase.from("cycle_events").insert({
        user_id: userId,
        start_date: logDate,
        end_date: logDate,
        flow_level: form.flowLevel,
      });
    } else if (existing.end_date && existing.end_date < logDate) {
      await supabase
        .from("cycle_events")
        .update({ end_date: logDate, flow_level: form.flowLevel ?? undefined })
        .eq("id", existing.id);
    } else if (!existing.end_date || existing.end_date < logDate) {
      await supabase
        .from("cycle_events")
        .update({ end_date: logDate })
        .eq("id", existing.id);
    }
  }

  return log;
}

export async function notifyPartner(
  payload: {
    eventType: "period" | "craving" | "mood";
    title: string;
    body?: string;
  }
) {
  await fetch("/api/partner/notify", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}
