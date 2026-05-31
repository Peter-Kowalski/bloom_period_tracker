"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [consent, setConsent] = useState(false);
  const [partnerConsent, setPartnerConsent] = useState(false);
  const [loading, setLoading] = useState(false);

  const finish = async () => {
    setLoading(true);
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      router.push("/login");
      return;
    }

    await supabase
      .from("profiles")
      .update({ onboarding_complete: true })
      .eq("id", user.id);

    setLoading(false);
    router.push("/home");
  };

  const steps = [
    <div key="welcome" className="space-y-4 text-center">
      <span className="text-5xl">🌸</span>
      <h1 className="text-2xl font-bold">Welcome to Bloom</h1>
      <p className="text-muted">
        Track your cycle, log cravings, get gentle insights, and optionally
        keep someone special in the loop.
      </p>
      <Button className="w-full" onClick={() => setStep(1)}>
        Continue
      </Button>
    </div>,
    <div key="privacy" className="space-y-4">
      <h2 className="text-xl font-bold">Your privacy matters</h2>
      <ul className="space-y-2 text-sm text-muted">
        <li>Your data stays yours — we do not sell it.</li>
        <li>Partners only see what you choose to share.</li>
        <li>You can unlink a partner anytime in Settings.</li>
        <li>Bloom is not medical advice — talk to a doctor for health concerns.</li>
      </ul>
      <label className="flex items-start gap-2 text-sm">
        <input
          type="checkbox"
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          className="mt-1 accent-blush-deep"
        />
        I understand and agree to use Bloom for personal wellness tracking.
      </label>
      <Button
        className="w-full"
        disabled={!consent}
        onClick={() => setStep(2)}
      >
        I agree
      </Button>
    </div>,
    <div key="partner" className="space-y-4">
      <h2 className="text-xl font-bold">Partner notifications</h2>
      <p className="text-sm text-muted">
        If you connect a partner, they can receive push alerts when you log a
        period or craving. You control each category in Settings.
      </p>
      <label className="flex items-start gap-2 text-sm">
        <input
          type="checkbox"
          checked={partnerConsent}
          onChange={(e) => setPartnerConsent(e.target.checked)}
          className="mt-1 accent-blush-deep"
        />
        I understand partner features require explicit opt-in per notification
        type.
      </label>
      <Button
        className="w-full"
        disabled={!partnerConsent}
        onClick={finish}
      >
        {loading ? "Setting up..." : "Start using Bloom"}
      </Button>
    </div>,
  ];

  return (
    <main className="gradient-bg flex min-h-dvh items-center justify-center px-4">
      <Card className="w-full max-w-md">{steps[step]}</Card>
    </main>
  );
}
