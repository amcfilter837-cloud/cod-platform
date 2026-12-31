import { formatAmount } from "@/theme/utils/money";
import * as THREE from "three";

export type ArcoModeId = "exterior" | "interior" | "capacity" | "materials" | "construction";
export type ArcoColorwayId = "caramel" | "black" | "ivory";
export type ArcoEssentialId =
  | "phone"
  | "wallet"
  | "sunglasses"
  | "keys"
  | "perfume"
  | "notebook"
  | "tablet";

export interface ArcoColorwaySpec {
  id: ArcoColorwayId;
  hex: string;
  deep: string;
  stitch: string;
  lining: string;
}

export interface ArcoEssentialSpec {
  id: ArcoEssentialId;
  weight: number;
  volume: number;
  dims: [number, number, number];
  slot: [number, number, number];
  rot: [number, number, number];
  color: string;
}

export const ARCO_COLORWAYS: readonly ArcoColorwaySpec[] = [
  { id: "caramel", hex: "#A66538", deep: "#7E4722", stitch: "#D8B38F", lining: "#E8DFD1" },
  { id: "black", hex: "#1B1B1D", deep: "#0E0E10", stitch: "#48484D", lining: "#C8C3BA" },
  { id: "ivory", hex: "#EFEAE1", deep: "#CFC8BC", stitch: "#B5A897", lining: "#DED6C8" },
];

export const ARCO_ESSENTIALS: readonly ArcoEssentialSpec[] = [
  { id: "phone", weight: 195, volume: 12, dims: [0.36, 0.72, 0.05], slot: [-0.42, 0.38, -0.18], rot: [0.12, 0.15, 0.08], color: "#1C1C1E" },
  { id: "wallet", weight: 140, volume: 16, dims: [0.58, 0.38, 0.12], slot: [0.22, 0.24, -0.14], rot: [0.05, -0.1, -0.04], color: "#5C3A21" },
  { id: "sunglasses", weight: 85, volume: 14, dims: [0.64, 0.24, 0.22], slot: [0, 0.22, 0.2], rot: [0.1, 0.06, 0], color: "#2A2522" },
  { id: "keys", weight: 60, volume: 6, dims: [0.24, 0.28, 0.09], slot: [-0.56, 0.2, 0.16], rot: [0.4, 0.5, 0.2], color: "#C9A255" },
  { id: "perfume", weight: 180, volume: 14, dims: [0.28, 0.44, 0.16], slot: [0.58, 0.28, 0.12], rot: [0, -0.25, 0], color: "#D8B982" },
  { id: "notebook", weight: 210, volume: 18, dims: [0.54, 0.72, 0.1], slot: [0, 0.42, -0.24], rot: [-0.08, 0.03, 0], color: "#8C7B6B" },
  { id: "tablet", weight: 300, volume: 20, dims: [0.92, 0.64, 0.05], slot: [0, 0.46, -0.34], rot: [-0.06, 0, 0], color: "#3A3A3D" },
];

export const ARCO_CAMERA_PRESETS: Record<
  ArcoModeId,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  exterior: { pos: [2.8, 1.55, 4.1], target: [0, 0.55, 0] },
  interior: { pos: [0.15, 3.65, 1.55], target: [0, 0.65, 0] },
  capacity: { pos: [1.45, 2.75, 2.45], target: [0, 0.5, 0] },
  materials: { pos: [1.15, 1.02, 1.78], target: [0.32, 0.72, 0.48] },
  construction: { pos: [3.35, 1.85, 4.65], target: [0, 0.7, 0] },
};

export const ARCO_SCENE_COLORS = {
  background: "#FFFFFF",
  keyLight: "#FFFFFF",
  warmFill: "#FAF7F2",
  gold: "#D4AF6A",
  reinforcement: "#8E8173",
  claspCore: "#1A1A1A",
} as const;

export const ARCO_GOLD_MATERIAL = {
  color: ARCO_SCENE_COLORS.gold,
  metalness: 0.92,
  roughness: 0.22,
} as const;

export const ARCO_REINFORCEMENT_MATERIAL = {
  color: ARCO_SCENE_COLORS.reinforcement,
  roughness: 0.92,
} as const;

export const ARCO_CLASP_CORE_MATERIAL = {
  color: ARCO_SCENE_COLORS.claspCore,
  roughness: 0.6,
} as const;

export const ARCO_BASE_WEIGHT_G = 740;
export const ARCO_DEFAULT_PRICE_DZD = 199800;
export const ARCO_USD_RATE = 135;

export function createArcoLeatherMaterial(
  colorway: ArcoColorwaySpec,
  textures: { bumpMap: THREE.CanvasTexture; roughnessMap: THREE.CanvasTexture },
) {
  return {
    color: colorway.hex,
    bumpMap: textures.bumpMap,
    bumpScale: 0.018,
    roughnessMap: textures.roughnessMap,
    roughness: 0.62,
    metalness: 0.04,
  };
}

export function formatArcoPrice(
  priceDzd: number,
  currency: "DZD" | "USD",
  currencySymbol: string,
): string {
  const effective = priceDzd > 0 ? priceDzd : ARCO_DEFAULT_PRICE_DZD;
  if (currency === "USD") {
    return "$" + formatAmount(Math.round(effective / ARCO_USD_RATE), "en-US");
  }
  return formatAmount(effective, "en-US") + " " + (currencySymbol || "DZD");
}

export function createPebbledLeatherTextures(seed = 7) {
  const size = 256;
  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext("2d");

  const roughCanvas = document.createElement("canvas");
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext("2d");

  if (bCtx && rCtx) {
    bCtx.fillStyle = "#808080";
    bCtx.fillRect(0, 0, size, size);
    rCtx.fillStyle = "#999999";
    rCtx.fillRect(0, 0, size, size);

    let s = seed * 9301 + 49297;
    const rand = () => {
      s = (s * 9301 + 49297) % 233280;
      return s / 233280;
    };

    for (let i = 0; i < 1600; i += 1) {
      const x = rand() * size;
      const y = rand() * size;
      const r = 1.4 + rand() * 2.5;
      const bright = 135 + Math.floor(rand() * 95);
      const mid = bright - 30;
      const rough = 120 + Math.floor(rand() * 70);

      const grad = bCtx.createRadialGradient(x, y, 0.2, x, y, r);
      grad.addColorStop(0, `rgb(${bright},${bright},${bright})`);
      grad.addColorStop(0.75, `rgb(${mid},${mid},${mid})`);
      grad.addColorStop(1, "rgba(65,65,65,0)");
      bCtx.fillStyle = grad;
      bCtx.beginPath();
      bCtx.arc(x, y, r, 0, Math.PI * 2);
      bCtx.fill();

      rCtx.fillStyle = `rgba(${rough},${rough},${rough},0.35)`;
      rCtx.beginPath();
      rCtx.arc(x, y, r * 0.9, 0, Math.PI * 2);
      rCtx.fill();
    }
  }

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(3, 2);

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(3, 2);

  return { bumpMap, roughnessMap };
}

export function createWovenLiningTexture() {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#E5DDD0";
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = "rgba(130,118,102,0.22)";
    ctx.lineWidth = 2;
    for (let i = -size; i < size * 2; i += 8) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + size, size);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 4);
  return tex;
}
