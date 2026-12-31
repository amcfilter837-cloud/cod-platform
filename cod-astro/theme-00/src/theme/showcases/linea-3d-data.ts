import { formatAmount } from "@/theme/utils/money";
import * as THREE from "three";

export type LineaMaterialId = "white-oak" | "walnut" | "smoked-ash" | "travertine";
export type LineaUpholsteryId = "raw-linen" | "boucle-ivory" | "warm-taupe" | "cognac-leather" | "sage-velvet";
export type LineaDimGroup = "seating" | "tables" | "storage" | "lighting";
export type LineaSizeId = "compact" | "standard" | "grand";
export type LineaCategoryId = "All" | "Seating" | "Tables" | "Lighting" | "Storage";
export type LineaViewModeId = "360" | "front" | "side" | "detail" | "interior";
export type LineaProductId =
  | "sora-lounge"
  | "talo-dining"
  | "kova-sofa"
  | "vero-sideboard"
  | "lumen-lamp"
  | "nori-coffee";

export interface LineaMaterialSpec {
  id: LineaMaterialId;
  hex: string;
  grain: string;
  priceDelta: number;
  roughness: number;
  metalness: number;
}

export interface LineaUpholsterySpec {
  id: LineaUpholsteryId;
  hex: string;
  priceDelta: number;
  roughness: number;
}

export interface LineaDimSpec {
  id: LineaSizeId;
  scale: number;
  dims: string;
  priceDelta: number;
}

export interface LineaProductSpec {
  id: LineaProductId;
  category: Exclude<LineaCategoryId, "All">;
  dimGroup: LineaDimGroup;
  basePriceUsd: number;
  featured: number;
  hasUpholstery: boolean;
}

export const LINEA_MATERIALS: readonly LineaMaterialSpec[] = [
  { id: "white-oak", hex: "#D6BE9C", grain: "#A98A63", priceDelta: 0, roughness: 0.62, metalness: 0.04 },
  { id: "walnut", hex: "#6B4A35", grain: "#422B1D", priceDelta: 240, roughness: 0.56, metalness: 0.05 },
  { id: "smoked-ash", hex: "#3D3731", grain: "#231F1B", priceDelta: 180, roughness: 0.66, metalness: 0.06 },
  { id: "travertine", hex: "#E3DACB", grain: "#C5B8A3", priceDelta: 360, roughness: 0.78, metalness: 0.02 },
];

export const LINEA_UPHOLSTERIES: readonly LineaUpholsterySpec[] = [
  { id: "raw-linen", hex: "#DED6C8", priceDelta: 0, roughness: 0.94 },
  { id: "boucle-ivory", hex: "#F3EFE6", priceDelta: 120, roughness: 0.98 },
  { id: "warm-taupe", hex: "#B4A797", priceDelta: 90, roughness: 0.92 },
  { id: "cognac-leather", hex: "#9A5A32", priceDelta: 340, roughness: 0.48 },
  { id: "sage-velvet", hex: "#7A8472", priceDelta: 160, roughness: 0.86 },
];

export const LINEA_DIMENSIONS_MAP: Record<LineaDimGroup, readonly LineaDimSpec[]> = {
  seating: [
    { id: "compact", scale: 0.92, dims: "76 × 78 × 72 cm", priceDelta: -120 },
    { id: "standard", scale: 1.0, dims: "84 × 86 × 76 cm", priceDelta: 0 },
    { id: "grand", scale: 1.1, dims: "94 × 94 × 80 cm", priceDelta: 260 },
  ],
  tables: [
    { id: "compact", scale: 0.88, dims: "180 × 90 × 74 cm", priceDelta: -240 },
    { id: "standard", scale: 1.0, dims: "220 × 100 × 74 cm", priceDelta: 0 },
    { id: "grand", scale: 1.14, dims: "260 × 105 × 74 cm", priceDelta: 480 },
  ],
  storage: [
    { id: "compact", scale: 0.88, dims: "150 × 44 × 76 cm", priceDelta: -200 },
    { id: "standard", scale: 1.0, dims: "190 × 46 × 78 cm", priceDelta: 0 },
    { id: "grand", scale: 1.14, dims: "230 × 48 × 78 cm", priceDelta: 420 },
  ],
  lighting: [
    { id: "compact", scale: 0.9, dims: "Ø 38 × 148 cm", priceDelta: -90 },
    { id: "standard", scale: 1.0, dims: "Ø 42 × 166 cm", priceDelta: 0 },
    { id: "grand", scale: 1.1, dims: "Ø 48 × 184 cm", priceDelta: 150 },
  ],
};

export const LINEA_CATALOG: readonly LineaProductSpec[] = [
  { id: "sora-lounge", category: "Seating", dimGroup: "seating", basePriceUsd: 1480, featured: 1, hasUpholstery: true },
  { id: "talo-dining", category: "Tables", dimGroup: "tables", basePriceUsd: 2890, featured: 2, hasUpholstery: false },
  { id: "kova-sofa", category: "Seating", dimGroup: "seating", basePriceUsd: 3650, featured: 3, hasUpholstery: true },
  { id: "vero-sideboard", category: "Storage", dimGroup: "storage", basePriceUsd: 2420, featured: 4, hasUpholstery: false },
  { id: "lumen-lamp", category: "Lighting", dimGroup: "lighting", basePriceUsd: 890, featured: 5, hasUpholstery: true },
  { id: "nori-coffee", category: "Tables", dimGroup: "tables", basePriceUsd: 1180, featured: 6, hasUpholstery: false },
];

export const LINEA_CATEGORIES: readonly LineaCategoryId[] = [
  "All",
  "Seating",
  "Tables",
  "Lighting",
  "Storage",
];

export const LINEA_VIEW_MODES: readonly LineaViewModeId[] = [
  "360",
  "front",
  "side",
  "detail",
  "interior",
];

export const LINEA_CAMERA_PRESETS: Record<
  LineaViewModeId,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  "360": { pos: [2.6, 1.55, 3.2], target: [0, 0.55, 0] },
  front: { pos: [0, 1.15, 3.85], target: [0, 0.55, 0] },
  side: { pos: [3.85, 1.15, 0.1], target: [0, 0.55, 0] },
  detail: { pos: [1.05, 0.85, 1.25], target: [0.15, 0.52, 0.1] },
  interior: { pos: [3.1, 1.85, 4.4], target: [0, 0.65, -0.2] },
};

export const LINEA_SCENE_COLORS = {
  bgStudio: "#EDE8DF",
  bgInterior: "#E8E1D6",
  ambient: "#FFFDF9",
  keyLight: "#FFF6E8",
  coolFill: "#EAF0F6",
  lightformerMain: "#FFFDF9",
  lightformerFill: "#F5EFE4",
  shadow: "#4A3F32",
  lampEmissive: "#FFF1D6",
} as const;

export const LINEA_ROOM_MATERIALS = {
  floor: { color: "#D8C9B4", roughness: 0.78, metalness: 0.02 },
  rug: { color: "#EDE8DF", roughness: 0.96, metalness: 0 },
  backWall: { color: "#EFEAE1", roughness: 0.95 },
  leftWall: { color: "#E9E2D7", roughness: 0.95 },
  baseboard: { color: "#BFA78A", roughness: 0.7 },
  plinth: { color: "#E1D8C9", roughness: 0.82 },
  vessel: { color: "#C8BEB0", roughness: 0.88 },
} as const;

export const LINEA_BRASS_MATERIAL = {
  color: "#A98A5C",
  metalness: 0.85,
  roughness: 0.28,
} as const;

export const LINEA_DZD_PER_USD = 135;

export function createLineaWoodMaterial(material: LineaMaterialSpec, woodTex: THREE.CanvasTexture) {
  return {
    map: woodTex,
    roughness: material.roughness,
    metalness: material.metalness,
  };
}

export function createLineaFabricMaterial(
  upholstery: LineaUpholsterySpec,
  fabricBump: THREE.CanvasTexture,
) {
  return {
    color: upholstery.hex,
    bumpMap: fabricBump,
    bumpScale: 0.015,
    roughness: upholstery.roughness,
    metalness: 0.02,
  };
}

export function formatLineaPrice(amountUsd: number, currency: "USD" | "DZD", dzdSymbol = "DZD"): string {
  if (currency === "DZD") {
    const dzd = Math.round(amountUsd * LINEA_DZD_PER_USD);
    return formatAmount(dzd, "en-US") + " " + (dzdSymbol || "DZD");
  }
  return "$" + formatAmount(amountUsd, "en-US");
}

export function createWoodTexture(baseHex: string, grainHex: string) {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, size, size);

    ctx.strokeStyle = grainHex;
    for (let i = 0; i < 65; i += 1) {
      ctx.globalAlpha = 0.08 + (i % 5) * 0.03;
      ctx.lineWidth = 1 + (i % 3);
      ctx.beginPath();
      const yBase = (i / 65) * size;
      ctx.moveTo(0, yBase);
      for (let x = 0; x <= size; x += 24) {
        const wave = Math.sin(x * 0.02 + i * 0.7) * 5 + Math.cos(x * 0.05) * 2;
        ctx.lineTo(x, yBase + wave);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1.5, 1.5);
  return tex;
}

export function createFabricBumpTexture() {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    ctx.fillStyle = "#808080";
    ctx.fillRect(0, 0, size, size);

    const step = 6;
    for (let y = 0; y < size; y += step) {
      for (let x = 0; x < size; x += step) {
        const alt = (x / step + y / step) % 2 === 0;
        ctx.fillStyle = alt ? "#B5B5B5" : "#585858";
        ctx.fillRect(x, y, step - 1, step - 1);
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 8);
  return tex;
}
