import {
  createStudioCutoutBlob,
  extractDominantAuraColor,
  processStudioProductImage,
} from "@/features/products/lib/studioImageProcessor";

export { createStudioCutoutBlob, extractDominantAuraColor, processStudioProductImage };

function loadImageCrossOrigin(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = url;
  });
}

export async function processRemoteImageToCutout(
  imageUrl: string,
  fileName = "product",
): Promise<{ auraColorHex: string; cutoutFile: File | null }> {
  try {
    const img = await loadImageCrossOrigin(imageUrl);
    const auraColorHex = extractDominantAuraColor(img);
    const cutout = await createStudioCutoutBlob(img, fileName);
    return {
      auraColorHex,
      cutoutFile: cutout?.file ?? null,
    };
  } catch {
    const response = await fetch(imageUrl);
    if (!response.ok) {
      throw new Error(`Image fetch failed (${response.status})`);
    }
    const blob = await response.blob();
    const ext = blob.type.includes("png") ? "png" : blob.type.includes("webp") ? "webp" : "jpg";
    const file = new File([blob], `${fileName}.${ext}`, { type: blob.type || "image/jpeg" });
    return processStudioProductImage(file);
  }
}
