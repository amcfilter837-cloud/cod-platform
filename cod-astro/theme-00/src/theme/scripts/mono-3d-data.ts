import * as THREE from "three";

export type MonoModeId = "exterior" | "360" | "interior" | "capacity" | "materials" | "onbody";
export type MonoColorwayId = "obsidian" | "olive" | "sand" | "slate";
export type MonoCapacityId = "18L" | "24L" | "30L";
export type MonoModelId = "arc-24" | "nomad-32" | "fold-18" | "apex-28";
export type MonoCategoryId = "All" | "Everyday" | "Travel" | "Minimal" | "Technical";

export interface MonoColorwaySpec {
  id: MonoColorwayId;
  hex: string;
  deep: string;
  accent: string;
  bg: string;
  metal: string;
}

export interface MonoCapacitySpec {
  id: MonoCapacityId;
  liters: number;
  scale: [number, number, number];
  priceDelta: number;
  weightDelta: number;
}

export interface MonoModelSpec {
  id: MonoModelId;
  shortName: string;
  name: string;
  category: Exclude<MonoCategoryId, "All">;
  basePriceUsd: number;
  dimensions: string;
  baseWeight: number;
  shape: { width: number; height: number; depth: number; topRadius: number };
}

export const MONO_COLORWAYS: readonly MonoColorwaySpec[] = [
  { id: "obsidian", hex: "#1C1D20", deep: "#101113", accent: "#2B2D32", bg: "#EBECEB", metal: "#3A3C40" },
  { id: "olive", hex: "#4A5240", deep: "#33392C", accent: "#5E6852", bg: "#EAECE6", metal: "#2D302A" },
  { id: "sand", hex: "#C4B7A6", deep: "#9F917F", accent: "#D6CBB9", bg: "#F0ECE6", metal: "#4E4A44" },
  { id: "slate", hex: "#4A5866", deep: "#333E4A", accent: "#607080", bg: "#E6E9EE", metal: "#2C343D" },
];

export const MONO_CAPACITIES: readonly MonoCapacitySpec[] = [
  { id: "18L", liters: 18, scale: [0.88, 0.9, 0.84], priceDelta: -30, weightDelta: -180 },
  { id: "24L", liters: 24, scale: [1.0, 1.0, 1.0], priceDelta: 0, weightDelta: 0 },
  { id: "30L", liters: 30, scale: [1.08, 1.08, 1.18], priceDelta: 45, weightDelta: 220 },
];

export const MONO_MODELS: readonly MonoModelSpec[] = [
  {
    id: "arc-24",
    shortName: "Arc",
    name: "Arc 24L",
    category: "Everyday",
    basePriceUsd: 285,
    dimensions: "48 × 31 × 17 cm",
    baseWeight: 1120,
    shape: { width: 1.0, height: 1.0, depth: 1.0, topRadius: 0.42 },
  },
  {
    id: "nomad-32",
    shortName: "Nomad",
    name: "Nomad 32L",
    category: "Travel",
    basePriceUsd: 345,
    dimensions: "53 × 34 × 22 cm",
    baseWeight: 1480,
    shape: { width: 1.1, height: 1.1, depth: 1.16, topRadius: 0.28 },
  },
  {
    id: "fold-18",
    shortName: "Fold",
    name: "Fold 18L",
    category: "Minimal",
    basePriceUsd: 240,
    dimensions: "45 × 29 × 13 cm",
    baseWeight: 890,
    shape: { width: 0.92, height: 0.95, depth: 0.8, topRadius: 0.16 },
  },
  {
    id: "apex-28",
    shortName: "Apex",
    name: "Apex 28L",
    category: "Technical",
    basePriceUsd: 390,
    dimensions: "51 × 32 × 19 cm",
    baseWeight: 1320,
    shape: { width: 1.02, height: 1.06, depth: 1.05, topRadius: 0.34 },
  },
];

export const MONO_CATEGORIES: readonly MonoCategoryId[] = [
  "All",
  "Everyday",
  "Travel",
  "Minimal",
  "Technical",
];

export const MONO_CAMERA_PRESETS: Record<
  MonoModeId,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  exterior: { pos: [1.6, 0.9, 3.8], target: [0, 0.72, 0] },
  "360": { pos: [2.8, 1.0, 3.1], target: [0, 0.72, 0] },
  interior: { pos: [0.4, 1.45, 3.4], target: [0, 0.75, 0] },
  capacity: { pos: [1.1, 1.55, 2.95], target: [0, 0.72, 0] },
  materials: { pos: [0.85, 0.95, 1.45], target: [0.18, 0.85, 0.25] },
  onbody: { pos: [2.1, 1.25, 4.6], target: [0, 0.75, 0] },
};

export const MONO_SCENE_COLORS = {
  keyLight: "#FFFFFF",
  warmFill: "#F4F4F2",
  coolFill: "#EBF0F5",
} as const;

export const MONO_PART_MATERIALS = {
  silhouette: { color: "#1E1F22", roughness: 0.92, metalness: 0.02 },
  interiorWall: { color: "#2C2D30", roughness: 0.92 },
  laptopSleeve: { color: "#3A3C40", roughness: 0.95 },
  meshPocket: { color: "#4A4D52", roughness: 0.88, wireframe: true },
  laptop: { color: "#B8BCC2", metalness: 0.85, roughness: 0.25 },
  cameraCube: { color: "#232426", roughness: 0.85 },
  waterBottle: { color: "#D6D3CD", metalness: 0.45, roughness: 0.35 },
  notebook: { color: "#8A7D6B", roughness: 0.8 },
  zipperMatte: { color: "#141517", roughness: 0.55, metalness: 0.18 },
  ribbedBack: { color: "#161719", roughness: 0.96 },
  sternumStrap: { color: "#161719", roughness: 0.85 },
} as const;

export const MONO_DZD_PER_USD = 135;

export function formatMonoPrice(amountUsd: number, currency: "USD" | "DZD", dzdSymbol = "DZD"): string {
  if (currency === "DZD") {
    const dzd = Math.round(amountUsd * MONO_DZD_PER_USD);
    return dzd.toLocaleString("en-US") + " " + (dzdSymbol || "DZD");
  }
  return "$" + amountUsd.toLocaleString("en-US") + " USD";
}

export function createMonoShellMaterial(
  colorway: MonoColorwaySpec,
  textures: { bumpMap: THREE.CanvasTexture; roughnessMap: THREE.CanvasTexture },
) {
  return {
    color: colorway.hex,
    bumpMap: textures.bumpMap,
    bumpScale: 0.022,
    roughnessMap: textures.roughnessMap,
    roughness: 0.72,
    metalness: 0.08,
  };
}

export function createMonoDeepMaterial(
  colorway: MonoColorwaySpec,
  textures: { bumpMap: THREE.CanvasTexture; roughnessMap: THREE.CanvasTexture },
) {
  return {
    color: colorway.deep,
    bumpMap: textures.bumpMap,
    bumpScale: 0.018,
    roughness: 0.78,
    metalness: 0.06,
  };
}

export function createMonoMetalMaterial(colorway: MonoColorwaySpec) {
  return {
    color: colorway.metal,
    metalness: 0.88,
    roughness: 0.24,
  };
}

export function createBallisticNylonTextures() {
  const size = 512;
  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext("2d");

  const roughCanvas = document.createElement("canvas");
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext("2d");

  if (bCtx && rCtx) {
    bCtx.fillStyle = "#707070";
    bCtx.fillRect(0, 0, size, size);
    rCtx.fillStyle = "#A8A8A8";
    rCtx.fillRect(0, 0, size, size);

    const step = 8;
    for (let y = 0; y < size; y += step) {
      for (let x = 0; x < size; x += step) {
        const alt = (x / step + y / step) % 2 === 0;
        bCtx.fillStyle = alt ? "#9E9E9E" : "#585858";
        bCtx.fillRect(x, y, step - 1, step / 2 - 0.5);
        bCtx.fillStyle = alt ? "#606060" : "#A6A6A6";
        bCtx.fillRect(x, y + step / 2, step - 1, step / 2 - 0.5);

        rCtx.fillStyle = alt ? "#8F8F8F" : "#BFBFBF";
        rCtx.fillRect(x, y, step - 1, step - 1);
      }
    }
  }

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(6, 8);

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(6, 8);

  return { bumpMap, roughnessMap };
}
