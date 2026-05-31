"use client";

import { ExternalLink, ShoppingBag } from "lucide-react";
import { getAvailableProviders } from "@/lib/integrations/food-delivery";

interface FoodDeliveryPlaceholderProps {
  cravingLabel: string;
}

export function FoodDeliveryPlaceholder({
  cravingLabel,
}: FoodDeliveryPlaceholderProps) {
  const providers = getAvailableProviders();

  return (
    <div className="rounded-2xl border-2 border-dashed border-mint/60 bg-mint/20 p-4">
      <div className="mb-2 flex items-center gap-2 text-sm font-semibold">
        <ShoppingBag className="h-4 w-4" />
        Order comfort food
      </div>
      <p className="mb-3 text-xs text-muted">
        Full Blinkit & Zomato API integration coming soon. For now, open search in
        your favorite app:
      </p>
      <div className="flex flex-wrap gap-2">
        {providers.map((p) => (
          <a
            key={p.id}
            href={p.buildOrderUrl({ cravingLabel })}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-xl bg-card px-3 py-1.5 text-sm font-medium shadow-sm hover:bg-blush/40"
          >
            {p.name}
            <ExternalLink className="h-3 w-3" />
          </a>
        ))}
      </div>
    </div>
  );
}
