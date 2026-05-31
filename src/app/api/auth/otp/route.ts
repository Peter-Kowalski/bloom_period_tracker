import { NextResponse } from "next/server";
import https from "node:https";
import { getAppUrl, getSupabaseAnonKey, getSupabaseUrl } from "@/lib/env";

export const runtime = "nodejs";

function httpsRequest(
  url: string,
  method: string,
  headers: Record<string, string>,
  body?: string
): Promise<{ status: number; body: string }> {
  return new Promise((resolve, reject) => {
    const parsed = new URL(url);
    const req = https.request(
      {
        hostname: parsed.hostname,
        path: `${parsed.pathname}${parsed.search}`,
        method,
        headers: body
          ? { ...headers, "Content-Length": String(Buffer.byteLength(body)) }
          : headers,
      },
      (res) => {
        let data = "";
        res.on("data", (chunk) => {
          data += chunk;
        });
        res.on("end", () => {
          resolve({ status: res.statusCode ?? 500, body: data });
        });
      }
    );
    req.on("error", reject);
    if (body) req.write(body);
    req.end();
  });
}

export async function POST(request: Request) {
  const { email, name, role } = (await request.json()) as {
    email: string;
    name?: string;
    role?: "owner" | "partner";
  };

  if (!email?.trim()) {
    return NextResponse.json({ error: "Email is required" }, { status: 400 });
  }

  const url = getSupabaseUrl();
  const key = getSupabaseAnonKey();
  const appUrl = getAppUrl();

  if (!url || !key) {
    return NextResponse.json(
      { error: "Supabase is not configured. Check .env.local." },
      { status: 500 }
    );
  }

  let response: { status: number; body: string };
  try {
    response = await httpsRequest(
      `${url}/auth/v1/otp`,
      "POST",
      {
        apikey: key,
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      JSON.stringify({
        email: email.trim(),
        options: {
          email_redirect_to: `${appUrl}/auth/callback`,
          data: {
            display_name: name?.trim(),
            role: role ?? "owner",
          },
        },
      })
    );
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Network error";
    return NextResponse.json(
      {
        error: `Could not reach Supabase (${msg}). Restart \`npm run dev\` after editing .env.local.`,
      },
      { status: 502 }
    );
  }

  let payload: { msg?: string; error_code?: string };
  try {
    payload = JSON.parse(response.body) as { msg?: string; error_code?: string };
  } catch {
    return NextResponse.json(
      { error: "Unexpected response from Supabase" },
      { status: 502 }
    );
  }

  if (response.status < 200 || response.status >= 300) {
    let message = payload.msg ?? "Could not send magic link";
    if (
      response.status === 429 ||
      payload.error_code === "over_email_send_rate_limit"
    ) {
      message =
        "Too many emails sent recently. Wait about an hour, try a different email, or add the user manually in Supabase → Authentication → Users.";
    }
    return NextResponse.json({ error: message }, { status: response.status });
  }

  return NextResponse.json({ ok: true });
}
