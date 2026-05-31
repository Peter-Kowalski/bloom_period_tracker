"use client";

import { useEffect, useState } from "react";
import { formatDistanceToNow } from "date-fns";
import { Bell } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PartnerInvite } from "@/components/partner-invite";
import { useTrackerData } from "@/hooks/use-tracker-data";
import {
  getOrCreateInviteCode,
  joinCoupleByCode,
  getCoupleForUser,
  getPartnerProfile,
} from "@/lib/data/couple";
import { subscribeToPush } from "@/lib/push/subscribe";
import {
  DEFAULT_NOTIFICATION_PREFS,
} from "@/lib/constants";
import type { NotificationPrefs } from "@/lib/types";

export default function PartnerPage() {
  const { profile, feed, refresh, supabase } = useTrackerData();
  const [inviteCode, setInviteCode] = useState<string | null>(null);
  const [partnerName, setPartnerName] = useState<string | null>(null);
  const [prefs, setPrefs] = useState<NotificationPrefs>(
    DEFAULT_NOTIFICATION_PREFS
  );
  const [pushStatus, setPushStatus] = useState<string | null>(null);

  const isOwner = profile?.role !== "partner";

  useEffect(() => {
    async function load() {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      const membership = await getCoupleForUser(supabase, user.id);
      const couple = membership?.couples as
        | { id: string; invite_code: string; owner_id: string }
        | undefined;

      if (couple?.invite_code && isOwner) {
        setInviteCode(couple.invite_code);
      }

      if (couple?.id) {
        const partner = await getPartnerProfile(
          supabase,
          couple.id,
          user.id
        );
        const p = partner?.profiles as { display_name: string } | undefined;
        if (p?.display_name) setPartnerName(p.display_name);
      }

      if (profile?.notification_prefs) {
        setPrefs({
          ...DEFAULT_NOTIFICATION_PREFS,
          ...(profile.notification_prefs as NotificationPrefs),
        });
      }
    }
    load();
  }, [supabase, profile, isOwner]);

  const handleGenerate = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;
    const code = await getOrCreateInviteCode(supabase, user.id);
    setInviteCode(code);
    await refresh();
  };

  const handleJoin = async (code: string) => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return { error: "Not signed in" };
    return joinCoupleByCode(supabase, user.id, code);
  };

  const savePrefs = async (next: NotificationPrefs) => {
    setPrefs(next);
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;
    await supabase
      .from("profiles")
      .update({ notification_prefs: next })
      .eq("id", user.id);
  };

  const enablePush = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;
    const ok = await subscribeToPush(user.id);
    setPushStatus(ok ? "Notifications enabled!" : "Could not enable notifications");
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Partner</h1>

      <PartnerInvite
        inviteCode={inviteCode}
        onGenerate={handleGenerate}
        onJoin={handleJoin}
        isOwner={isOwner}
        partnerName={partnerName}
      />

      {isOwner && (
        <Card>
          <h3 className="mb-3 font-bold">What partners get notified about</h3>
          <div className="space-y-2 text-sm">
            {(
              [
                ["partner_enabled", "Enable partner notifications"],
                ["notify_period", "Period logs"],
                ["notify_craving", "Craving logs"],
                ["notify_mood", "Mood logs"],
              ] as const
            ).map(([key, label]) => (
              <label key={key} className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={prefs[key]}
                  onChange={(e) =>
                    savePrefs({ ...prefs, [key]: e.target.checked })
                  }
                  className="accent-blush-deep"
                />
                {label}
              </label>
            ))}
          </div>
        </Card>
      )}

      <Card>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-bold">Push notifications</h3>
          <Button variant="secondary" size="sm" onClick={enablePush}>
            <Bell className="h-4 w-4" />
            Enable
          </Button>
        </div>
        {pushStatus && (
          <p className="text-sm text-blush-deep">{pushStatus}</p>
        )}
        <p className="text-xs text-muted">
          Install Bloom to your home screen, then tap Enable. Required for partner
          alerts on your phone.
        </p>
      </Card>

      <Card>
        <h3 className="mb-3 font-bold">Activity feed</h3>
        {feed.length > 0 ? (
          <ul className="space-y-3">
            {feed.map((item) => (
              <li
                key={item.id}
                className="rounded-2xl bg-blush/30 px-3 py-2 text-sm"
              >
                <p className="font-medium">{item.title}</p>
                {item.body && (
                  <p className="text-muted">{item.body}</p>
                )}
                <p className="mt-1 text-xs text-muted">
                  {formatDistanceToNow(new Date(item.created_at), {
                    addSuffix: true,
                  })}
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted">
            {isOwner
              ? "Your partner will see updates here once connected."
              : "Updates from her logs will appear here."}
          </p>
        )}
      </Card>
    </div>
  );
}
