"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Calendar, Heart, Home, Settings, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

const links = [
  { href: "/home", label: "Home", icon: Home },
  { href: "/calendar", label: "Calendar", icon: Calendar },
  { href: "/insights", label: "Insights", icon: Sparkles },
  { href: "/partner", label: "Partner", icon: Heart },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-blush-deep/15 bg-card/95 backdrop-blur-lg pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto flex max-w-lg items-center justify-around px-2 py-2">
        {links.map(({ href, label, icon: Icon }) => {
          const active = pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex flex-col items-center gap-0.5 rounded-2xl px-3 py-2 text-xs font-medium transition-colors",
                active
                  ? "text-blush-deep"
                  : "text-muted hover:text-foreground"
              )}
            >
              <Icon
                className={cn("h-5 w-5", active && "fill-blush-deep/20")}
              />
              {label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
