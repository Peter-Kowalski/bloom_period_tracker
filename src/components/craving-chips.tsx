"use client";

import { CRAVING_OPTIONS } from "@/lib/constants";
import { cn } from "@/lib/utils";

interface CravingChipsProps {
  selected: string[];
  onChange: (selected: string[]) => void;
  customCraving: string;
  onCustomChange: (value: string) => void;
}

export function CravingChips({
  selected,
  onChange,
  customCraving,
  onCustomChange,
}: CravingChipsProps) {
  const toggle = (id: string) => {
    onChange(
      selected.includes(id)
        ? selected.filter((s) => s !== id)
        : [...selected, id]
    );
  };

  return (
    <div className="space-y-3">
      <p className="text-sm font-medium text-muted">What are you craving?</p>
      <div className="flex flex-wrap gap-2">
        {CRAVING_OPTIONS.map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => toggle(opt.id)}
            className={cn(
              "rounded-full border-2 px-3 py-1.5 text-sm font-medium transition-all",
              selected.includes(opt.id)
                ? "border-blush-deep bg-blush-deep/20 text-foreground"
                : "border-blush-deep/20 bg-card hover:border-blush-deep/50"
            )}
          >
            {opt.emoji} {opt.label}
          </button>
        ))}
      </div>
      <input
        type="text"
        placeholder="Or type something specific..."
        value={customCraving}
        onChange={(e) => onCustomChange(e.target.value)}
        className="w-full rounded-2xl border-2 border-blush-deep/20 bg-card px-4 py-2.5 text-sm focus:border-blush-deep focus:outline-none"
      />
    </div>
  );
}
