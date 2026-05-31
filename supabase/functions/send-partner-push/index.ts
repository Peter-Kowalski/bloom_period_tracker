/**
 * Supabase Edge Function — optional database webhook trigger.
 * Deploy: supabase functions deploy send-partner-push
 *
 * For v1, the Next.js /api/partner/notify route handles pushes on save.
 * This function can be wired to daily_logs INSERT webhooks for redundancy.
 */

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  const payload = await req.json();
  const record = payload.record;

  if (!record?.user_id) {
    return new Response(JSON.stringify({ skipped: true }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const appUrl = Deno.env.get("APP_URL") ?? "";
  await fetch(`${appUrl}/api/partner/notify`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      eventType: record.on_period ? "period" : "craving",
      title: record.on_period
        ? "Period day logged"
        : "New daily log",
    }),
  });

  return new Response(JSON.stringify({ ok: true }), {
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
});
