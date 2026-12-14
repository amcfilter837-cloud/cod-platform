/**
 * Types the theme layer shares between components and scripts.
 *
 * `FieldErrors` is the shape an Astro action returns for a failed order
 * submission (`isInputError(result.error).fields`) and the shape every form
 * component renders. It lived inline in `OrderForm.astro` and as `any` in
 * `CustomerFields.astro` / `ProductOrder.astro`; one named type keeps
 * the form contract visible to the compiler.
 */
export type FieldErrors = Record<string, string[] | undefined>;

export interface QuantityBundleTier {
  qty: number;
  label?: string;
  badge?: string;
  discountType?: "percent" | "fixed" | "price";
  discountValue?: number;
  freeShipping?: boolean;
}

export interface QuantityBundlesConfig {
  enabled: boolean;
  tiers: QuantityBundleTier[];
}

export type ProductBundleMode = "inherit" | "custom" | "disabled";

export interface ProductBundleFields {
  bundleMode?: ProductBundleMode | null;
  quantityBundles?: QuantityBundlesConfig | null;
}

export type NarsAtelierMotionMode = "editorial" | "cine-storyboard";

export type Streetwear3dMotionMode = "3d-stage" | "cine-storyboard";

export interface StoreBundleFields {
  quantityBundles?: QuantityBundlesConfig | null;
  themeSettings?: Record<string, unknown> | null;
}

export interface ScarcityOfferConfig {
  enabled: boolean;
  stockLeft?: number;
  countdownMinutes?: number;
  label?: string;
}

export interface PlacedCodOrder {
  orderId?: string | null;
  orderNumber: string;
  total: number;
  price?: number;
  deliveryFee?: number;
  couponDiscount?: number;
}
