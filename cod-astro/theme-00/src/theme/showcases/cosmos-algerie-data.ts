import { formatAmount } from "@/theme/utils/money";
import type { CSSProperties } from "react";

export type CosmosShoeType = "sneaker" | "derby" | "chelsea" | "boots" | "mocassin" | "sandal";

export interface CosmosColorOption {
  id: string;
  name: string;
  hex: string;
  sole: string;
  accent: string;
}

export interface CosmosProductSpec {
  id: string;
  name: string;
  type: CosmosShoeType;
  price: number;
  oldPrice: number | null;
  sizes: number[];
  colors: CosmosColorOption[];
  categories: string[];
}

export interface CosmosCollectionSpec {
  id: string;
  label: string;
  count: number;
  bg: string;
  fg: string;
  type: CosmosShoeType;
  isDark: boolean;
}

export interface CosmosWilayaRate {
  name: string;
  domicile: number;
  stopdesk: number;
}

export interface CosmosCartItem {
  key: string;
  id: string;
  name: string;
  type: CosmosShoeType;
  price: number;
  color: CosmosColorOption;
  size: number;
  qty: number;
}

export const COSMOS_STORAGE_KEY = "cosmos_dz_cart";

export const COSMOS_ALL_SIZE_KEY = "Toutes";

export const COSMOS_ALL_SIZES: Array<string | number> = [
  COSMOS_ALL_SIZE_KEY,
  36,
  37,
  38,
  39,
  40,
  41,
  42,
  43,
  44,
  45,
  46,
];

export const COSMOS_HERO_SHOE = {
  type: "chelsea" as CosmosShoeType,
  color: "#8B4513",
  sole: "#2E1F14",
  accent: "#A85C24",
  price: 5900,
};

export const COSMOS_SPOTLIGHT_SHOES = [
  {
    id: "valencia-2026",
    name: "Valencia 2026",
    price: 4600,
    type: "sandal" as CosmosShoeType,
    color: "#8B4513",
    sole: "#4A2B15",
    accent: "#A85C24",
  },
  {
    id: "estiva",
    name: "Estiva",
    price: 3900,
    type: "sandal" as CosmosShoeType,
    color: "#EFECE6",
    sole: "#9A8268",
    accent: "#DED9CE",
  },
];

export const COSMOS_PRODUCTS: CosmosProductSpec[] = [
  {
    id: "explore-v2",
    name: "Explore V2",
    type: "sneaker",
    price: 5900,
    oldPrice: 6900,
    sizes: [40, 41, 42, 43],
    colors: [
      { id: "noir", name: "Noir", hex: "#171717", sole: "#E6E4DF", accent: "#3F3F46" },
      { id: "marron", name: "Marron", hex: "#7A421D", sole: "#EFECE6", accent: "#9B5A2C" },
    ],
    categories: ["Hommes", "Sneakers", "Hiver 2027", "FALL/WINTER 2027"],
  },
  {
    id: "boots-derby",
    name: "Boots Derby",
    type: "derby",
    price: 5900,
    oldPrice: 6900,
    sizes: [39, 40, 41, 42, 43, 44],
    colors: [
      { id: "noir", name: "Noir", hex: "#151515", sole: "#2B2B2B", accent: "#383838" },
      { id: "marron", name: "Marron", hex: "#6E3B1B", sole: "#2F2118", accent: "#8E4F26" },
    ],
    categories: ["Hommes", "Boots", "PREMIUM (CUIR)", "Hiver 2027", "FALL/WINTER 2027"],
  },
  {
    id: "chelsea-boots",
    name: "Chelsea Boots",
    type: "chelsea",
    price: 5900,
    oldPrice: 6900,
    sizes: [39, 40, 41, 42, 43, 44, 45, 46],
    colors: [
      { id: "noir", name: "Noir", hex: "#141414", sole: "#262626", accent: "#2D2D2D" },
      { id: "marron", name: "Marron", hex: "#8B4513", sole: "#2E1F14", accent: "#A85C24" },
    ],
    categories: ["Hommes", "Boots", "Hiver 2027", "FALL/WINTER 2027", "PREMIUM (CUIR)"],
  },
  {
    id: "camden-boots",
    name: "Camden Boots",
    type: "boots",
    price: 5900,
    oldPrice: 6900,
    sizes: [39, 40, 41, 42, 43, 44],
    colors: [
      { id: "beige", name: "Beige", hex: "#C7B299", sole: "#3F352C", accent: "#D8C7B2" },
      { id: "gris", name: "Gris", hex: "#6B7280", sole: "#2A2E33", accent: "#8D939E" },
      { id: "noir", name: "Noir", hex: "#1A1A1A", sole: "#0F0F0F", accent: "#333333" },
    ],
    categories: ["Hommes", "Boots", "Hiver 2027", "FALL/WINTER 2027"],
  },
  {
    id: "boots-v3",
    name: "Boots V3",
    type: "boots",
    price: 4800,
    oldPrice: 5200,
    sizes: [40, 41, 42, 43, 44],
    colors: [
      { id: "noir", name: "Noir", hex: "#1C1C1C", sole: "#2B2B2B", accent: "#3A3A3A" },
      { id: "marron", name: "Marron", hex: "#7C4725", sole: "#322217", accent: "#9A5A32" },
    ],
    categories: ["Hommes", "Boots", "Déstockage"],
  },
  {
    id: "chester",
    name: "Chester",
    type: "mocassin",
    price: 5400,
    oldPrice: 5900,
    sizes: [40, 41, 42, 43],
    colors: [
      { id: "noir-carbone", name: "Noir Carbone", hex: "#161618", sole: "#2D2D30", accent: "#343438" },
      { id: "tabac-vintage", name: "Tabac Vintage", hex: "#9A6234", sole: "#3D2B1F", accent: "#B87C4B" },
      { id: "marron-retro", name: "Marron Retro", hex: "#63371E", sole: "#2C1C13", accent: "#824B2B" },
    ],
    categories: ["Hommes", "Mocassins", "PREMIUM (CUIR)"],
  },
  {
    id: "cosmos-downtown",
    name: "Cosmos Downtown",
    type: "mocassin",
    price: 5500,
    oldPrice: null,
    sizes: [40, 41, 42, 43],
    colors: [{ id: "marron", name: "Marron", hex: "#754120", sole: "#2C1D13", accent: "#95562E" }],
    categories: ["Hommes", "Mocassins", "Classique"],
  },
  {
    id: "cosmos-marco",
    name: "Cosmos Marco",
    type: "mocassin",
    price: 5200,
    oldPrice: null,
    sizes: [39, 40, 41, 42, 43, 44],
    colors: [
      { id: "noir", name: "Noir", hex: "#181818", sole: "#2E2E2E", accent: "#363636" },
      { id: "marron", name: "Marron", hex: "#6D3D1E", sole: "#2C1B10", accent: "#8D512A" },
    ],
    categories: ["Hommes", "Mocassins", "Classique"],
  },
  {
    id: "cosmos-como",
    name: "Cosmos Como",
    type: "mocassin",
    price: 5500,
    oldPrice: null,
    sizes: [39, 40, 41, 42, 43, 44],
    colors: [
      { id: "vert", name: "Vert", hex: "#2F4F3E", sole: "#1F2923", accent: "#446B56" },
      { id: "marron", name: "Marron", hex: "#7A4624", sole: "#2D1E13", accent: "#9C5C33" },
      { id: "gris", name: "Gris", hex: "#5D636A", sole: "#26292D", accent: "#7E858E" },
    ],
    categories: ["Hommes", "Mocassins", "Wolf Collection"],
  },
  {
    id: "valencia-2026",
    name: "Valencia 2026",
    type: "sandal",
    price: 4600,
    oldPrice: null,
    sizes: [37, 38, 39, 40],
    colors: [
      { id: "beige", name: "Beige", hex: "#D8C3A5", sole: "#8D6E4D", accent: "#E8D8C2" },
      { id: "cognac", name: "Cognac", hex: "#8B4513", sole: "#4A2B15", accent: "#A85C24" },
      { id: "noir", name: "Noir", hex: "#171717", sole: "#333333", accent: "#2C2C2C" },
      { id: "turquoise", name: "Turquoise", hex: "#2A9D8F", sole: "#6E5A44", accent: "#45B8AA" },
      { id: "nude", name: "Nude", hex: "#E3C5B8", sole: "#9C7F6C", accent: "#F0D9CE" },
    ],
    categories: ["Femmes", "Sandales", "Pour Elle"],
  },
  {
    id: "estiva",
    name: "Estiva",
    type: "sandal",
    price: 3900,
    oldPrice: null,
    sizes: [37, 38, 39, 40],
    colors: [
      { id: "beige-ivoire", name: "Beige Ivoire", hex: "#EFECE6", sole: "#9A8268", accent: "#DED9CE" },
      { id: "noir", name: "Noir", hex: "#191919", sole: "#2F2F2F", accent: "#3B3B3B" },
      { id: "turquoise", name: "Turquoise", hex: "#3AAFA9", sole: "#7C6652", accent: "#5FC8C2" },
      { id: "marron", name: "Marron", hex: "#7D4927", sole: "#3D2719", accent: "#9B5F38" },
    ],
    categories: ["Femmes", "Sandales", "Pour Elle"],
  },
  {
    id: "sandale-but",
    name: "Sandale Cosmos B.U.T",
    type: "sandal",
    price: 3200,
    oldPrice: 3900,
    sizes: [36, 37, 38, 39, 40, 41],
    colors: [
      { id: "beige", name: "Beige", hex: "#D4BFA3", sole: "#6E5943", accent: "#E5D5BF" },
      { id: "bleu", name: "Bleu", hex: "#2B4C7E", sole: "#1D2D44", accent: "#4269A3" },
      { id: "noir", name: "Noir", hex: "#1A1A1A", sole: "#2E2E2E", accent: "#3A3A3A" },
    ],
    categories: ["Femmes", "Sandales", "Déstockage"],
  },
];

export const COSMOS_COLLECTIONS: CosmosCollectionSpec[] = [
  { id: "FALL/WINTER 2027", label: "FALL/WINTER 2027", count: 4, bg: "#1A1918", fg: "#FFFFFF", type: "chelsea", isDark: true },
  { id: "Sneakers", label: "SNEAKERS", count: 1, bg: "#EFECE6", fg: "#111111", type: "sneaker", isDark: false },
  { id: "Boots", label: "BOOTS", count: 4, bg: "#E8E2D9", fg: "#111111", type: "boots", isDark: false },
  { id: "PREMIUM (CUIR)", label: "PREMIUM (CUIR)", count: 3, bg: "#2C241E", fg: "#FFFFFF", type: "derby", isDark: true },
  { id: "Pour Elle", label: "POUR ELLE", count: 2, bg: "#F4EAE3", fg: "#111111", type: "sandal", isDark: false },
  { id: "Sandales", label: "SANDALES", count: 3, bg: "#F1EFEA", fg: "#111111", type: "sandal", isDark: false },
  { id: "Wolf Collection", label: "WOLF COLLECTION", count: 1, bg: "#242A27", fg: "#FFFFFF", type: "mocassin", isDark: true },
  { id: "Cosmos Kids", label: "COSMOS KIDS", count: 0, bg: "#F3F1ED", fg: "#111111", type: "sneaker", isDark: false },
  { id: "Classique", label: "CLASSIQUE", count: 2, bg: "#ECEAE4", fg: "#111111", type: "mocassin", isDark: false },
  { id: "Mocassins", label: "MOCASSINS", count: 4, bg: "#E5DFD6", fg: "#111111", type: "mocassin", isDark: false },
];

export const COSMOS_WILAYAS: CosmosWilayaRate[] = [
  { name: "01 - Adrar", domicile: 1100, stopdesk: 700 },
  { name: "04 - Oum El Bouaghi", domicile: 650, stopdesk: 400 },
  { name: "05 - Batna", domicile: 650, stopdesk: 400 },
  { name: "06 - Béjaïa", domicile: 650, stopdesk: 400 },
  { name: "09 - Blida", domicile: 500, stopdesk: 350 },
  { name: "15 - Tizi Ouzou", domicile: 600, stopdesk: 400 },
  { name: "16 - Alger", domicile: 400, stopdesk: 300 },
  { name: "19 - Sétif", domicile: 600, stopdesk: 400 },
  { name: "23 - Annaba", domicile: 650, stopdesk: 400 },
  { name: "25 - Constantine", domicile: 600, stopdesk: 400 },
  { name: "31 - Oran", domicile: 650, stopdesk: 450 },
  { name: "35 - Boumerdès", domicile: 500, stopdesk: 350 },
  { name: "42 - Tipaza", domicile: 500, stopdesk: 350 },
];

export const COSMOS_SVG_TOKENS = {
  darkStop: "#090909",
  shadowBase: "#000000",
  strokeDark: "#111111",
  highlightWhite: "#FFFFFF",
  laceLight: "#EFECE6",
  gussetFill: "#181818",
  gussetLine: "#3F3F46",
  weltGold: "#B88655",
  buckleGold: "#C69C6D",
  colDarkPrimary: "#B88655",
  colDarkSole: "#333333",
  colDarkAccent: "#D4A574",
  colLightPrimary: "#171717",
  colLightSole: "#DCD9D2",
  colLightAccent: "#404040",
};

export const COSMOS_SVG_PATHS = {
  sneakerOutsole: "M52,150 C90,154 205,154 268,144 C278,150 274,164 260,168 C200,174 96,174 52,166 Z",
  sneakerBody: "M56,150 C52,126 62,92 84,78 C100,96 128,100 152,86 L186,74 C210,96 238,118 264,126 C272,130 272,140 268,144 C205,154 90,154 56,150 Z",
  sneakerOverlay: "M108,142 C136,120 176,118 214,132 L198,148 Z",
  sneakerCollar: "M84,78 C102,94 126,98 150,86",
  sneakerLaces: [
    [156, 86, 174, 92],
    [168, 96, 188, 102],
    [180, 106, 200, 112],
  ] as const,
  chelseaHeel: "M54,154 L108,154 L108,170 L56,170 Z",
  chelseaSole: "M54,150 L268,150 C274,156 270,166 254,168 L108,168 L108,156 L54,156 Z",
  chelseaBody: "M62,150 L62,56 C86,52 118,52 140,56 L142,102 C180,118 228,124 264,132 C272,136 272,146 268,150 Z",
  chelseaGusset: "M90,68 L120,68 L122,124 C108,128 96,126 88,122 Z",
  derbySole: "M52,152 L268,150 C274,158 270,168 252,170 L54,170 Z",
  derbyLugs: [72, 92, 146, 168, 190, 212, 234] as const,
  derbyUpper: "M58,152 L60,64 C84,58 122,60 144,68 L158,98 C190,114 232,120 264,132 C272,136 272,146 268,150 Z",
  derbyWelt: "M58,150 L264,148",
  derbyLaces: [
    [140, 74, 158, 78],
    [146, 86, 166, 92],
    [154, 100, 174, 106],
    [164, 112, 184, 118],
  ] as const,
  derbyToe: "M214,122 C210,132 210,142 214,150",
  mocassinSole: "M52,154 L268,154 C272,162 266,168 250,170 L56,170 Z",
  mocassinBody: "M56,154 C54,130 62,110 74,102 C102,118 134,116 154,98 C186,112 228,122 262,132 C272,136 272,146 268,154 Z",
  mocassinSaddle: "M138,108 L170,116 L162,134 L132,126 Z",
  mocassinApron: "M174,120 C206,126 232,132 246,142",
  sandalFootbed: "M54,148 C96,154 206,154 266,144 C272,152 268,164 252,166 C198,172 96,172 56,162 Z",
  sandalFrontStrap: "M176,112 C202,114 224,122 238,144 L208,148 C196,130 182,124 168,124 Z",
  sandalInstepStrap: "M112,96 C140,100 166,114 182,148 L150,150 C138,124 122,114 102,112 Z",
};

export function formatCosmosDA(value: number): string {
  const abs = Math.abs(value); const whole = Math.floor(abs); const frac = Math.round((abs - whole) * 100).toString().padStart(2, "0"); return `DA ${value < 0 ? "-" : ""}${formatAmount(whole, "en-US")}.${frac}`;
}

export function formatCosmosDiscount(amount: number): string {
  return `DA ${formatAmount(amount, "en-US")}.00 OFF`;
}

export function buildCosmosSafeId(type: CosmosShoeType, hex: string): string {
  return `${type}-${hex.replace("#", "")}`;
}

export function cosmosLeatherGradId(safeId: string): string {
  return `cosmos-leather-${safeId}`;
}

export function cosmosShadowGradId(safeId: string): string {
  return `cosmos-shadow-${safeId}`;
}

export function cosmosUrlRef(id: string): string {
  return `url(#${id})`;
}

export function cosmosCollectionStyle(col: CosmosCollectionSpec): CSSProperties {
  return {
    backgroundColor: col.bg,
    color: col.fg,
  };
}

export function cosmosSwatchStyle(hex: string): CSSProperties {
  return {
    backgroundColor: hex,
  };
}

export function generateCosmosOrderId(): string {
  return `CS-2027-${Math.floor(1000 + Math.random() * 9000)}`;
}

export function loadCosmosCart(): CosmosCartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(COSMOS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as CosmosCartItem[]) : [];
  } catch {
    return [];
  }
}

export function saveCosmosCart(items: CosmosCartItem[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(COSMOS_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore quota or privacy mode errors
  }
}
