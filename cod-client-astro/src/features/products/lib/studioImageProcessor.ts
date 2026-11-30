const FALLBACK_AURA_HEX = "#D97706";

function toHexByte(n: number): string {
  return Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, "0").toUpperCase();
}

function rgbToHex(r: number, g: number, b: number): string {
  return `#${toHexByte(r)}${toHexByte(g)}${toHexByte(b)}`;
}

function loadImageFromFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(url);
      reject(err);
    };
    img.src = url;
  });
}

/**
 * Sample an HTMLImageElement on a 64x64 offscreen canvas and return its
 * richest non-neutral dominant color (#RRGGBB).
 */
export function extractDominantAuraColor(img: HTMLImageElement): string {
  try {
    const size = 64;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return FALLBACK_AURA_HEX;
    ctx.drawImage(img, 0, 0, size, size);
    const { data } = ctx.getImageData(0, 0, size, size);

    const buckets = new Map<string, { score: number; r: number; g: number; b: number; count: number }>();

    for (let i = 0; i < data.length; i += 4) {
      const a = data[i + 3];
      if (a < 128) continue;
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      const sat = max - min;
      const luma = 0.299 * r + 0.587 * g + 0.114 * b;
      // Ignore neutral whites, blacks, and dull greys
      if (sat < 28 || luma < 20 || luma > 240) continue;

      const key = `${r >> 4}-${g >> 4}-${b >> 4}`;
      const midLumaWeight = 1 - Math.abs(luma - 128) / 140;
      const weight = (sat / 255) * (0.5 + Math.max(0, midLumaWeight));
      const existing = buckets.get(key);
      if (existing) {
        existing.score += weight;
        existing.r += r;
        existing.g += g;
        existing.b += b;
        existing.count += 1;
      } else {
        buckets.set(key, { score: weight, r, g, b, count: 1 });
      }
    }

    let best: { score: number; r: number; g: number; b: number; count: number } | null = null;
    for (const bucket of buckets.values()) {
      if (!best || bucket.score > best.score) best = bucket;
    }
    if (!best || best.count === 0) return FALLBACK_AURA_HEX;
    return rgbToHex(best.r / best.count, best.g / best.count, best.b / best.count);
  } catch {
    return FALLBACK_AURA_HEX;
  }
}

/**
 * Edge-aware background removal for light/white studio photos, or soft radial
 * studio vignette masking for complex scenes, returning a WebP/PNG Blob.
 */
export async function createStudioCutoutBlob(
  img: HTMLImageElement,
  originalName: string,
): Promise<{ file: File; usedBackgroundRemoval: boolean } | null> {
  try {
    const maxDim = 960;
    const scale = Math.min(1, maxDim / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
    const width = Math.max(1, Math.round((img.naturalWidth || 512) * scale));
    const height = Math.max(1, Math.round((img.naturalHeight || 512) * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return null;

    ctx.drawImage(img, 0, 0, width, height);
    const imageData = ctx.getImageData(0, 0, width, height);
    const data = imageData.data;

    // Sample perimeter pixels to detect uniform studio backdrop
    const borderSamples: Array<[number, number, number]> = [];
    const stepX = Math.max(1, Math.floor(width / 16));
    const stepY = Math.max(1, Math.floor(height / 16));
    for (let x = 0; x < width; x += stepX) {
      for (const y of [0, 1, height - 2, height - 1]) {
        const idx = (y * width + x) * 4;
        borderSamples.push([data[idx], data[idx + 1], data[idx + 2]]);
      }
    }
    for (let y = 0; y < height; y += stepY) {
      for (const x of [0, 1, width - 2, width - 1]) {
        const idx = (y * width + x) * 4;
        borderSamples.push([data[idx], data[idx + 1], data[idx + 2]]);
      }
    }

    let sumR = 0;
    let sumG = 0;
    let sumB = 0;
    for (const [r, g, b] of borderSamples) {
      sumR += r;
      sumG += g;
      sumB += b;
    }
    const count = borderSamples.length || 1;
    const bgR = sumR / count;
    const bgG = sumG / count;
    const bgB = sumB / count;
    const bgLuma = 0.299 * bgR + 0.587 * bgG + 0.114 * bgB;

    let variance = 0;
    for (const [r, g, b] of borderSamples) {
      const dr = r - bgR;
      const dg = g - bgG;
      const db = b - bgB;
      variance += Math.sqrt(dr * dr + dg * dg + db * db);
    }
    const avgBorderDiff = variance / count;
    const isLightUniformBackdrop = bgLuma > 210 && avgBorderDiff < 28;

    if (isLightUniformBackdrop) {
      // Flood-fill from edges so interior white highlights on the product stay opaque
      const total = width * height;
      const visited = new Uint8Array(total);
      const queue = new Int32Array(total);
      let head = 0;
      let tail = 0;
      const hardDist = 34;
      const softDist = 56;

      const enqueueIfBg = (x: number, y: number) => {
        if (x < 0 || y < 0 || x >= width || y >= height) return;
        const p = y * width + x;
        if (visited[p]) return;
        visited[p] = 1;
        const idx = p * 4;
        const dist = Math.hypot(data[idx] - bgR, data[idx + 1] - bgG, data[idx + 2] - bgB);
        if (dist <= softDist) {
          queue[tail++] = p;
        }
      };

      for (let x = 0; x < width; x++) {
        enqueueIfBg(x, 0);
        enqueueIfBg(x, height - 1);
      }
      for (let y = 0; y < height; y++) {
        enqueueIfBg(0, y);
        enqueueIfBg(width - 1, y);
      }

      while (head < tail) {
        const p = queue[head++];
        const idx = p * 4;
        const dist = Math.hypot(data[idx] - bgR, data[idx + 1] - bgG, data[idx + 2] - bgB);
        if (dist <= hardDist) {
          data[idx + 3] = 0;
        } else {
          const factor = (dist - hardDist) / (softDist - hardDist);
          data[idx + 3] = Math.round(data[idx + 3] * Math.max(0, Math.min(1, factor)));
        }
        const x = p % width;
        const y = (p - x) / width;
        if (dist <= hardDist + 10) {
          enqueueIfBg(x + 1, y);
          enqueueIfBg(x - 1, y);
          enqueueIfBg(x, y + 1);
          enqueueIfBg(x, y - 1);
        }
      }
    } else {
      // Soft radial studio vignette mask for complex lifestyle scenes
      const cx = width / 2;
      const cy = height / 2;
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          const nx = (x - cx) / cx;
          const ny = (y - cy) / cy;
          const r = Math.hypot(nx, ny);
          if (r > 0.72) {
            const fade = Math.max(0, 1 - (r - 0.72) / 0.34);
            const idx = (y * width + x) * 4;
            data[idx + 3] = Math.round(data[idx + 3] * fade * fade);
          }
        }
      }
    }

    ctx.putImageData(imageData, 0, 0);

    // Trim excess transparent margins so the garment top aligns accurately with the hanger hook
    const trimmedCanvas = trimTransparentBounds(canvas, width, height, data);
    const blob = await new Promise<Blob | null>((resolve) =>
      trimmedCanvas.toBlob((b) => resolve(b), "image/webp", 0.9),
    );
    if (!blob) return null;

    const baseName = originalName.replace(/\.[^.]+$/, "") || "product";
    return {
      file: new File([blob], `${baseName}-cutout.webp`, { type: "image/webp" }),
      usedBackgroundRemoval: isLightUniformBackdrop,
    };
  } catch {
    return null;
  }
}

function trimTransparentBounds(
  sourceCanvas: HTMLCanvasElement,
  width: number,
  height: number,
  data: Uint8ClampedArray,
): HTMLCanvasElement {
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;
  const alphaThreshold = 18;

  for (let y = 0; y < height; y++) {
    const rowOffset = y * width * 4;
    for (let x = 0; x < width; x++) {
      if (data[rowOffset + x * 4 + 3] > alphaThreshold) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX < minX || maxY < minY) return sourceCanvas;

  // Keep 2px horizontal breathing room and 0px top gap so collar/shoulders meet the hanger
  const padX = 2;
  const padBottom = 4;
  const cropX = Math.max(0, minX - padX);
  const cropY = Math.max(0, minY);
  const cropW = Math.min(width - cropX, maxX - minX + 1 + padX * 2);
  const cropH = Math.min(height - cropY, maxY - minY + 1 + padBottom);

  if (cropW <= 0 || cropH <= 0 || (cropW >= width - 4 && cropH >= height - 4)) {
    return sourceCanvas;
  }

  const out = document.createElement("canvas");
  out.width = cropW;
  out.height = cropH;
  const outCtx = out.getContext("2d");
  if (!outCtx) return sourceCanvas;
  outCtx.drawImage(sourceCanvas, cropX, cropY, cropW, cropH, 0, 0, cropW, cropH);
  return out;
}

export async function processStudioProductImage(
  file: File,
): Promise<{ auraColorHex: string; cutoutFile: File | null }> {
  const img = await loadImageFromFile(file);
  const auraColorHex = extractDominantAuraColor(img);
  const cutout = await createStudioCutoutBlob(img, file.name);
  return {
    auraColorHex,
    cutoutFile: cutout?.file ?? null,
  };
}
