import { formatAmount } from "@/theme/utils/money";
export type ClkCategoryKey =
  | "all"
  | "pc-gamer"
  | "monitors"
  | "cpus"
  | "cases"
  | "promotions";

export type ClkSortBy = "popular" | "price-asc" | "price-desc";
export type ClkDeliveryType = "domicile" | "stopdesk";
export type ClkSilhouette =
  | "pc-rgb"
  | "pc-glass"
  | "pc-alien"
  | "monitor-gaming"
  | "monitor-rog"
  | "monitor-oled"
  | "cpu-box"
  | "case-white";

export type ClkServiceIconKey =
  | "phone"
  | "building"
  | "wrench"
  | "headphones"
  | "shield";

export interface ClkSpecRow {
  key: string;
  value: string;
}

export interface ClkProduct {
  id: string;
  title: string;
  category: Exclude<ClkCategoryKey, "all" | "promotions">;
  brand: string;
  priceDA: number;
  originalPriceDA: number | null;
  discount: string | null;
  isHot: boolean;
  isNew: boolean;
  rating: number;
  reviews: number;
  silhouette: ClkSilhouette;
  accentHex: string;
  caseColorHex: string;
  specs: ClkSpecRow[];
}

export interface ClkBuilderPart {
  id: string;
  name: string;
  price: number;
}

export interface ClkCartItem {
  id: string;
  title: string;
  brand: string;
  priceDA: number;
  silhouette: ClkSilhouette;
  accentHex: string;
  caseColorHex: string;
  qty: number;
}

export interface ClkOrderConfirmation {
  ref: string;
  name: string;
  phone: string;
  wilaya: string;
  deliveryType: ClkDeliveryType;
  total: string;
}

export const CLK_CART_KEY = "click_dz_cart_v1";
export const CLK_DOMICILE_FEE_DA = 600;
export const CLK_STOPDESK_FEE_DA = 400;
export const CLK_DEFAULT_WILAYA_INDEX = 24;

export const CLK_SVG_SHADOW_HEX = "#0B1220";
export const CLK_SVG_WHITE_HEX = "#FFFFFF";
export const CLK_SVG_SLATE_200 = "#E2E8F0";
export const CLK_SVG_SLATE_300 = "#CBD5E1";
export const CLK_SVG_SLATE_400 = "#94A3B8";
export const CLK_SVG_SLATE_600 = "#475569";
export const CLK_SVG_SLATE_700 = "#334155";
export const CLK_SVG_SLATE_800 = "#1E293B";
export const CLK_SVG_SLATE_900 = "#0F172A";
export const CLK_SVG_SLATE_950 = "#020617";
export const CLK_SVG_BLUE_ACCENT = "#1D4ED8";
export const CLK_SVG_BLUE_SOFT = "#3B82F6";
export const CLK_SVG_RED_ACCENT = "#DC2626";
export const CLK_SVG_NAVY_CASE = "#0B1220";

export const CLK_CATEGORIES: ClkCategoryKey[] = [
  "all",
  "pc-gamer",
  "monitors",
  "cpus",
  "cases",
  "promotions",
];

export const CLK_ALGERIA_WILAYAS: string[] = [
  "01 - Adrar",
  "02 - Chlef",
  "03 - Laghouat",
  "04 - Oum El Bouaghi",
  "05 - Batna",
  "06 - Béjaïa",
  "07 - Biskra",
  "08 - Béchar",
  "09 - Blida",
  "10 - Bouira",
  "11 - Tamanrasset",
  "12 - Tébessa",
  "13 - Tlemcen",
  "14 - Tiaret",
  "15 - Tizi Ouzou",
  "16 - Alger",
  "17 - Djelfa",
  "18 - Jijel",
  "19 - Sétif",
  "20 - Saïda",
  "21 - Skikda",
  "22 - Sidi Bel Abbès",
  "23 - Annaba",
  "24 - Guelma",
  "25 - Constantine",
  "26 - Médéa",
  "27 - Mostaganem",
  "28 - M'Sila",
  "29 - Mascara",
  "30 - Ouargla",
  "31 - Oran",
  "32 - El Bayadh",
  "33 - Illizi",
  "34 - Bordj Bou Arréridj",
  "35 - Boumerdès",
  "36 - El Tarf",
  "37 - Tindouf",
  "38 - Tissemsilt",
  "39 - El Oued",
  "40 - Khenchela",
  "41 - Souk Ahras",
  "42 - Tipaza",
  "43 - Mila",
  "44 - Aïn Defla",
  "45 - Naâma",
  "46 - Aïn Témouchent",
  "47 - Ghardaïa",
  "48 - Relizane",
  "49 - Timimoun",
  "50 - Bordj Badji Mokhtar",
  "51 - Ouled Djellal",
  "52 - Béni Abbès",
  "53 - In Salah",
  "54 - In Guezzam",
  "55 - Touggourt",
  "56 - Djanet",
  "57 - El M'Ghair",
  "58 - El Meniaa",
  "59 - Aflou",
  "60 - Barika",
  "61 - El Kantara",
  "62 - Bir El Ater",
  "63 - El Aricha",
  "64 - Ksar Chellala",
  "65 - Aïn Oussera",
  "66 - Messaad",
  "67 - Ksar El Boukhari",
  "68 - Bou Saâda",
  "69 - El Abiodh Sidi Cheikh",
];

export const CLK_PRODUCTS: ClkProduct[] = [
  {
    id: "pc-r5-5655g",
    title: "PC GAMER PROMO R5 5655G STANDARD",
    category: "pc-gamer",
    brand: "CLICK PC",
    priceDA: 65900,
    originalPriceDA: null,
    discount: null,
    isHot: true,
    isNew: false,
    rating: 4.9,
    reviews: 142,
    silhouette: "pc-rgb",
    accentHex: "#1D4ED8",
    caseColorHex: "#0F172A",
    specs: [
      { key: "CPU", value: "AMD Ryzen 5 5655G (6 Cœurs / 12 Threads)" },
      { key: "GPU", value: "Radeon Vega 7 Graphics intégré" },
      { key: "RAM", value: "16GB DDR4 3200MHz" },
      { key: "Stockage", value: "256GB SSD NVMe" },
      { key: "Alimentation", value: "500W 80+ Certifiée" },
      { key: "Garantie", value: "12 Mois Pièces & Main d'œuvre" },
    ],
  },
  {
    id: "pc-i5-12400f-3050",
    title: "PC GAMER I5 12400F / 8GB / 512GB SSD / RTX 3050 VENTUS",
    category: "pc-gamer",
    brand: "CLICK PC",
    priceDA: 159900,
    originalPriceDA: null,
    discount: null,
    isHot: true,
    isNew: false,
    rating: 4.8,
    reviews: 98,
    silhouette: "pc-rgb",
    accentHex: "#3B82F6",
    caseColorHex: "#111827",
    specs: [
      { key: "CPU", value: "Intel Core i5-12400F (4.4GHz Turbo)" },
      { key: "GPU", value: "MSI GeForce RTX 3050 Ventus 2X 6GB" },
      { key: "RAM", value: "8GB DDR4 3200MHz (extensible)" },
      { key: "Stockage", value: "512GB SSD NVMe M.2" },
      { key: "Alimentation", value: "550W 80+ Bronze" },
      { key: "Garantie", value: "12 Mois Click Informatique" },
    ],
  },
  {
    id: "pc-i5-13400f-5060ti",
    title: "PC GAMER I5 13400F / 8GB / 512GB SSD / RTX 5060TI",
    category: "pc-gamer",
    brand: "CLICK PC",
    priceDA: 259900,
    originalPriceDA: null,
    discount: null,
    isHot: true,
    isNew: true,
    rating: 5.0,
    reviews: 64,
    silhouette: "pc-glass",
    accentHex: "#DC2626",
    caseColorHex: "#0B1220",
    specs: [
      { key: "CPU", value: "Intel Core i5-13400F (10 Cœurs / 16 Threads)" },
      { key: "GPU", value: "GeForce RTX 5060 Ti 8GB GDDR7" },
      { key: "RAM", value: "8GB DDR5 High Speed" },
      { key: "Stockage", value: "512GB SSD NVMe Gen4" },
      { key: "Refroidissement", value: "Ventirad Tower RGB" },
      { key: "Alimentation", value: "650W 80+ Bronze" },
    ],
  },
  {
    id: "pc-alienware-r12",
    title: "PC GAMER ALIENWARE AURORA R12 I5 11400F / GTX 1660S",
    category: "pc-gamer",
    brand: "Alienware",
    priceDA: 134900,
    originalPriceDA: null,
    discount: null,
    isHot: false,
    isNew: false,
    rating: 4.7,
    reviews: 51,
    silhouette: "pc-alien",
    accentHex: "#06B6D4",
    caseColorHex: "#E2E8F0",
    specs: [
      { key: "CPU", value: "Intel Core i5-11400F (6 Cœurs / 12 Threads)" },
      { key: "GPU", value: "NVIDIA GeForce GTX 1660 Super 6GB" },
      { key: "RAM", value: "16GB DDR4 3200MHz" },
      { key: "Stockage", value: "512GB SSD NVMe" },
      { key: "Châssis", value: "Alienware Aurora R12 Lunar Light" },
      { key: "Garantie", value: "12 Mois Click Informatique" },
    ],
  },
  {
    id: "pc-r5-5600gt",
    title: "PC GAMER R5 5600GT / 16GB LPX / 240GB SSD",
    category: "pc-gamer",
    brand: "CLICK PC",
    priceDA: 92900,
    originalPriceDA: 94900,
    discount: "-2%",
    isHot: false,
    isNew: false,
    rating: 4.8,
    reviews: 77,
    silhouette: "pc-rgb",
    accentHex: "#2563EB",
    caseColorHex: "#0F172A",
    specs: [
      { key: "CPU", value: "AMD Ryzen 5 5600GT (4.6GHz Max Boost)" },
      { key: "GPU", value: "AMD Radeon Graphics intégré" },
      { key: "RAM", value: "16GB Corsair Vengeance LPX DDR4" },
      { key: "Stockage", value: "240GB SSD Rapide" },
      { key: "Boîtier", value: "Mid-Tower Verre Trempé ARGB" },
      { key: "Alimentation", value: "500W 80+" },
    ],
  },
  {
    id: "pc-r5-5600-5060",
    title: "PC GAMER R5 5600 / RTX 5060 / 512GB SSD",
    category: "pc-gamer",
    brand: "CLICK PC",
    priceDA: 219900,
    originalPriceDA: null,
    discount: null,
    isHot: true,
    isNew: true,
    rating: 4.9,
    reviews: 89,
    silhouette: "pc-glass",
    accentHex: "#1D4ED8",
    caseColorHex: "#0B1220",
    specs: [
      { key: "CPU", value: "AMD Ryzen 5 5600 (6 Cœurs / 35MB Cache)" },
      { key: "GPU", value: "NVIDIA GeForce RTX 5060 8GB" },
      { key: "RAM", value: "16GB DDR4 3200MHz Dual Channel" },
      { key: "Stockage", value: "512GB SSD NVMe M.2" },
      { key: "Alimentation", value: "650W 80+ Bronze" },
      { key: "Garantie", value: "12 Mois Pièces & Montage Pro" },
    ],
  },
  {
    id: "asus-tuf-vg27aqm5a",
    title: 'ASUS TUF VG27AQM5A 27" 300HZ FHD IPS 0.3MS',
    category: "monitors",
    brand: "ASUS TUF",
    priceDA: 72900,
    originalPriceDA: null,
    discount: null,
    isHot: false,
    isNew: true,
    rating: 4.9,
    reviews: 39,
    silhouette: "monitor-gaming",
    accentHex: "#F59E0B",
    caseColorHex: "#111827",
    specs: [
      { key: "Diagonale", value: "27 Pouces Fast IPS" },
      { key: "Fréquence", value: "300 Hz Native" },
      { key: "Temps", value: "0.3ms (GTG)" },
      { key: "Synchro", value: "G-Sync Compatible & FreeSync Premium" },
      { key: "Connectique", value: "DisplayPort 1.4 / 2x HDMI 2.1" },
    ],
  },
  {
    id: "asus-rog-xg279cns",
    title: 'ASUS ROG STRIX XG279CNS 27" 380HZ FHD IPS',
    category: "monitors",
    brand: "ASUS ROG",
    priceDA: 99900,
    originalPriceDA: 119900,
    discount: "-17%",
    isHot: true,
    isNew: false,
    rating: 5.0,
    reviews: 54,
    silhouette: "monitor-rog",
    accentHex: "#DC2626",
    caseColorHex: "#0B1220",
    specs: [
      { key: "Diagonale", value: "27 Pouces Fast IPS Esports" },
      { key: "Fréquence", value: "380 Hz (OC)" },
      { key: "Résolution", value: "1920 x 1080 Full HD" },
      { key: "HDR", value: "DisplayHDR 400 / ELMB Sync" },
      { key: "Pied", value: "Ergonomique Hauteur / Pivot" },
    ],
  },
  {
    id: "gigabyte-fo32u2",
    title: 'GIGABYTE FO32U2 32" 240HZ 4K OLED 0.03MS',
    category: "monitors",
    brand: "GIGABYTE",
    priceDA: 259900,
    originalPriceDA: 269900,
    discount: "-4%",
    isHot: false,
    isNew: true,
    rating: 5.0,
    reviews: 27,
    silhouette: "monitor-oled",
    accentHex: "#1D4ED8",
    caseColorHex: "#090D16",
    specs: [
      { key: "Dalle", value: '32" QD-OLED 4K UHD (3840x2160)' },
      { key: "Fréquence", value: "240 Hz Ultra-Fluide" },
      { key: "Temps", value: "0.03ms GTG" },
      { key: "Couleurs", value: "99% DCI-P3 / True Black 400" },
      { key: "Connectique", value: "HDMI 2.1 / DP 1.4 / USB-C KVM" },
    ],
  },
  {
    id: "ryzen-5-7500x3d",
    title: "RYZEN 5 7500X3D 6-COEURS 4.5GHZ 102MO CACHE",
    category: "cpus",
    brand: "AMD",
    priceDA: 58900,
    originalPriceDA: 63500,
    discount: "-7%",
    isHot: true,
    isNew: true,
    rating: 4.9,
    reviews: 63,
    silhouette: "cpu-box",
    accentHex: "#EA580C",
    caseColorHex: "#1E293B",
    specs: [
      { key: "Socket", value: "AM5 (Architecture Zen 4 3D V-Cache)" },
      { key: "Cœurs", value: "6 Cœurs / 12 Threads" },
      { key: "Fréquence", value: "4.5 GHz Boost" },
      { key: "Cache", value: "102 Mo Total (3D V-Cache)" },
      { key: "TDP", value: "65W Haute Efficacité" },
    ],
  },
  {
    id: "msi-forge-320r-white",
    title: "MSI MAG FORGE 320R AIRFLOW WHITE",
    category: "cases",
    brand: "MSI",
    priceDA: 16500,
    originalPriceDA: 17500,
    discount: "-6%",
    isHot: false,
    isNew: false,
    rating: 4.8,
    reviews: 112,
    silhouette: "case-white",
    accentHex: "#1D4ED8",
    caseColorHex: "#F1F5F9",
    specs: [
      { key: "Format", value: "Mid-Tower ATX / mATX / Mini-ITX" },
      { key: "Ventilateurs", value: "4x Ventilateurs ARGB Pré-installés" },
      { key: "Panneau", value: "Verre Trempé Latéral & Façade Mesh" },
      { key: "Couleur", value: "Blanc Arctique Airflow" },
      { key: "Radiateur", value: "Compatible AIO jusqu'à 360mm" },
    ],
  },
  {
    id: "aoc-27g42e",
    title: 'AOC 27G42E 27" 180HZ FAST IPS 0.5MS',
    category: "monitors",
    brand: "AOC",
    priceDA: 31400,
    originalPriceDA: 32900,
    discount: "-5%",
    isHot: false,
    isNew: false,
    rating: 4.7,
    reviews: 84,
    silhouette: "monitor-gaming",
    accentHex: "#DC2626",
    caseColorHex: "#111827",
    specs: [
      { key: "Diagonale", value: "27 Pouces Fast IPS" },
      { key: "Fréquence", value: "180 Hz" },
      { key: "Temps", value: "0.5ms MPRT" },
      { key: "HDR", value: "HDR10 / Low Input Lag" },
      { key: "Connectique", value: "HDMI 2.0 / DisplayPort 1.4" },
    ],
  },
];

export const CLK_PC_BUILDER_PARTS: Record<
  "cpu" | "gpu" | "ram" | "ssd" | "pcCase",
  ClkBuilderPart[]
> = {
  cpu: [
    { id: "c1", name: "AMD Ryzen 5 5600 (AM4)", price: 24900 },
    { id: "c2", name: "Intel Core i5-12400F (LGA1700)", price: 28500 },
    { id: "c3", name: "AMD Ryzen 5 7500X3D (AM5)", price: 58900 },
    { id: "c4", name: "Intel Core i5-13400F (LGA1700)", price: 42900 },
  ],
  gpu: [
    { id: "g1", name: "GTX 1660 Super 6GB", price: 39900 },
    { id: "g2", name: "MSI RTX 3050 Ventus 2X", price: 48900 },
    { id: "g3", name: "GeForce RTX 5060 8GB", price: 89900 },
    { id: "g4", name: "GeForce RTX 5060 Ti 8GB", price: 118900 },
  ],
  ram: [
    { id: "r1", name: "8GB DDR4 3200MHz", price: 6500 },
    { id: "r2", name: "16GB (2x8) Corsair LPX DDR4", price: 12900 },
    { id: "r3", name: "32GB (2x16) DDR5 5600MHz", price: 26900 },
  ],
  ssd: [
    { id: "s1", name: "256GB SSD NVMe M.2", price: 5900 },
    { id: "s2", name: "512GB SSD NVMe Gen4", price: 9900 },
    { id: "s3", name: "1TB SSD NVMe Gen4 Pro", price: 16900 },
  ],
  pcCase: [
    { id: "k1", name: "Click Airflow ARGB Black", price: 9500 },
    { id: "k2", name: "MSI MAG Forge 320R White", price: 16500 },
    { id: "k3", name: "Panoramic Glass Tower Pro", price: 21500 },
  ],
};

export const CLK_SERVICE_NUMBERS: Array<{
  id: string;
  phone: string;
  iconKey: ClkServiceIconKey;
}> = [
  { id: "preorder", phone: "0699.699.694", iconKey: "phone" },
  { id: "wholesale", phone: "0660.699.632", iconKey: "building" },
  { id: "enterprise", phone: "0660.699.633", iconKey: "building" },
  { id: "maintenance", phone: "0660.699.634", iconKey: "wrench" },
  { id: "sav", phone: "0660.699.635", iconKey: "headphones" },
  { id: "claims", phone: "0660.699.636", iconKey: "shield" },
];

export const CLK_STARS = [1, 2, 3, 4, 5];

export function clkFormatDA(value: number): string {
  return `${formatAmount(Math.round(value), "fr-FR").replace(/\u202f|\u00a0/g, " ")} DA`;
}

export function clkJoinToast(prefix: string, title: string): string {
  return `${prefix} ${title}`;
}

export function clkOptionLabel(name: string, price: number): string {
  return `${name} — ${clkFormatDA(price)}`;
}

export function clkCustomBuildTitle(prefix: string, cpuName: string, gpuName: string): string {
  const cpuShort = cpuName.split(" ")[1] ?? cpuName;
  return `${prefix} (${cpuShort} / ${gpuName})`;
}

export function clkBrandMeta(brand: string, categoryLabel: string): string {
  return `${brand} • ${categoryLabel}`;
}

export function clkCategoryBtnClass(active: boolean, isPromo: boolean): string {
  if (active) return isPromo ? "clk-cat-promo-active" : "clk-cat-active";
  return isPromo ? "clk-cat-promo-idle" : "clk-cat-idle";
}

export function clkPromoBtnClass(active: boolean): string {
  return active ? "clk-promo-active" : "clk-promo-idle";
}

export function clkDeliveryBtnClass(active: boolean): string {
  return active ? "clk-delivery-active" : "clk-delivery-idle";
}

export function clkAlignClass(isRTL: boolean): string {
  return isRTL ? "text-right" : "text-left";
}

export function clkDrawerSideClass(isRTL: boolean): string {
  return isRTL ? "justify-start" : "justify-end";
}

export function clkPosEndClass(isRTL: boolean): string {
  return isRTL ? "left-3" : "right-3";
}

export function clkPosStartClass(isRTL: boolean): string {
  return isRTL ? "right-3" : "left-3";
}

export function clkPosSearchIconClass(isRTL: boolean): string {
  return isRTL ? "right-3.5" : "left-3.5";
}

export function clkInputPadDesktopClass(isRTL: boolean): string {
  return isRTL ? "pr-10 pl-4" : "pl-10 pr-4";
}

export function clkInputPadMobileClass(isRTL: boolean): string {
  return isRTL ? "pr-9 pl-3" : "pl-9 pr-3";
}

export function clkBannerPadClass(isRTL: boolean): string {
  return isRTL ? "pl-8" : "pr-8";
}

export function clkGenerateOrderRef(): string {
  return `CLK-${Math.floor(100000 + Math.random() * 900000)}`;
}

export function clkLoadCart(): ClkCartItem[] {
  try {
    const saved = localStorage.getItem(CLK_CART_KEY);
    return saved ? (JSON.parse(saved) as ClkCartItem[]) : [];
  } catch {
    return [];
  }
}

export function clkSaveCart(items: ClkCartItem[]): void {
  try {
    localStorage.setItem(CLK_CART_KEY, JSON.stringify(items));
  } catch {
    // ignore storage errors
  }
}
