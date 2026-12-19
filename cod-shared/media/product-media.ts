import { z } from "zod";

export const ALLOWED_PRODUCT_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
] as const;

export const ALLOWED_PRODUCT_VIDEO_TYPES = [
  "video/mp4",
  "video/webm",
] as const;

export const MAX_PRODUCT_IMAGE_BYTES = 10 * 1024 * 1024;
export const MAX_PRODUCT_VIDEO_BYTES = 25 * 1024 * 1024;

export const productMediaKindSchema = z.enum(["image", "video"]);
export type ProductMediaKind = z.infer<typeof productMediaKindSchema>;

export const productMediaItemSchema = z.object({
  id: z.string().min(1).max(64),
  kind: productMediaKindSchema.default("image"),
  mediaKey: z.string().min(1).max(500),
  url: z.string().min(1).max(1000),
  mimeType: z.string().max(100).optional(),
  posterUrl: z.string().max(1000).nullable().optional(),
  altText: z.string().max(300).nullable().optional(),
  width: z.number().int().positive().nullable().optional(),
  height: z.number().int().positive().nullable().optional(),
  durationSeconds: z.number().nonnegative().max(120).nullable().optional(),
  position: z.number().int().min(0).default(0),
  isPrimary: z.boolean().default(false),
});

export type ProductMediaItem = z.infer<typeof productMediaItemSchema>;

export function tenantProductMediaPrefix(tenantId: string): string {
  const safeTenant = tenantId.trim().replace(/[^a-zA-Z0-9_-]/g, "");
  return `clients/${safeTenant || "default"}/products/`;
}

export function validateProductMediaUpload(input: {
  mimeType: string;
  sizeBytes: number;
}): { ok: true; kind: ProductMediaKind } | { ok: false; reason: string } {
  const mime = input.mimeType.trim().toLowerCase();
  if ((ALLOWED_PRODUCT_IMAGE_TYPES as readonly string[]).includes(mime)) {
    if (input.sizeBytes <= 0 || input.sizeBytes > MAX_PRODUCT_IMAGE_BYTES) {
      return { ok: false, reason: "Image exceeds the 10 MB limit" };
    }
    return { ok: true, kind: "image" };
  }
  if ((ALLOWED_PRODUCT_VIDEO_TYPES as readonly string[]).includes(mime)) {
    if (input.sizeBytes <= 0 || input.sizeBytes > MAX_PRODUCT_VIDEO_BYTES) {
      return { ok: false, reason: "Video exceeds the 25 MB limit" };
    }
    return { ok: true, kind: "video" };
  }
  return { ok: false, reason: "Unsupported media type (use JPEG, PNG, WebP, AVIF, MP4, or WebM)" };
}

export function normalizeLegacyImagesToMedia(
  images: Array<{
    id: string;
    mediaKey: string;
    url: string;
    altText?: string | null;
    width?: number | null;
    height?: number | null;
    position?: number;
  }>,
): ProductMediaItem[] {
  return [...images]
    .sort((a, b) => (a.position ?? 0) - (b.position ?? 0))
    .map((img, idx) => ({
      id: img.id,
      kind: "image" as const,
      mediaKey: img.mediaKey,
      url: img.url,
      altText: img.altText ?? null,
      width: img.width ?? null,
      height: img.height ?? null,
      position: idx,
      isPrimary: idx === 0,
    }));
}
