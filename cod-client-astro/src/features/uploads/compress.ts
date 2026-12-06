const MAX_DIMENSION = 1400;
const WEBP_QUALITY = 0.84;

/**
 * Compresses oversized raster images to WebP (max 1400px width, quality 0.84)
 * before uploading to R2. Falls back to the original file if unsupported or larger.
 */
export async function compressImageToWebp(file: File): Promise<File> {
  if (typeof document === "undefined" || !file.type.startsWith("image/") || file.type === "image/gif") {
    return file;
  }
  try {
    const bitmap = await createImageBitmap(file);
    const scale = bitmap.width > MAX_DIMENSION ? MAX_DIMENSION / bitmap.width : 1;
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      bitmap.close();
      return file;
    }
    ctx.drawImage(bitmap, 0, 0, width, height);
    bitmap.close();

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/webp", WEBP_QUALITY)
    );
    if (!blob || blob.size >= file.size) {
      return file;
    }
    const nextName = file.name.replace(/\.[^.]+$/, "") + ".webp";
    return new File([blob], nextName, { type: "image/webp", lastModified: Date.now() });
  } catch {
    return file;
  }
}
