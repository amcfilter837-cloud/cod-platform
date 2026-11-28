export const PRODUCT_VARIANT_MODES = [
  "none",
  "colors_only",
  "sizes_only",
  "colors_and_sizes",
] as const;

export type ProductVariantMode = (typeof PRODUCT_VARIANT_MODES)[number];

export function isProductVariantMode(value: unknown): value is ProductVariantMode {
  return typeof value === "string" && (PRODUCT_VARIANT_MODES as readonly string[]).includes(value);
}

export function inferVariantMode(input: {
  hasColors: boolean;
  hasSizes: boolean;
}): ProductVariantMode {
  if (input.hasColors && input.hasSizes) return "colors_and_sizes";
  if (input.hasColors) return "colors_only";
  if (input.hasSizes) return "sizes_only";
  return "none";
}

export function validateOrderVariantSelection(input: {
  variantMode: ProductVariantMode;
  hasVariants: boolean;
  variantId?: string | null;
}): { ok: true } | { ok: false; reason: "variant_required" } {
  if (input.variantMode === "none" || !input.hasVariants) {
    return { ok: true };
  }
  if (!input.variantId || !input.variantId.trim()) {
    return { ok: false, reason: "variant_required" };
  }
  return { ok: true };
}

export function formatOrderItemVariantLabel(input: {
  productName: string;
  variantMode?: ProductVariantMode | null;
  colorName?: string | null;
  sizeLabel?: string | null;
  variantLabel?: string | null;
  colorOptionLabel?: string | null;
  sizeOptionLabel?: string | null;
}): string {
  const name = input.productName.trim();
  const color = input.colorName?.trim() || "";
  const size = input.sizeLabel?.trim() || "";
  const colorLbl = input.colorOptionLabel?.trim() || "اللون";
  const sizeLbl = input.sizeOptionLabel?.trim() || "المقاس";
  const mode = input.variantMode;

  if (mode === "none") return name;
  if (mode === "colors_only") {
    return color ? `${name} — ${colorLbl}: ${color}` : name;
  }
  if (mode === "sizes_only") {
    return size ? `${name} — ${sizeLbl}: ${size}` : name;
  }
  if (color && size) {
    return `${name} — ${colorLbl}: ${color} • ${sizeLbl}: ${size}`;
  }
  if (color) return `${name} — ${colorLbl}: ${color}`;
  if (size) return `${name} — ${sizeLbl}: ${size}`;

  const fallback = input.variantLabel?.trim();
  return fallback ? `${name} (${fallback})` : name;
}
