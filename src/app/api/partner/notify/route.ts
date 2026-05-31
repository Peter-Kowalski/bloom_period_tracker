import { NextResponse } from "next/server";
import webpush from "web-push";
import { createClient, createServiceClient } from "@/lib/supabase/server";
import { DEFAULT_NOTIFICATION_PREFS } from "@/lib/constants";

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { eventType, title, body } = (await request.json()) as {
    eventType: "period" | "craving" | "mood";
    title: string;
    body?: string;
  };

  const { data: profile } = await supabase
    .from("profiles")
    .select("notification_prefs, display_name, role")
    .eq("id", user.id)
    .single();

  const prefs = {
    ...DEFAULT_NOTIFICATION_PREFS,
    ...(profile?.notification_prefs as object),
  };

  if (!prefs.partner_enabled) {
    return NextResponse.json({ skipped: "partner disabled" });
  }

  if (eventType === "period" && !prefs.notify_period) {
    return NextResponse.json({ skipped: "period notifications off" });
  }
  if (eventType === "craving" && !prefs.notify_craving) {
    return NextResponse.json({ skipped: "craving notifications off" });
  }
  if (eventType === "mood" && !prefs.notify_mood) {
    return NextResponse.json({ skipped: "mood notifications off" });
  }

  const { data: couple } = await supabase
    .from("couples")
    .select("id")
    .eq("owner_id", user.id)
    .maybeSingle();

  if (!couple) {
    return NextResponse.json({ skipped: "no couple" });
  }

  await supabase.from("partner_feed").insert({
    couple_id: couple.id,
    actor_id: user.id,
    event_type: eventType,
    title,
    body: body ?? null,
  });

  const { data: members } = await supabase
    .from("couple_members")
    .select("user_id")
    .eq("couple_id", couple.id)
    .neq("user_id", user.id);

  const partnerIds = members?.map((m) => m.user_id) ?? [];
  if (partnerIds.length === 0) {
    return NextResponse.json({ ok: true, pushed: 0 });
  }

  const vapidPublic = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const vapidPrivate = process.env.VAPID_PRIVATE_KEY;
  const vapidSubject = process.env.VAPID_SUBJECT;

  if (!vapidPublic || !vapidPrivate || !vapidSubject) {
    return NextResponse.json({ ok: true, pushed: 0, warn: "vapid not configured" });
  }

  webpush.setVapidDetails(vapidSubject, vapidPublic, vapidPrivate);

  const service = await createServiceClient();
  const { data: subscriptions } = await service
    .from("push_subscriptions")
    .select("*")
    .in("user_id", partnerIds);

  let pushed = 0;
  const displayName = profile?.display_name ?? "She";

  for (const sub of subscriptions ?? []) {
    try {
      await webpush.sendNotification(
        {
          endpoint: sub.endpoint,
          keys: { p256dh: sub.p256dh, auth: sub.auth },
        },
        JSON.stringify({
          title: `${displayName} — Bloom`,
          body: title,
          icon: "/icons/icon-192.png",
          data: { url: "/partner" },
        })
      );
      pushed++;
    } catch (e) {
      console.error("Push failed", e);
      if ((e as { statusCode?: number }).statusCode === 410) {
        await service
          .from("push_subscriptions")
          .delete()
          .eq("id", sub.id);
      }
    }
  }

  return NextResponse.json({ ok: true, pushed });
}
