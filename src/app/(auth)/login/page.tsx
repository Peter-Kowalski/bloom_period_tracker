"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}

function LoginForm() {
  const searchParams = useSearchParams();
  const urlError = searchParams.get("error");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);

    const supabase = createClient();
    const { error: authError } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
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
      setMessage("Check your email for a magic link! Open it in this same browser.");
    }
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
        {urlError && !error && (
          <p className="mt-4 text-center text-sm text-coral">
            Sign-in link expired or invalid. Request a new magic link below.
          </p>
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
