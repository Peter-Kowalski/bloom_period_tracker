/**
 * Food delivery integration stub for future Blinkit / Zomato APIs.
 */

export interface FoodDeliveryOrderParams {
  cravingLabel: string;
  customText?: string;
  userLocation?: { lat: number; lng: number };
}

export interface FoodDeliveryProvider {
  id: "blinkit" | "zomato";
  name: string;
  isAvailable(): boolean;
  buildOrderUrl(params: FoodDeliveryOrderParams): string;
  searchItems?(query: string): Promise<{ name: string; url: string }[]>;
}

export class BlinkitProvider implements FoodDeliveryProvider {
  id = "blinkit" as const;
  name = "Blinkit";

  isAvailable(): boolean {
    return Boolean(process.env.BLINKIT_API_KEY);
  }

  buildOrderUrl(params: FoodDeliveryOrderParams): string {
    const q = encodeURIComponent(params.customText || params.cravingLabel);
    return `https://blinkit.com/s/?q=${q}`;
  }
}

export class ZomatoProvider implements FoodDeliveryProvider {
  id = "zomato" as const;
  name = "Zomato";

  isAvailable(): boolean {
    return Boolean(process.env.ZOMATO_API_KEY);
  }

  buildOrderUrl(params: FoodDeliveryOrderParams): string {
    const q = encodeURIComponent(params.customText || params.cravingLabel);
    return `https://www.zomato.com/search?q=${q}`;
  }
}

export const foodProviders: FoodDeliveryProvider[] = [
  new BlinkitProvider(),
  new ZomatoProvider(),
];

export function getAvailableProviders(): FoodDeliveryProvider[] {
  return foodProviders.filter((p) => p.isAvailable() || true);
}
