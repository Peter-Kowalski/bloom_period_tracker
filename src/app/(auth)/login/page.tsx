"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);

    try {
      const res = await fetch("/api/auth/otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = (await res.json()) as { error?: string };

      if (!res.ok) {
        setError(data.error ?? "Could not send magic link");
      } else {
        setMessage("Check your email for a magic link!");
      }
    } catch {
      setError(
        "Network error — check your connection and .env.local Supabase settings."
      );
    }

    setLoading(false);
  };

  return (
    <main className="gradient-bg flex min-h-dvh items-center justify-center px-4">
      <Card className="w-full max-w-md">
        <div className="mb-6 text-center">
          <span className="text-4xl">🌸</span>
          <h1 className="mt-2 text-2xl font-bold">Welcome back</h1>
          <p className="text-sm text-muted">Sign in with a magic link</p>
        </div>
        <form onSubmit={handleLogin} className="space-y-4">
          <Input
            type="email"
            placeholder="you@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Sending..." : "Send magic link"}
          </Button>
        </form>
        {message && (
          <p className="mt-4 text-center text-sm text-blush-deep">{message}</p>
        )}
        {error && (
          <p className="mt-4 text-center text-sm text-coral">{error}</p>
        )}
        <p className="mt-6 text-center text-sm text-muted">
          New here?{" "}
          <Link href="/signup" className="font-semibold text-blush-deep">
            Create account
          </Link>
        </p>
      </Card>
    </main>
  );
}
