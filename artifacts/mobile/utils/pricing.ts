export type Tier = 1 | 2 | 3 | 4;

export type TierInfo = {
  tier: Tier;
  label: string;
  description: string;
  color: string;
  bg: string;
  base: number;
};

export const TIERS: Record<Tier, TierInfo> = {
  1: {
    tier: 1,
    label: "Tier 1",
    description: "Beginner / Local",
    color: "#64748B",
    bg: "#F1F5F9",
    base: 500,
  },
  2: {
    tier: 2,
    label: "Tier 2",
    description: "Certified",
    color: "#0284C7",
    bg: "#E0F2FE",
    base: 1200,
  },
  3: {
    tier: 3,
    label: "Tier 3",
    description: "State-Level",
    color: "#1A6B3C",
    bg: "#DCFCE7",
    base: 3000,
  },
  4: {
    tier: 4,
    label: "Tier 4",
    description: "Elite",
    color: "#D4A017",
    bg: "#FEF9C3",
    base: 8000,
  },
};

export type AddOn = {
  id: string;
  label: string;
  description: string;
  price: number;
  icon: string;
};

export const ADD_ONS: AddOn[] = [
  {
    id: "video",
    label: "Video Analysis",
    description: "Full session recording + coaching notes",
    price: 500,
    icon: "videocam",
  },
  {
    id: "machine",
    label: "Bowling Machine",
    description: "Automated ball delivery for batting drills",
    price: 300,
    icon: "baseball",
  },
  {
    id: "fitness",
    label: "Fitness Session",
    description: "Strength & conditioning add-on",
    price: 400,
    icon: "fitness",
  },
];

export type Multiplier = {
  label: string;
  value: number;
  reason: string;
  type: "surge" | "discount" | "neutral";
};

export type PriceBreakdown = {
  tierBase: number;
  multipliers: Multiplier[];
  finalHourlyRate: number;
  addOnsTotal: number;
  subtotal: number;
  commission: number;
  commissionRate: number;
  total: number;
  surgeActive: boolean;
  currency: string;
  currencySymbol: string;
};

const METRO_CITIES_INDIA = ["Mumbai", "Delhi", "Bangalore", "Chennai", "Hyderabad", "Kolkata", "Pune", "Ahmedabad"];

export function getMultipliers(
  time: string | null,
  date: Date | null,
  location: string | null,
  rating: number,
  demandLevel: "high" | "medium" | "low"
): Multiplier[] {
  const multipliers: Multiplier[] = [];

  if (date) {
    const dayOfWeek = date.getDay();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
    if (isWeekend) {
      multipliers.push({
        label: "Weekend",
        value: 1.1,
        reason: "+10% weekend rate",
        type: "surge",
      });
    }
  }

  if (time) {
    const hour = parseHour(time);
    if (hour >= 17 && hour <= 20) {
      multipliers.push({
        label: "Peak Hours",
        value: 1.2,
        reason: "+20% evening peak (5–8 PM)",
        type: "surge",
      });
    } else if (hour >= 6 && hour <= 8) {
      multipliers.push({
        label: "Early Morning",
        value: 1.1,
        reason: "+10% early morning slot",
        type: "surge",
      });
    }
  }

  if (location) {
    const isMetro = METRO_CITIES_INDIA.some((city) =>
      location.toLowerCase().includes(city.toLowerCase())
    );
    if (isMetro) {
      multipliers.push({
        label: "Metro City",
        value: 1.25,
        reason: "+25% metro city",
        type: "surge",
      });
    }
  }

  if (demandLevel === "high") {
    multipliers.push({
      label: "High Demand",
      value: 1.5,
      reason: "1.5× surge — many users booking",
      type: "surge",
    });
  } else if (demandLevel === "low") {
    multipliers.push({
      label: "Low Demand",
      value: 0.85,
      reason: "−15% off-peak discount",
      type: "discount",
    });
  }

  if (rating >= 4.8) {
    multipliers.push({
      label: "Top Rated",
      value: 1.1,
      reason: "+10% for 4.8+ star coach",
      type: "surge",
    });
  }

  return multipliers;
}

export function calculatePrice(
  tier: Tier,
  duration: number,
  multipliers: Multiplier[],
  selectedAddOnIds: string[]
): PriceBreakdown {
  const tierInfo = TIERS[tier];
  const tierBase = tierInfo.base;
  const currencySymbol = "₹";
  const currency = "INR";

  const combinedMultiplier = multipliers.reduce((acc, m) => acc * m.value, 1);
  const finalHourlyRate = Math.round(tierBase * combinedMultiplier);

  const addOnsTotal = selectedAddOnIds.reduce((acc, id) => {
    const addon = ADD_ONS.find((a) => a.id === id);
    if (!addon) return acc;
    return acc + addon.price;
  }, 0);

  const subtotal = finalHourlyRate * duration + addOnsTotal;
  const commissionRate = 0.2;
  const commission = Math.round(subtotal * commissionRate);
  const total = subtotal;

  const surgeActive = multipliers.some((m) => m.value > 1 && m.type === "surge");

  return {
    tierBase,
    multipliers,
    finalHourlyRate,
    addOnsTotal,
    subtotal,
    commission,
    commissionRate,
    total,
    surgeActive,
    currency,
    currencySymbol,
  };
}

function parseHour(timeStr: string): number {
  const [timePart, meridiem] = timeStr.split(" ");
  const [hourStr] = timePart.split(":");
  let hour = parseInt(hourStr, 10);
  if (meridiem === "PM" && hour !== 12) hour += 12;
  if (meridiem === "AM" && hour === 12) hour = 0;
  return hour;
}

export function getDemandLevel(
  coachId: string,
  time: string | null,
  date: Date | null
): "high" | "medium" | "low" {
  const seed = coachId.charCodeAt(coachId.length - 1) + (time ? parseHour(time) : 0);
  const mod = seed % 3;
  if (mod === 0) return "high";
  if (mod === 1) return "medium";
  return "low";
}

export function fmt(amount: number, symbol: string = "₹"): string {
  return `${symbol}${amount.toLocaleString("en-IN")}`;
}
