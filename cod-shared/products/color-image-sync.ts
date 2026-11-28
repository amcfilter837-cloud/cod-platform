export interface ColorImageAssignable {
  variations: Record<string, string>;
  imageId?: string | null;
  colorImageUrl?: string | null;
}

const COLOR_KEY_RE = /^(color|colour|couleur|لون|اللون)$/i;

export function extractColorName(variations: Record<string, string>): string | null {
  for (const [key, val] of Object.entries(variations)) {
    if (COLOR_KEY_RE.test(key.trim()) && val.trim()) {
      return val.trim();
    }
  }
  return null;
}

/**
 * Propagates a color's imageId / colorImageUrl to all size rows sharing the
 * same color name unless a row already has an explicit override.
 */
export function propagateColorImageToVariants<T extends ColorImageAssignable>(
  variants: readonly T[],
  colorMediaByColor: Record<string, { imageId?: string | null; colorImageUrl?: string | null }>
): T[] {
  return variants.map((row) => {
    const color = extractColorName(row.variations);
    if (!color) return row;
    const media = colorMediaByColor[color];
    if (!media) return row;
    return {
      ...row,
      imageId: row.imageId ?? media.imageId ?? null,
      colorImageUrl: row.colorImageUrl ?? media.colorImageUrl ?? null,
    };
  });
}

export function resolveColorImageUrl(
  colorImageUrl: string | null | undefined,
  productMainImageUrl: string | null | undefined
): string | null {
  const c = colorImageUrl?.trim();
  if (c) return c;
  const p = productMainImageUrl?.trim();
  return p || null;
}
