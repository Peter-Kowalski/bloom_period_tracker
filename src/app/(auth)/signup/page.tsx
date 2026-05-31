"use client";

import Link from "next/link";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";

export default function SignupPage() {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState<"owner" | "partner">("owner");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);

    const supabase = createClient();
    const { error: authError } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
        data: { display_name: name, role },
      },
    });

    setLoading(false);
    if (authError) {
      const msg =
        authError.message === "email rate limit exceeded" ||
        authError.message.includes("rate limit")
          ? "Too many emails sent recently. Wait about an hour or try a different email."
          : authError.message;
      setError(msg);
    } else {
      setMessage("Check your email to complete signup! Open the link in this same browser.");
    }
  };

  return (
    <main className="gradient-bg flex min-h-dvh items-center justify-center px-4 py-8">
      <Card className="w-full max-w-md">
        <div className="mb-6 text-center">
          <span className="text-4xl">🌸</span>
          <h1 className="mt-2 text-2xl font-bold">Join Bloom</h1>
        </div>
        <form onSubmit={handleSignup} className="space-y-4">
          <Input
            placeholder="Your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <Input
            type="email"
            placeholder="you@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <div className="space-y-2">
            <p className="text-sm font-medium">I am signing up as</p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setRole("owner")}
                className={`flex-1 rounded-2xl border-2 py-2 text-sm font-medium ${
                  role === "owner"
                    ? "border-blush-deep bg-blush/40"
                    : "border-blush-deep/20"
                }`}
              >
                Tracking my cycle
              </button>
              <button
                type="button"
                onClick={() => setRole("partner")}
                className={`flex-1 rounded-2xl border-2 py-2 text-sm font-medium ${
                  role === "partner"
                    ? "border-blush-deep bg-blush/40"
                    : "border-blush-deep/20"
                }`}
              >
                Supportive partner
              </button>
            </div>
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Sending..." : "Continue"}
          </Button>
        </form>
        {message && (
          <p className="mt-4 text-center text-sm text-blush-deep">{message}</p>
        )}
        {error && (
          <p className="mt-4 text-center text-sm text-coral">{error}</p>
        )}
        <p className="mt-6 text-center text-sm text-muted">
          Have an account?{" "}
          <Link href="/login" className="font-semibold text-blush-deep">
            Sign in
          </Link>
        </p>
      </Card>
    </main>
  );
}
