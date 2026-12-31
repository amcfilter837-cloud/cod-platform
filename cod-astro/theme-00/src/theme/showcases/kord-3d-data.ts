import { formatAmount } from "@/theme/utils/money";
export type KordSizeId = "S" | "M" | "L" | "XL" | "XXL";
export type KordViewModeId = "front" | "back" | "on-model" | "details";
export type KordGraphicType =
  | "monolith"
  | "nocturne"
  | "terrain"
  | "vector"
  | "solstice"
  | "static"
  | "atelier"
  | "prism";
export type KordProductId =
  | "kord-01-brutalist"
  | "kord-02-crimson"
  | "kord-03-terrain"
  | "kord-04-cobalt"
  | "kord-05-dune"
  | "kord-06-volt"
  | "kord-07-burgundy"
  | "kord-08-slate";

export interface KordColorwaySpec {
  id: string;
  fabric: string;
  shade: string;
  highlight: string;
  collar: string;
  ink: string;
  accent: string;
}

export interface KordProductSpec {
  id: KordProductId;
  code: string;
  name: string;
  priceUSD: number;
  priceDZD: number;
  gsm: string;
  bg: string;
  ink: string;
  muted: string;
  surface: string;
  border: string;
  accent: string;
  graphicType: KordGraphicType;
  colorways: readonly KordColorwaySpec[];
}

export interface KordCartItem {
  key: string;
  productId: KordProductId;
  graphicType: KordGraphicType;
  colorway: KordColorwaySpec;
  size: KordSizeId;
  priceUSD: number;
  priceDZD: number;
  qty: number;
}

export const KORD_SIZES: readonly KordSizeId[] = ["S", "M", "L", "XL", "XXL"];
export const KORD_VIEW_MODES: readonly KordViewModeId[] = ["front", "back", "on-model", "details"];

export const KORD_SVG_TOKENS = {
  black: "#000000",
  white: "#FFFFFF",
  staticInk: "#141516",
} as const;

export const KORD_SVG_PATHS = {
  teeBody:
    "M156,74 L106,86 L34,162 L78,224 L112,188 L112,386 Q200,398 288,386 L288,188 L322,224 L366,162 L294,86 L244,74 Q200,108 156,74 Z",
  teeFold: "M112,188 L112,386 Q200,398 288,386 L288,188",
  collarFront: "M152,72 Q200,114 248,72 L242,84 Q200,124 158,84 Z",
  collarBack: "M152,72 Q200,88 248,72 L244,86 Q200,102 156,86 Z",
  neckDepth: "M156,74 Q200,104 244,74 Q200,66 156,74 Z",
} as const;

export const KORD_COLORWAY_NAMES: Record<string, string> = {
  chalk: "Chalk",
  concrete: "Concrete",
  obsidian: "Obsidian",
  crimson: "Crimson",
  ash: "Washed Ash",
  moss: "Moss",
  olive: "Deep Olive",
  sage: "Lichen",
  cobalt: "Cobalt",
  ice: "Glacier Ice",
  navy: "Midnight",
  sand: "Dune Sand",
  umber: "Umber",
  ecru: "Raw Ecru",
  charcoal: "Charcoal",
  graphite: "Graphite",
  black: "Jet Black",
  burgundy: "Oxblood",
  cream: "Antique Cream",
  plum: "Dark Plum",
  slate: "Steel Slate",
  silver: "Mist Silver",
  ink: "Carbon",
};

export const KORD_PRODUCTS: readonly KordProductSpec[] = [
  {
    id: "kord-01-brutalist",
    code: "KD-01",
    name: "MONOLITH",
    priceUSD: 68,
    priceDZD: 9200,
    gsm: "310 GSM",
    bg: "#EBEAE6",
    ink: "#141413",
    muted: "#6E6D68",
    surface: "rgba(255,255,255,0.68)",
    border: "rgba(20,20,19,0.12)",
    accent: "#141413",
    graphicType: "monolith",
    colorways: [
      { id: "chalk", fabric: "#F4F3EE", shade: "#DEDCD4", highlight: "#FFFFFF", collar: "#E5E3DC", ink: "#141413", accent: "#C84B31" },
      { id: "concrete", fabric: "#C8C6BE", shade: "#AEACA4", highlight: "#DBD9D2", collar: "#B8B6AE", ink: "#141413", accent: "#141413" },
      { id: "obsidian", fabric: "#1C1C1B", shade: "#0F0F0E", highlight: "#2E2E2C", collar: "#141413", ink: "#F4F3EE", accent: "#C84B31" },
    ],
  },
  {
    id: "kord-02-crimson",
    code: "KD-02",
    name: "NOCTURNE",
    priceUSD: 74,
    priceDZD: 9900,
    gsm: "320 GSM",
    bg: "#141416",
    ink: "#F5F4F0",
    muted: "#9A9893",
    surface: "rgba(30,30,34,0.72)",
    border: "rgba(245,244,240,0.14)",
    accent: "#E11D2E",
    graphicType: "nocturne",
    colorways: [
      { id: "obsidian", fabric: "#1C1C1F", shade: "#101012", highlight: "#2C2C31", collar: "#151518", ink: "#F5F4F0", accent: "#E11D2E" },
      { id: "crimson", fabric: "#7A1620", shade: "#5A0E16", highlight: "#96222E", collar: "#64111A", ink: "#F5F4F0", accent: "#F5F4F0" },
      { id: "ash", fabric: "#4A4A4E", shade: "#353538", highlight: "#5E5E63", collar: "#3E3E42", ink: "#F5F4F0", accent: "#E11D2E" },
    ],
  },
  {
    id: "kord-03-terrain",
    code: "KD-03",
    name: "TERRAIN",
    priceUSD: 72,
    priceDZD: 9700,
    gsm: "300 GSM",
    bg: "#DFE3D9",
    ink: "#1E241C",
    muted: "#5E665B",
    surface: "rgba(248,250,245,0.72)",
    border: "rgba(30,36,28,0.14)",
    accent: "#4A5D41",
    graphicType: "terrain",
    colorways: [
      { id: "moss", fabric: "#5E6A56", shade: "#485241", highlight: "#73806A", collar: "#4F5A48", ink: "#F1F2EC", accent: "#D8DFC8" },
      { id: "olive", fabric: "#3B4236", shade: "#2A3026", highlight: "#4C5446", collar: "#31372D", ink: "#E8ECE2", accent: "#A8B59B" },
      { id: "sage", fabric: "#C9CEBF", shade: "#B2B7A7", highlight: "#D9DDD1", collar: "#BCC1B2", ink: "#1E241C", accent: "#4A5D41" },
    ],
  },
  {
    id: "kord-04-cobalt",
    code: "KD-04",
    name: "VECTOR",
    priceUSD: 70,
    priceDZD: 9400,
    gsm: "295 GSM",
    bg: "#E3ECF7",
    ink: "#0F1B33",
    muted: "#4D5E7E",
    surface: "rgba(255,255,255,0.72)",
    border: "rgba(15,27,51,0.14)",
    accent: "#1D4ED8",
    graphicType: "vector",
    colorways: [
      { id: "cobalt", fabric: "#1E3F8A", shade: "#142C63", highlight: "#2D54AD", collar: "#183370", ink: "#F0F5FF", accent: "#93C5FD" },
      { id: "ice", fabric: "#ECF2FA", shade: "#D5DFEC", highlight: "#FFFFFF", collar: "#DCE5F2", ink: "#0F1B33", accent: "#1D4ED8" },
      { id: "navy", fabric: "#131C30", shade: "#0B111E", highlight: "#212F4D", collar: "#0E1524", ink: "#E0ECFF", accent: "#3B82F6" },
    ],
  },
  {
    id: "kord-05-dune",
    code: "KD-05",
    name: "SOLSTICE",
    priceUSD: 68,
    priceDZD: 9200,
    gsm: "305 GSM",
    bg: "#EFE7DA",
    ink: "#2C2118",
    muted: "#736253",
    surface: "rgba(255,252,247,0.72)",
    border: "rgba(44,33,24,0.14)",
    accent: "#9A5B2F",
    graphicType: "solstice",
    colorways: [
      { id: "sand", fabric: "#DFCFAF", shade: "#C7B694", highlight: "#ECE0C6", collar: "#D1C09E", ink: "#2C2118", accent: "#9A5B2F" },
      { id: "umber", fabric: "#5E4230", shade: "#452F21", highlight: "#75543E", collar: "#4D3526", ink: "#F5EDE0", accent: "#DFCFAF" },
      { id: "ecru", fabric: "#F4EDE0", shade: "#DDD4C3", highlight: "#FFFBF2", collar: "#E6DEC9", ink: "#2C2118", accent: "#9A5B2F" },
    ],
  },
  {
    id: "kord-06-volt",
    code: "KD-06",
    name: "STATIC",
    priceUSD: 76,
    priceDZD: 10200,
    gsm: "325 GSM",
    bg: "#1F2022",
    ink: "#F2F4F0",
    muted: "#9CA09B",
    surface: "rgba(42,43,46,0.74)",
    border: "rgba(242,244,240,0.14)",
    accent: "#C9F31D",
    graphicType: "static",
    colorways: [
      { id: "charcoal", fabric: "#2E3033", shade: "#1F2022", highlight: "#404347", collar: "#25272A", ink: "#F2F4F0", accent: "#C9F31D" },
      { id: "graphite", fabric: "#4A4D52", shade: "#36383C", highlight: "#5E6268", collar: "#3E4145", ink: "#F2F4F0", accent: "#C9F31D" },
      { id: "black", fabric: "#141516", shade: "#0A0A0B", highlight: "#242628", collar: "#0F1011", ink: "#F2F4F0", accent: "#C9F31D" },
    ],
  },
  {
    id: "kord-07-burgundy",
    code: "KD-07",
    name: "ATELIER",
    priceUSD: 72,
    priceDZD: 9700,
    gsm: "310 GSM",
    bg: "#3B1820",
    ink: "#F6EFE6",
    muted: "#C2A8AA",
    surface: "rgba(74,30,40,0.72)",
    border: "rgba(246,239,230,0.16)",
    accent: "#E9C4A6",
    graphicType: "atelier",
    colorways: [
      { id: "burgundy", fabric: "#571E2B", shade: "#3D131D", highlight: "#702A3A", collar: "#471722", ink: "#F6EFE6", accent: "#E9C4A6" },
      { id: "cream", fabric: "#EFE7DC", shade: "#D6CCBD", highlight: "#F8F2EA", collar: "#E0D6C8", ink: "#471722", accent: "#7A2738" },
      { id: "plum", fabric: "#36202E", shade: "#24141E", highlight: "#4A2D40", collar: "#2B1925", ink: "#F6EFE6", accent: "#E9C4A6" },
    ],
  },
  {
    id: "kord-08-slate",
    code: "KD-08",
    name: "PRISM",
    priceUSD: 70,
    priceDZD: 9400,
    gsm: "300 GSM",
    bg: "#DCE1E6",
    ink: "#171E26",
    muted: "#596573",
    surface: "rgba(255,255,255,0.72)",
    border: "rgba(23,30,38,0.14)",
    accent: "#475569",
    graphicType: "prism",
    colorways: [
      { id: "slate", fabric: "#6E7985", shade: "#545E69", highlight: "#85919E", collar: "#5E6873", ink: "#F4F7FA", accent: "#E2E8F0" },
      { id: "silver", fabric: "#CFD6DD", shade: "#B6BFC8", highlight: "#DFE5EB", collar: "#C0C8D0", ink: "#171E26", accent: "#334155" },
      { id: "ink", fabric: "#1E252D", shade: "#12171D", highlight: "#2E3844", collar: "#171D24", ink: "#E2E8F0", accent: "#94A3B8" },
    ],
  },
];

export function formatKordPrice(
  usd: number,
  dzd: number,
  currency: "USD" | "DZD",
  dzdSymbol = "DZD",
): string {
  if (currency === "DZD") {
    return formatAmount(dzd, "en-US") + " " + (dzdSymbol || "DZD");
  }
  return "$" + formatAmount(usd, "en-US");
}

export function buildKordSlideTransform(
  tx: number,
  tz: number,
  ry: number,
  rx: number,
  scale: number,
): string {
  return `translate3d(${tx}vw, 0, ${tz}px) rotateY(${ry}deg) rotateX(${rx}deg) scale(${scale})`;
}

export function kordStageVars(product: KordProductSpec): Record<string, string> {
  return {
    "--kord-bg": product.bg,
    "--kord-ink": product.ink,
    "--kord-muted": product.muted,
    "--kord-surface": product.surface,
    "--kord-border": product.border,
  };
}

export function loadKordStorage<T>(key: string, fallback: T): T {
  try {
    if (typeof window === "undefined") return fallback;
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function saveKordStorage<T>(key: string, value: T): void {
  try {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    return;
  }
}
