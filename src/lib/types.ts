import type { DEFAULT_NOTIFICATION_PREFS, DEFAULT_REMINDER_PREFS } from "./constants";

export type NotificationPrefs = typeof DEFAULT_NOTIFICATION_PREFS;
export type ReminderPrefs = typeof DEFAULT_REMINDER_PREFS;

export type CyclePhase = "menstrual" | "follicular" | "ovulation" | "luteal";

export interface Profile {
  id: string;
  display_name: string | null;
  role: "owner" | "partner";
  onboarding_complete: boolean;
  notification_prefs: NotificationPrefs;
  reminder_prefs: ReminderPrefs;
  created_at: string;
}

export interface Couple {
  id: string;
  invite_code: string;
  owner_id: string;
  created_at: string;
}

export interface CoupleMember {
  couple_id: string;
  user_id: string;
  role: "owner" | "partner";
  joined_at: string;
}

export interface CycleEvent {
  id: string;
  user_id: string;
  start_date: string;
  end_date: string | null;
  flow_level: "light" | "medium" | "heavy" | null;
  created_at: string;
}

export interface DailyLog {
  id: string;
  user_id: string;
  log_date: string;
  on_period: boolean;
  flow_level: "light" | "medium" | "heavy" | null;
  mood: number | null;
  symptoms: string[];
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface LogCraving {
  id: string;
  daily_log_id: string;
  label: string;
  custom_text: string | null;
  created_at: string;
}

export interface PartnerFeedItem {
  id: string;
  couple_id: string;
  actor_id: string;
  event_type: "period" | "craving" | "mood" | "symptom";
  title: string;
  body: string | null;
  created_at: string;
}

export interface PushSubscriptionRow {
  id: string;
  user_id: string;
  endpoint: string;
  p256dh: string;
  auth: string;
  created_at: string;
}

export interface CyclePrediction {
  nextStart: Date;
  rangeStart: Date;
  rangeEnd: Date;
  medianCycleLength: number;
  confidence: "low" | "medium" | "high";
  cycleDay: number;
  phase: CyclePhase;
}

export interface CravingInsight {
  phase: CyclePhase;
  label: string;
  count: number;
  percentage: number;
}
