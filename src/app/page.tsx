import Link from "next/link";
import { Heart, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function LandingPage() {
  return (
    <main className="gradient-bg flex min-h-dvh flex-col items-center justify-center px-6 text-center">
      <div className="mb-6 text-6xl">🌸</div>
      <h1 className="mb-2 text-4xl font-extrabold tracking-tight text-foreground">
        Bloom
      </h1>
      <p className="mb-2 max-w-sm text-lg text-muted">
        A cute period tracker for cycles, cravings, and gentle partner love.
      </p>
      <div className="mb-8 flex items-center justify-center gap-4 text-sm text-muted">
        <span className="flex items-center gap-1">
          <Sparkles className="h-4 w-4 text-lavender-deep" /> Insights
        </span>
        <span className="flex items-center gap-1">
          <Heart className="h-4 w-4 text-blush-deep" /> Partner alerts
        </span>
      </div>
      <div className="flex w-full max-w-xs flex-col gap-3">
        <Link href="/signup">
          <Button className="w-full" size="lg">
            Get started
          </Button>
        </Link>
        <Link href="/login">
          <Button variant="outline" className="w-full" size="lg">
            Sign in
          </Button>
        </Link>
      </div>
      <p className="mt-8 max-w-xs text-xs text-muted">
        Not medical advice — for personal wellness tracking only.
      </p>
    </main>
  );
}
