import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import React, { useEffect, useMemo, useState } from "react";
import {
  Check,
  Flame,
  Info,
  ShoppingBag,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import { formatAmount } from "@/theme/utils/money";
import { resolveColorHex } from "@/theme/utils/showcase-mode";
import type { StoreFrontContent } from "@/theme/content/types";
import type { NarsSingleScreenContent } from "@/theme/content/types/nars-single-screen-motion";
import type { QuantityBundlesConfig, ScarcityOfferConfig } from "@/theme/types";
import {
  arNarsSingleScreenMotion,
  narsSingleScreenContentAr,
} from "@/theme/content/ar/nars-single-screen-motion";
import { narsSingleScreenContentEn } from "@/theme/content/en/nars-single-screen-motion";
import { narsSingleScreenContentFr } from "@/theme/content/fr/nars-single-screen-motion";
import { arOffers } from "@/theme/content/ar/offers";
import { arOrderForm } from "@/theme/content/ar/order-form";
import {
  NARS_SINGLE_SPRING,
  NARS_SINGLE_VIEWPORT,
  createNarsSingleDrawerVariants,
  createNarsSingleStageVariants,
} from "./nars-single-screen.motion";

export interface NarsSingleVariantItem {
  id: string;
  name: string;
  options: Record<string, string>;
  price: number;
  comparePrice?: number | null;
  inventory: number;
  image?: string | null;
}

export interface NarsSingleVariantOptionGroup {
  name: string;
  values: Array<{
    value: string;
    hexColor?: string | null;
  }>;
}

export interface NarsSingleOfferTier {
  id: string;
  quantity: number;
  discountPercent?: number;
  price?: number;
  label?: string;
  freeShipping?: boolean;
}

export interface NarsSinglePrimaryProduct {
  id: string;
  name: string;
  price: number;
  comparePrice?: number;
  images: string[];
  description?: string;
  variantOptions?: NarsSingleVariantOptionGroup[];
  variants?: NarsSingleVariantItem[];
  offers?: NarsSingleOfferTier[];
}

export interface NarsSingleCatalogItem {
  id: string;
  name: string;
  price: number;
  comparePrice?: number;
  image?: string | null;
  images?: string[];
  categoryName?: string | null;
  categorySlug?: string | null;
  href?: string;
}

export interface NarsSingleScreenMotionProps {
  product?: NarsSinglePrimaryProduct | null;
  products?: NarsSingleCatalogItem[];
  content?: StoreFrontContent;
  narsContent?: NarsSingleScreenContent;
  locale?: "ar" | "en" | "fr";
  isRTL?: boolean;
  currency?: string;
  storeName?: string;
  homeHref?: string;
  catalogHref?: string;
  quantityBundles?: QuantityBundlesConfig | null;
  scarcityOffer?: ScarcityOfferConfig | null;
}

type DrawerKind = "details" | "cart" | "checkout" | null;

interface CartEntry {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image: string | null;
}

interface ComputedBundleTier {
  id: string;
  quantity: number;
  total: number;
  rawTotal: number;
  savings: number;
  label: string;
  badge: string | null;
  freeShipping: boolean;
}

const DEFAULT_BUNDLES = [
  { id: "ns-1", quantity: 1, discountPercent: 0 },
  { id: "ns-2", quantity: 2, discountPercent: 10 },
  { id: "ns-3", quantity: 3, discountPercent: 18 },
] as const;

function syncOrderFormOption(groupName: string, value: string): void {
  if (typeof document === "undefined") return;
  const orderSection = document.getElementById("order-section");
  if (!orderSection) return;
  const buttons = orderSection.querySelectorAll<HTMLButtonElement>("button[data-option-name][data-option-value]");
  buttons.forEach((btn) => {
    if (btn.dataset.optionName === groupName && btn.dataset.optionValue === value) {
      btn.click();
    }
  });
  const selects = orderSection.querySelectorAll<HTMLSelectElement>("select[data-option-name]");
  selects.forEach((sel) => {
    if (sel.dataset.optionName === groupName) {
      sel.value = value;
      sel.dispatchEvent(new Event("change", { bubbles: true }));
    }
  });
}

function syncOrderFormQuantity(quantity: number): void {
  if (typeof document === "undefined") return;
  const orderSection = document.getElementById("order-section");
  if (!orderSection) return;
  const bundleCards = orderSection.querySelectorAll<HTMLElement>("[data-bundle-qty]");
  for (const card of Array.from(bundleCards)) {
    if (Number(card.dataset.bundleQty) === quantity) {
      card.click();
      return;
    }
  }
  const qtyInput = orderSection.querySelector<HTMLInputElement>("input[name='quantity']");
  if (qtyInput) {
    qtyInput.value = String(quantity);
    qtyInput.dispatchEvent(new Event("change", { bubbles: true }));
    qtyInput.dispatchEvent(new Event("input", { bubbles: true }));
  }
}

export const NarsSingleScreenMotion: React.FC<NarsSingleScreenMotionProps> = ({
  product = null,
  products = [],
  content,
  narsContent,
  locale,
  isRTL = true,
  currency = "DZD",
  storeName = "",
  quantityBundles = null,
  scarcityOffer = null,
}) => {
  const reduceMotion = Boolean(useReducedMotion());
  const c = useMemo(
    () => ({ ...arOffers, ...arOrderForm, ...arNarsSingleScreenMotion, ...content }),
    [content],
  );
  const resolvedNarsContent = useMemo<NarsSingleScreenContent>(() => {
    if (narsContent) return narsContent;
    if (locale === "fr") return narsSingleScreenContentFr;
    if (locale === "en" || !isRTL) return narsSingleScreenContentEn;
    return narsSingleScreenContentAr;
  }, [narsContent, locale, isRTL]);

  const galleryItems = useMemo(() => products.slice(0, 4), [products]);
  const [activeCatalogOverride, setActiveCatalogOverride] = useState<NarsSingleCatalogItem | null>(null);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});
  const [selectedBundleIdx, setSelectedBundleIdx] = useState(0);
  const [activeDrawer, setActiveDrawer] = useState<DrawerKind>(null);
  const [cartItems, setCartItems] = useState<CartEntry[]>([]);
  const [demoConfirmed, setDemoConfirmed] = useState(false);

  const activePrimary = useMemo<NarsSinglePrimaryProduct | null>(() => {
    if (activeCatalogOverride) {
      const imgs =
        activeCatalogOverride.images && activeCatalogOverride.images.length > 0
          ? activeCatalogOverride.images
          : activeCatalogOverride.image
            ? [activeCatalogOverride.image]
            : product?.images ?? [];
      return {
        id: activeCatalogOverride.id,
        name: activeCatalogOverride.name,
        price: activeCatalogOverride.price,
        comparePrice: activeCatalogOverride.comparePrice,
        images: imgs,
        description: product?.description,
        variantOptions: product?.variantOptions,
        variants: product?.variants,
        offers: product?.offers,
      };
    }
    if (product) return product;
    const first = galleryItems[0];
    if (!first) return null;
    const imgs = first.images && first.images.length > 0 ? first.images : first.image ? [first.image] : [];
    return {
      id: first.id,
      name: first.name,
      price: first.price,
      comparePrice: first.comparePrice,
      images: imgs,
    };
  }, [activeCatalogOverride, product, galleryItems]);

  const images = useMemo(
    () => (activePrimary?.images ?? []).filter(Boolean),
    [activePrimary],
  );
  const safeImageIdx = images.length > 0 ? activeImageIdx % images.length : 0;
  const activeImage = images[safeImageIdx] ?? null;

  const stageVariants = useMemo(
    () => createNarsSingleStageVariants(reduceMotion),
    [reduceMotion],
  );
  const drawerVariants = useMemo(
    () => createNarsSingleDrawerVariants(reduceMotion, isRTL),
    [reduceMotion, isRTL],
  );

  useEffect(() => {
    if (!activePrimary?.variantOptions) return;
    setSelectedOptions((prev) => {
      const next = { ...prev };
      let changed = false;
      for (const group of activePrimary.variantOptions ?? []) {
        if (!next[group.name] && group.values[0]) {
          next[group.name] = group.values[0].value;
          changed = true;
        }
      }
      return changed ? next : prev;
    });
  }, [activePrimary?.id, activePrimary?.variantOptions]);

  const matchedVariant = useMemo(() => {
    if (!activePrimary?.variants || activePrimary.variants.length === 0) return null;
    const keys = Object.keys(selectedOptions);
    if (keys.length === 0) return activePrimary.variants[0] ?? null;
    return (
      activePrimary.variants.find((v) =>
        keys.every((k) => !v.options[k] || v.options[k] === selectedOptions[k]),
      ) ?? activePrimary.variants[0] ?? null
    );
  }, [activePrimary, selectedOptions]);

  const unitPrice = matchedVariant?.price ?? activePrimary?.price ?? 0;
  const comparePrice = matchedVariant?.comparePrice ?? activePrimary?.comparePrice ?? null;

  const bundlesDisabled = quantityBundles?.enabled === false;
  const computedBundles = useMemo<ComputedBundleTier[]>(() => {
    if (bundlesDisabled || unitPrice <= 0) return [];
    if (quantityBundles?.enabled && Array.isArray(quantityBundles.tiers) && quantityBundles.tiers.length > 0) {
      return quantityBundles.tiers.slice(0, 3).map((tier, idx) => {
        const qty = Math.max(1, tier.qty || 1);
        const rawTotal = unitPrice * qty;
        const discountVal = tier.discountValue ?? 0;
        let total = rawTotal;
        if (tier.discountType === "percent") {
          total = Math.round(rawTotal * (1 - discountVal / 100));
        } else if (tier.discountType === "fixed") {
          total = Math.max(0, rawTotal - discountVal);
        }
        const savings = Math.max(0, rawTotal - total);
        return {
          id: `ns-cfg-${qty}-${idx}`,
          quantity: qty,
          total,
          rawTotal,
          savings,
          label: tier.label?.trim() || (qty === 1 ? c.offerBuyOne : `${qty} ×`),
          badge: tier.badge?.trim() || (idx === 1 ? c.narsSingleBundlePopular : null),
          freeShipping: Boolean(tier.freeShipping) || qty >= 2,
        };
      });
    }

    if (activePrimary?.offers && activePrimary.offers.length > 0) {
      return activePrimary.offers.slice(0, 3).map((offer, idx) => {
        const qty = Math.max(1, offer.quantity || 1);
        const rawTotal = unitPrice * qty;
        const total =
          typeof offer.price === "number" && offer.price > 0
            ? offer.price * qty
            : offer.discountPercent
              ? Math.round(rawTotal * (1 - offer.discountPercent / 100))
              : rawTotal;
        const savings = Math.max(0, rawTotal - total);
        return {
          id: offer.id || `ns-offer-${idx}`,
          quantity: qty,
          total,
          rawTotal,
          savings,
          label: offer.label || (qty === 1 ? c.offerBuyOne : `${qty} ×`),
          badge: idx === 1 ? c.narsSingleBundlePopular : offer.freeShipping ? c.narsSingleBundleFreeShipping : null,
          freeShipping: Boolean(offer.freeShipping) || qty >= 2,
        };
      });
    }

    return DEFAULT_BUNDLES.map((tier, idx) => {
      const rawTotal = unitPrice * tier.quantity;
      const total = Math.round(rawTotal * (1 - tier.discountPercent / 100));
      const savings = Math.max(0, rawTotal - total);
      return {
        id: tier.id,
        quantity: tier.quantity,
        total,
        rawTotal,
        savings,
        label: tier.quantity === 1 ? c.offerBuyOne : `${tier.quantity} ×`,
        badge: idx === 1 ? c.narsSingleBundlePopular : tier.quantity >= 2 ? c.narsSingleBundleFreeShipping : null,
        freeShipping: tier.quantity >= 2,
      };
    });
  }, [
    bundlesDisabled,
    unitPrice,
    quantityBundles,
    activePrimary?.offers,
    c.offerBuyOne,
    c.narsSingleBundlePopular,
    c.narsSingleBundleFreeShipping,
  ]);

  const scarcityActive = Boolean(scarcityOffer?.enabled);
  const [countdownSeconds, setCountdownSeconds] = useState<number>(() =>
    Math.max(60, (scarcityOffer?.countdownMinutes ?? 15) * 60),
  );

  useEffect(() => {
    if (!scarcityActive) return;
    const timer = window.setInterval(() => {
      setCountdownSeconds((s) => (s > 1 ? s - 1 : 60 * 15));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [scarcityActive]);

  const handleSelectOption = (groupName: string, value: string) => {
    setSelectedOptions((prev) => ({ ...prev, [groupName]: value }));
    syncOrderFormOption(groupName, value);
    if (activePrimary?.variants) {
      const target = activePrimary.variants.find((v) => v.options?.[groupName] === value && v.image);
      if (target?.image) {
        const idx = images.indexOf(target.image);
        if (idx >= 0) setActiveImageIdx(idx);
      }
    }
  };

  const handleSelectBundle = (idx: number, quantity: number) => {
    setSelectedBundleIdx(idx);
    syncOrderFormQuantity(quantity);
  };

  const handleAddToCart = () => {
    if (!activePrimary) return;
    const qty = computedBundles[selectedBundleIdx]?.quantity ?? 1;
    setCartItems((prev) => {
      const existing = prev.find((item) => item.id === activePrimary.id);
      if (existing) {
        return prev.map((item) =>
          item.id === activePrimary.id ? { ...item, quantity: item.quantity + qty } : item,
        );
      }
      return [
        ...prev,
        {
          id: activePrimary.id,
          name: activePrimary.name,
          price: unitPrice,
          quantity: qty,
          image: activeImage,
        },
      ];
    });
    setActiveDrawer("cart");
  };

  const handlePrimaryOrder = () => {
    if (typeof document !== "undefined") {
      const orderEl = document.getElementById("order-section");
      if (orderEl) {
        orderEl.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
        return;
      }
    }
    setDemoConfirmed(false);
    setActiveDrawer("checkout");
  };

  const formatCountdown = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  if (!activePrimary && galleryItems.length === 0) {
    return null;
  }

  const showDiscountBadge = Boolean(comparePrice && comparePrice > unitPrice);
  const discountPct =
    showDiscountBadge && comparePrice ? Math.round(((comparePrice - unitPrice) / comparePrice) * 100) : 0;
  const totalCartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <section
      dir={isRTL ? "rtl" : "ltr"}
      data-template="nars-single-screen"
      data-nars-single-stage="true"
      className="nars-single-shell w-full max-w-full overflow-x-clip py-4 sm:py-6 touch-manipulation font-sans"
    >
      <div className="mx-auto max-w-7xl px-3 sm:px-8 space-y-5">
        {/* Minimal Swiss Top Navigation */}
        <motion.header
          initial={reduceMotion ? false : { opacity: 0, y: -8 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={NARS_SINGLE_VIEWPORT}
          transition={NARS_SINGLE_SPRING}
          className="flex items-center justify-between gap-3 border-b border-current/15 pb-3"
        >
          <div className="flex items-center gap-3 min-w-0">
            <span className="text-sm sm:text-base font-extrabold tracking-widest truncate">
              {storeName || resolvedNarsContent.brandName}
            </span>
            <span className="hidden md:inline text-xs tracking-wider opacity-60">
              {c.narsSingleBrandTagline}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveDrawer("details")}
              className="nars-single-outline-btn inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold"
            >
              <Info className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{c.narsSingleNavDetails}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveDrawer("cart")}
              className="nars-single-outline-btn inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold"
            >
              <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{c.narsSingleNavCart}</span>
              {totalCartCount > 0 && <span dir="ltr">({totalCartCount})</span>}
            </button>
          </div>
        </motion.header>

        {/* Single-Screen Luxury Cosmetics Composition */}
        {activePrimary && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            {/* Monumental Unobstructed Product Stage */}
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={NARS_SINGLE_VIEWPORT}
              transition={NARS_SINGLE_SPRING}
              className="nars-single-stage lg:col-span-7 p-4 sm:p-8 flex items-center justify-center overflow-hidden min-w-0"
            >
              <AnimatePresence mode="wait" initial={false}>
                {activeImage && (
                  <motion.img
                    key={`${activeImage}-${safeImageIdx}-${activePrimary.id}`}
                    src={activeImage}
                    alt={activePrimary.name}
                    variants={stageVariants}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                    transition={NARS_SINGLE_SPRING}
                    className="nars-single-product-image max-h-[420px] select-none"
                  />
                )}
              </AnimatePresence>
            </motion.div>

            {/* Clean Swiss Product Controls */}
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={NARS_SINGLE_VIEWPORT}
              transition={NARS_SINGLE_SPRING}
              className="lg:col-span-5 flex flex-col justify-between gap-5 min-w-0"
            >
              <div className="space-y-4">
                {scarcityActive && (
                  <div className="nars-single-panel flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-xs font-semibold">
                    <span className="inline-flex items-center gap-1.5">
                      <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{c.narsSingleScarcityBadge}</span>
                    </span>
                    <span dir="ltr" className="font-mono">
                      {c.narsSingleScarcityCountdownLabel}: {formatCountdown(countdownSeconds)}
                    </span>
                  </div>
                )}

                <div className="space-y-2">
                  <h1 className="text-2xl sm:text-3xl font-bold tracking-tight leading-tight">
                    {activePrimary.name}
                  </h1>
                  <div className="flex flex-wrap items-baseline gap-3">
                    <span dir="ltr" className="text-xl sm:text-2xl font-extrabold">
                      {formatAmount(unitPrice)} {currency}
                    </span>
                    {showDiscountBadge && comparePrice && (
                      <>
                        <span dir="ltr" className="text-sm line-through opacity-50">
                          {formatAmount(comparePrice)} {currency}
                        </span>
                        <span dir="ltr" className="nars-single-cta px-2 py-0.5 text-xs font-bold">
                          -{discountPct}%
                        </span>
                      </>
                    )}
                  </div>
                </div>

                {/* Shade Swatches & Volume Selectors */}
                {activePrimary.variantOptions && activePrimary.variantOptions.length > 0 && (
                  <div className="space-y-3 border-t border-current/10 pt-3">
                    {activePrimary.variantOptions.map((group) => (
                      <div key={group.name} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs font-semibold tracking-wide">
                          <span>{group.name || c.narsSingleShadeLabel}</span>
                          <span className="opacity-65">{selectedOptions[group.name] ?? ""}</span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {group.values.map((val) => {
                            const isSelected = selectedOptions[group.name] === val.value;
                            const hex = val.hexColor || resolveColorHex(val.value, val.hexColor ?? "");
                            return (
                              <button
                                key={val.value}
                                type="button"
                                onClick={() => handleSelectOption(group.name, val.value)}
                                className={`${
                                  isSelected
                                    ? "nars-single-outline-btn-active"
                                    : "nars-single-outline-btn"
                                } inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold transition-colors`}
                              >
                                {hex && (
                                  <span
                                    aria-hidden="true"
                                    className="h-3 w-3 rounded-full border border-current opacity-90"
                                    style={{ backgroundColor: hex }}
                                  />
                                )}
                                <span>{val.value}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Per-Product Quantity Bundles */}
                {computedBundles.length > 0 && (
                  <div className="space-y-2 border-t border-current/10 pt-3">
                    <div className="text-xs font-semibold tracking-wide opacity-75">
                      {c.narsSingleBundlesTitle}
                    </div>
                    <div className="space-y-1.5">
                      {computedBundles.map((tier, idx) => {
                        const isSelected = selectedBundleIdx === idx;
                        return (
                          <button
                            key={tier.id}
                            type="button"
                            onClick={() => handleSelectBundle(idx, tier.quantity)}
                            className={`${
                              isSelected ? "nars-single-outline-btn-active" : "nars-single-outline-btn"
                            } flex w-full items-center justify-between gap-2 px-3.5 py-2.5 text-start transition-colors`}
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center">
                                {isSelected && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                              </span>
                              <span className="text-xs sm:text-sm font-semibold truncate">{tier.label}</span>
                              {tier.badge && (
                                <span className="nars-single-outline-btn px-2 py-0.5 text-xs font-medium">
                                  {tier.badge}
                                </span>
                              )}
                            </div>
                            <div className="text-end shrink-0">
                              <div dir="ltr" className="text-xs sm:text-sm font-bold">
                                {formatAmount(tier.total)} {currency}
                              </div>
                              {tier.savings > 0 && (
                                <div dir="ltr" className="text-xs opacity-75">
                                  {c.narsSingleBundleSavePrefix} {formatAmount(tier.savings)} {currency}
                                </div>
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Prominent Black Primary CTA + Secondary Add to Bag */}
              <div className="space-y-2 pt-1">
                <button
                  type="button"
                  onClick={handlePrimaryOrder}
                  className="nars-single-cta w-full py-4 px-6 text-xs sm:text-sm font-bold tracking-wider transition-opacity hover:opacity-90"
                >
                  {c.narsSinglePrimaryCta}
                </button>
                <button
                  type="button"
                  onClick={handleAddToCart}
                  className="nars-single-outline-btn w-full py-2.5 px-4 text-xs font-semibold transition-opacity hover:opacity-80"
                >
                  {c.narsSingleAddToCart}
                </button>
                <div className="flex items-center justify-center gap-1.5 text-xs opacity-65">
                  <Truck className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{c.narsSingleCodNote}</span>
                </div>
              </div>
            </motion.div>
          </div>
        )}

        {/* Compact 4-Item Horizontal Gallery */}
        {galleryItems.length > 1 && (
          <div className="space-y-2.5 border-t border-current/15 pt-4">
            <div className="text-xs font-bold tracking-wider opacity-75">
              {c.narsSingleGalleryTitle}
            </div>
            <div className="nars-single-gallery-track grid grid-cols-2 sm:grid-cols-4 gap-3">
              {galleryItems.map((item) => {
                const thumb = item.image || item.images?.[0] || null;
                const isActive = activePrimary?.id === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    data-nars-gallery-item={item.id}
                    onClick={() => {
                      setActiveCatalogOverride(item);
                      setActiveImageIdx(0);
                    }}
                    className={`${
                      isActive ? "nars-single-outline-btn-active" : "nars-single-outline-btn"
                    } p-2.5 text-start transition-colors space-y-2 min-w-0`}
                  >
                    <div className="nars-single-stage h-20 w-full p-2 flex items-center justify-center overflow-hidden min-h-0">
                      {thumb && (
                        <img
                          src={thumb}
                          alt={item.name}
                          className="nars-single-product-image select-none"
                          loading="lazy"
                        />
                      )}
                    </div>
                    <div className="space-y-0.5">
                      <div className="text-xs font-bold truncate">{item.name}</div>
                      <div dir="ltr" className="text-xs opacity-80">
                        {formatAmount(item.price)} {currency}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Slide-Over Drawers: Details / Bag / Demo Checkout */}
      <AnimatePresence>
        {activeDrawer && (
          <motion.div
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduceMotion ? undefined : { opacity: 0 }}
            className="fixed inset-0 z-50 flex justify-end bg-black/40"
          >
            <motion.aside
              variants={drawerVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className="nars-single-panel h-full w-full max-w-md p-6 flex flex-col justify-between gap-5 overflow-y-auto"
            >
              <div className="space-y-5">
                <div className="flex items-center justify-between border-b border-current/15 pb-3">
                  <h2 className="text-base font-bold tracking-tight">
                    {activeDrawer === "details"
                      ? c.narsSingleDetailsDrawerTitle
                      : activeDrawer === "cart"
                        ? c.narsSingleCartDrawerTitle
                        : c.narsSingleCheckoutDrawerTitle}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveDrawer(null)}
                    aria-label={c.narsSingleCloseAria}
                    className="nars-single-outline-btn inline-flex h-8 w-8 items-center justify-center"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                {activeDrawer === "details" && (
                  <div className="space-y-3 text-xs">
                    <div className="flex justify-between gap-2 border-b border-current/10 pb-2">
                      <span className="opacity-65">{c.narsSingleSpecFinishLabel}</span>
                      <span className="font-semibold text-end">{c.narsSingleSpecFinishValue}</span>
                    </div>
                    <div className="flex justify-between gap-2 border-b border-current/10 pb-2">
                      <span className="opacity-65">{c.narsSingleSpecFormulaLabel}</span>
                      <span className="font-semibold text-end">{c.narsSingleSpecFormulaValue}</span>
                    </div>
                    <div className="flex justify-between gap-2 border-b border-current/10 pb-2">
                      <span className="opacity-65">{c.narsSingleSpecDeliveryLabel}</span>
                      <span className="font-semibold text-end">{c.narsSingleSpecDeliveryValue}</span>
                    </div>
                  </div>
                )}

                {activeDrawer === "cart" && (
                  <div className="space-y-3">
                    {cartItems.length === 0 ? (
                      <p className="text-xs opacity-65 py-6 text-center">{c.narsSingleEmptyCart}</p>
                    ) : (
                      cartItems.map((item) => (
                        <div
                          key={item.id}
                          className="nars-single-panel flex items-center justify-between gap-3 p-3"
                        >
                          <div className="min-w-0 space-y-0.5">
                            <div className="text-xs font-bold truncate">{item.name}</div>
                            <div dir="ltr" className="text-xs opacity-75">
                              {item.quantity} × {formatAmount(item.price)} {currency}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setCartItems((prev) => prev.filter((entry) => entry.id !== item.id))
                            }
                            aria-label={c.narsSingleCloseAria}
                            className="p-1.5 opacity-70 hover:opacity-100"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {activeDrawer === "checkout" && (
                  <div className="space-y-4">
                    <div className="nars-single-panel p-3 text-xs leading-relaxed opacity-85">
                      {c.narsSingleDemoCheckoutNotice}
                    </div>
                    <input
                      type="text"
                      placeholder={c.narsSingleDemoNamePlaceholder}
                      aria-label={c.narsSingleDemoNamePlaceholder}
                      className="nars-single-outline-btn w-full px-3 py-2.5 text-xs outline-none"
                    />
                    <input
                      type="tel"
                      dir="ltr"
                      placeholder={c.narsSingleDemoPhonePlaceholder}
                      aria-label={c.narsSingleDemoPhonePlaceholder}
                      className="nars-single-outline-btn w-full px-3 py-2.5 text-xs outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setDemoConfirmed(true)}
                      className="nars-single-cta w-full py-3 text-xs font-bold"
                    >
                      {c.narsSingleDemoConfirmBtn}
                    </button>
                    {demoConfirmed && (
                      <div className="nars-single-panel p-3 text-xs font-semibold">
                        {c.narsSingleDemoConfirmedMsg}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {activeDrawer === "cart" && cartItems.length > 0 && (
                <button
                  type="button"
                  onClick={handlePrimaryOrder}
                  className="nars-single-cta w-full py-3.5 text-xs font-bold"
                >
                  {c.narsSingleProceedCheckout}
                </button>
              )}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

export default NarsSingleScreenMotion;
