import { formatAmount } from "@/theme/utils/money";
export type MaisonDorBottleType =
  | "amphora"
  | "bow"
  | "obsidian"
  | "monolith"
  | "cylinder"
  | "trunk"
  | "candle";

export type MaisonDorCurrency = "EUR" | "DZD";

export interface MaisonDorSizeSpec {
  label: string;
  mult: number;
}

export interface MaisonDorProductSpec {
  id: string;
  name: string;
  categoryKey: "women" | "men" | "private" | "gifts";
  badgeKey: "limited" | "exclusive";
  basePriceEur: number;
  basePriceDzd: number;
  intensity: number;
  defaultSize: string;
  sizes: MaisonDorSizeSpec[];
  bottleType: MaisonDorBottleType;
  liquidHex: string;
  capHex: string;
}

export interface MaisonDorCartItem {
  key: string;
  id: string;
  size: string;
  engraving: string;
  qty: number;
}

export const MAISON_DOR_FAVS_KEY = "maisondor_favs";
export const MAISON_DOR_CART_KEY = "maisondor_cart";

export const MAISON_DOR_CATEGORIES = ["all", "women", "men", "private", "gifts"] as const;
export type MaisonDorCategoryKey = (typeof MAISON_DOR_CATEGORIES)[number];

export const MAISON_DOR_SAMPLE_KEYS = [
  "sample_jadore",
  "sample_sauvage",
  "sample_gris",
  "sample_jasmin",
] as const;
export type MaisonDorSampleKey = (typeof MAISON_DOR_SAMPLE_KEYS)[number];

export const MAISON_DOR_PRODUCTS: MaisonDorProductSpec[] = [
  {
    id: "jadore-intense",
    name: "J'adore Intense",
    categoryKey: "women",
    badgeKey: "limited",
    basePriceEur: 175,
    basePriceDzd: 42000,
    intensity: 4,
    defaultSize: "50 ml",
    sizes: [
      { label: "50 ml", mult: 1 },
      { label: "100 ml", mult: 1.38 },
      { label: "150 ml", mult: 1.72 },
    ],
    bottleType: "amphora",
    liquidHex: "#E5B85B",
    capHex: "#C5A059",
  },
  {
    id: "miss-dior-parfum",
    name: "Miss Dior Parfum",
    categoryKey: "women",
    badgeKey: "limited",
    basePriceEur: 168,
    basePriceDzd: 40300,
    intensity: 4,
    defaultSize: "50 ml",
    sizes: [
      { label: "50 ml", mult: 1 },
      { label: "100 ml", mult: 1.35 },
      { label: "150 ml", mult: 1.68 },
    ],
    bottleType: "bow",
    liquidHex: "#E8A5B8",
    capHex: "#D4CFC6",
  },
  {
    id: "sauvage-elixir",
    name: "Sauvage Elixir",
    categoryKey: "men",
    badgeKey: "limited",
    basePriceEur: 199,
    basePriceDzd: 47800,
    intensity: 5,
    defaultSize: "50 ml",
    sizes: [
      { label: "50 ml", mult: 1 },
      { label: "100 ml", mult: 1.42 },
      { label: "150 ml", mult: 1.78 },
    ],
    bottleType: "obsidian",
    liquidHex: "#1B2230",
    capHex: "#0D0D0D",
  },
  {
    id: "dior-homme-parfum",
    name: "Dior Homme Parfum",
    categoryKey: "men",
    badgeKey: "exclusive",
    basePriceEur: 155,
    basePriceDzd: 37200,
    intensity: 4,
    defaultSize: "50 ml",
    sizes: [
      { label: "50 ml", mult: 1 },
      { label: "100 ml", mult: 1.36 },
      { label: "150 ml", mult: 1.65 },
    ],
    bottleType: "monolith",
    liquidHex: "#C29B61",
    capHex: "#0D0D0D",
  },
  {
    id: "gris-dior-esprit",
    name: "Gris Dior — Esprit de Parfum",
    categoryKey: "private",
    badgeKey: "exclusive",
    basePriceEur: 231,
    basePriceDzd: 55400,
    intensity: 5,
    defaultSize: "50 ml",
    sizes: [
      { label: "50 ml", mult: 1 },
      { label: "100 ml", mult: 1.45 },
      { label: "150 ml", mult: 1.85 },
    ],
    bottleType: "cylinder",
    liquidHex: "#B3A7B5",
    capHex: "#0D0D0D",
  },
  {
    id: "jasmin-des-anges",
    name: "Jasmin des Anges — Esprit",
    categoryKey: "private",
    badgeKey: "exclusive",
    basePriceEur: 231,
    basePriceDzd: 55400,
    intensity: 4,
    defaultSize: "50 ml",
    sizes: [
      { label: "50 ml", mult: 1 },
      { label: "100 ml", mult: 1.45 },
      { label: "150 ml", mult: 1.85 },
    ],
    bottleType: "cylinder",
    liquidHex: "#EBC899",
    capHex: "#0D0D0D",
  },
  {
    id: "la-malle-des-reves",
    name: "La Malle des Rêves",
    categoryKey: "gifts",
    badgeKey: "limited",
    basePriceEur: 650,
    basePriceDzd: 156000,
    intensity: 5,
    defaultSize: "Coffret",
    sizes: [{ label: "Coffret", mult: 1 }],
    bottleType: "trunk",
    liquidHex: "#FAF9F6",
    capHex: "#C5A059",
  },
  {
    id: "bougie-delice",
    name: "Bougie Dior Délice",
    categoryKey: "gifts",
    badgeKey: "limited",
    basePriceEur: 130,
    basePriceDzd: 31200,
    intensity: 3,
    defaultSize: "250 g",
    sizes: [{ label: "250 g", mult: 1 }],
    bottleType: "candle",
    liquidHex: "#F2E7D3",
    capHex: "#C5A059",
  },
];

export const MAISON_DOR_HERO_FLACON = {
  type: "amphora" as MaisonDorBottleType,
  liquidHex: "#E5B85B",
  capHex: "#C5A059",
};

export const MAISON_DOR_TRUNK_FLACON = {
  type: "trunk" as MaisonDorBottleType,
  liquidHex: "#FAF9F6",
  capHex: "#C5A059",
};

export const MAISON_DOR_SVG = {
  white: "#FFFFFF",
  ivory: "#FAF9F6",
  obsidian: "#0D0D0D",
  gold: "#C5A059",
  goldLight: "#E6C98B",
  goldDark: "#8C6D2F",
  ringGold: "#F5E4B8",
  borderLight: "#E8E4DC",
  borderMid: "#D8D2C8",
  borderHeavy: "#CFC9BE",
  bowGrey: "#D4CFC6",
  bowStroke: "#B8B2A7",
  taupe: "#8C7D6B",
  amphoraRings: [58, 66, 74, 82, 90] as const,
  amphoraPath: "M84,96 C52,126 48,196 100,224 C152,196 148,126 116,96 Z",
  bowLeft: "M100,88 L76,78 C70,84 70,92 76,98 Z",
  bowRight: "M100,88 L124,78 C130,84 130,92 124,98 Z",
};

export function buildMaisonDorFlaconId(type: MaisonDorBottleType, liquidHex: string): string {
  return `${type}-${liquidHex.replace("#", "")}`;
}

export function maisonDorGradId(prefix: string, id: string): string {
  return `md-${prefix}-${id}`;
}

export function maisonDorUrlRef(id: string): string {
  return `url(#${id})`;
}

export function getMaisonDorPrice(
  product: MaisonDorProductSpec,
  sizeLabel: string,
  currency: MaisonDorCurrency,
): number {
  const sizeObj = product.sizes.find((s) => s.label === sizeLabel) ?? product.sizes[0];
  if (currency === "EUR") {
    return Math.round(product.basePriceEur * sizeObj.mult);
  }
  return Math.round((product.basePriceDzd * sizeObj.mult) / 100) * 100;
}

export function formatMaisonDorPrice(amount: number, currency: MaisonDorCurrency): string {
  const formatted = formatAmount(amount, "fr-FR");
  return currency === "EUR" ? `${formatted} €` : `${formatted} DA`;
}

export function formatMaisonDorCurrencyToggle(currency: MaisonDorCurrency): string {
  return currency === "EUR" ? "EUR €" : "DZD DA";
}

export function loadMaisonDorFavs(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(MAISON_DOR_FAVS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as string[]) : [];
  } catch {
    return [];
  }
}

export function saveMaisonDorFavs(items: string[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(MAISON_DOR_FAVS_KEY, JSON.stringify(items));
  } catch {
    // ignore storage errors
  }
}

export function loadMaisonDorCart(): MaisonDorCartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(MAISON_DOR_CART_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as MaisonDorCartItem[]) : [];
  } catch {
    return [];
  }
}

export function saveMaisonDorCart(items: MaisonDorCartItem[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(MAISON_DOR_CART_KEY, JSON.stringify(items));
  } catch {
    // ignore storage errors
  }
}
