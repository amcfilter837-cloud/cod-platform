import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Flame,
  Heart,
  Search,
  Sparkles,
  Truck,
} from "lucide-react";
import { formatAmount } from "@/theme/utils/money";
import { resolveColorHex } from "@/theme/utils/showcase-mode";
import type { StoreFrontContent } from "@/theme/content/types";
import type { AtelierEditorialContent } from "@/theme/content/types/atelier-editorial-motion";
import type { QuantityBundlesConfig, ScarcityOfferConfig } from "@/theme/types";
import { arAtelierEditorialMotion, atelierEditorialContentAr } from "@/theme/content/ar/atelier-editorial-motion";
import { atelierEditorialContentEn } from "@/theme/content/en/atelier-editorial-motion";
import { atelierEditorialContentFr } from "@/theme/content/fr/atelier-editorial-motion";
import { arOffers } from "@/theme/content/ar/offers";
import { arOrderForm } from "@/theme/content/ar/order-form";
import {
  ATELIER_TRANSITION,
  ATELIER_VIEWPORT,
  createAtelierStageVariants,
} from "./atelier-editorial.motion";

export interface AtelierEditorialVariantItem {
  id: string;
  name: string;
  options: Record<string, string>;
  price: number;
  comparePrice?: number | null;
  inventory: number;
  image?: string | null;
}

export interface AtelierEditorialVariantOptionGroup {
  name: string;
  values: Array<{
    value: string;
    hexColor?: string | null;
  }>;
}

export interface AtelierEditorialOfferTier {
  id: string;
  quantity: number;
  discountPercent?: number;
  price?: number;
  label?: string;
  freeShipping?: boolean;
}

export interface AtelierEditorialPrimaryProduct {
  id: string;
  name: string;
  price: number;
  comparePrice?: number;
  images: string[];
  description?: string;
  variantOptions?: AtelierEditorialVariantOptionGroup[];
  variants?: AtelierEditorialVariantItem[];
  offers?: AtelierEditorialOfferTier[];
}

export interface AtelierEditorialCatalogItem {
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

export interface AtelierEditorialMotionProps {
  product?: AtelierEditorialPrimaryProduct | null;
  products?: AtelierEditorialCatalogItem[];
  content?: StoreFrontContent;
  atelierContent?: AtelierEditorialContent;
  locale?: "ar" | "en" | "fr";
  isRTL?: boolean;
  currency?: string;
  storeName?: string;
  homeHref?: string;
  catalogHref?: string;
  quantityBundles?: QuantityBundlesConfig | null;
  scarcityOffer?: ScarcityOfferConfig | null;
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
  { id: "ae-1", quantity: 1, discountPercent: 0 },
  { id: "ae-2", quantity: 2, discountPercent: 10 },
  { id: "ae-3", quantity: 3, discountPercent: 18 },
] as const;

type AtelierViewMode = "editorial" | "collection";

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

export const AtelierEditorialMotion: React.FC<AtelierEditorialMotionProps> = ({
  product = null,
  products = [],
  content,
  atelierContent,
  locale,
  isRTL = true,
  currency = "DZD",
  storeName = "",
  quantityBundles = null,
  scarcityOffer = null,
}) => {
  const reduceMotion = Boolean(useReducedMotion());
  const c = useMemo(
    () => ({ ...arOffers, ...arOrderForm, ...arAtelierEditorialMotion, ...content }),
    [content],
  );
  const resolvedAtelierContent = useMemo<AtelierEditorialContent>(() => {
    if (atelierContent) return atelierContent;
    if (locale === "fr") return atelierEditorialContentFr;
    if (locale === "en" || !isRTL) return atelierEditorialContentEn;
    return atelierEditorialContentAr;
  }, [atelierContent, locale, isRTL]);

  const [viewMode, setViewMode] = useState<AtelierViewMode>("editorial");
  const [activeCatalogOverride, setActiveCatalogOverride] = useState<AtelierEditorialCatalogItem | null>(null);

  const activePrimary = useMemo<AtelierEditorialPrimaryProduct | null>(() => {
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
        variantOptions: product?.variantOptions,
        variants: product?.variants,
        offers: product?.offers,
      };
    }
    if (product) return product;
    const first = products[0];
    if (!first) return null;
    const imgs = first.images && first.images.length > 0 ? first.images : first.image ? [first.image] : [];
    return {
      id: first.id,
      name: first.name,
      price: first.price,
      comparePrice: first.comparePrice,
      images: imgs,
    };
  }, [activeCatalogOverride, product, products]);

  const images = useMemo(
    () => (activePrimary?.images ?? []).filter(Boolean),
    [activePrimary],
  );

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [craftOpen, setCraftOpen] = useState(false);
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});
  const [selectedBundleIdx, setSelectedBundleIdx] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<string>("__all__");
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const raw = window.localStorage.getItem("atelier_editorial_favorites");
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === "string") : [];
    } catch {
      return [];
    }
  });
  const touchStartXRef = useRef<number | null>(null);

  const safeImageIdx = images.length > 0 ? activeImageIdx % images.length : 0;
  const activeImage = images[safeImageIdx] ?? null;

  const angleLabels = useMemo(
    () => [
      c.atelierEditorialAngleTexture,
      c.atelierEditorialAngleCraft,
      c.atelierEditorialAngleInterior,
      c.atelierEditorialAngleModel,
    ],
    [
      c.atelierEditorialAngleTexture,
      c.atelierEditorialAngleCraft,
      c.atelierEditorialAngleInterior,
      c.atelierEditorialAngleModel,
    ],
  );

  const stageVariants = useMemo(
    () => createAtelierStageVariants(reduceMotion),
    [reduceMotion],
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
          id: `ae-cfg-${qty}-${idx}`,
          quantity: qty,
          total,
          rawTotal,
          savings,
          label: tier.label?.trim() || (qty === 1 ? c.offerBuyOne : `${qty} ×`),
          badge: tier.badge?.trim() || (idx === 1 ? c.atelierEditorialBundlePopular : null),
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
          id: offer.id || `ae-offer-${idx}`,
          quantity: qty,
          total,
          rawTotal,
          savings,
          label: offer.label || (qty === 1 ? c.offerBuyOne : `${qty} ×`),
          badge: idx === 1 ? c.atelierEditorialBundlePopular : offer.freeShipping ? c.atelierEditorialBundleFreeShipping : null,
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
        badge: idx === 1 ? c.atelierEditorialBundlePopular : tier.quantity >= 2 ? c.atelierEditorialBundleFreeShipping : null,
        freeShipping: tier.quantity >= 2,
      };
    });
  }, [
    bundlesDisabled,
    unitPrice,
    quantityBundles,
    activePrimary?.offers,
    c.offerBuyOne,
    c.atelierEditorialBundlePopular,
    c.atelierEditorialBundleFreeShipping,
  ]);

  const scarcityActive = Boolean(scarcityOffer?.enabled);
  const [countdownSeconds, setCountdownSeconds] = useState<number>(() =>
    Math.max(60, (scarcityOffer?.countdownMinutes ?? 20) * 60),
  );

  useEffect(() => {
    if (!scarcityActive) return;
    const timer = window.setInterval(() => {
      setCountdownSeconds((s) => (s > 1 ? s - 1 : 60 * 15));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [scarcityActive]);

  const stepImage = (delta: number) => {
    if (images.length <= 1) return;
    setActiveImageIdx((prev) => (prev + delta + images.length) % images.length);
  };

  const handleStageKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (images.length <= 1) return;
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      stepImage(isRTL ? 1 : -1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      stepImage(isRTL ? -1 : 1);
    }
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    const startX = touchStartXRef.current;
    touchStartXRef.current = null;
    if (startX === null || images.length <= 1) return;
    const endX = e.changedTouches[0]?.clientX ?? startX;
    const dx = endX - startX;
    if (Math.abs(dx) < 36) return;
    stepImage(dx < 0 ? (isRTL ? -1 : 1) : isRTL ? 1 : -1);
  };

  const categories = useMemo(() => {
    const seen = new Map<string, string>();
    for (const p of products) {
      const slug = p.categorySlug?.trim() || p.categoryName?.trim();
      const label = p.categoryName?.trim() || p.categorySlug?.trim();
      if (slug && label && !seen.has(slug)) {
        seen.set(slug, label);
      }
    }
    return Array.from(seen.entries()).map(([slug, label]) => ({ slug, label }));
  }, [products]);

  const filteredCatalog = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      const matchesCat =
        activeCategory === "__all__" ||
        (p.categorySlug?.trim() || p.categoryName?.trim()) === activeCategory;
      const matchesSearch = !q || p.name.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [products, activeCategory, searchQuery]);

  const handleSelectOption = (groupName: string, value: string) => {
    setSelectedOptions((prev) => ({ ...prev, [groupName]: value }));
    syncOrderFormOption(groupName, value);
    if (activePrimary?.variants) {
      const target = activePrimary.variants.find((v) => v.options?.[groupName] === value && v.image);
      if (target?.image) {
        const idx = images.indexOf(target.image);
        if (idx >= 0) {
          setActiveImageIdx(idx);
        }
      }
    }
  };

  const handleSelectBundle = (idx: number, quantity: number) => {
    setSelectedBundleIdx(idx);
    syncOrderFormQuantity(quantity);
  };

  const handleScrollToOrder = () => {
    if (typeof document === "undefined") return;
    const orderEl = document.getElementById("order-section");
    if (orderEl) {
      orderEl.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
      return;
    }
    const firstProductHref = products[0]?.href;
    if (firstProductHref && typeof window !== "undefined") {
      window.location.href = firstProductHref;
    }
  };

  const toggleFavorite = (id: string) => {
    setFavoriteIds((prev) => {
      const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      if (typeof window !== "undefined") {
        try {
          window.localStorage.setItem("atelier_editorial_favorites", JSON.stringify(next));
        } catch {
          // ignore storage quota errors
        }
      }
      return next;
    });
  };

  const formatCountdown = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  if (!activePrimary && products.length === 0) {
    return null;
  }

  const showDiscountBadge = Boolean(comparePrice && comparePrice > unitPrice);
  const discountPct =
    showDiscountBadge && comparePrice ? Math.round(((comparePrice - unitPrice) / comparePrice) * 100) : 0;
  const isCurrentFavorite = Boolean(activePrimary && favoriteIds.includes(activePrimary.id));

  return (
    <section
      dir={isRTL ? "rtl" : "ltr"}
      data-template="atelier-editorial"
      data-atelier-editorial-stage="true"
      data-atelier-mode={viewMode}
      className="atelier-editorial-shell w-full max-w-full overflow-x-clip py-4 sm:py-8 touch-manipulation"
    >
      <div className="mx-auto max-w-7xl px-3 sm:px-8 space-y-6">
        {/* Editorial Magazine Header Strip */}
        <motion.header
          initial={reduceMotion ? false : { opacity: 0, y: -8 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={ATELIER_VIEWPORT}
          transition={ATELIER_TRANSITION}
          className="flex flex-wrap items-center justify-between gap-3 border-b border-current/15 pb-3"
        >
          <div className="flex items-center gap-2 min-w-0">
            <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="text-xs sm:text-sm font-semibold tracking-widest uppercase truncate">
              {storeName || resolvedAtelierContent.brandName || c.atelierEditorialEyebrow}
            </span>
          </div>

          <div className="flex items-center gap-4">
            <nav className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => setViewMode("editorial")}
                className={`${
                  viewMode === "editorial" ? "atelier-editorial-tab-active" : "atelier-editorial-tab"
                } pb-1.5 text-xs sm:text-sm font-semibold tracking-wide transition-colors`}
              >
                {c.atelierEditorialModeEditorial}
              </button>
              {products.length > 0 && (
                <button
                  type="button"
                  onClick={() => setViewMode("collection")}
                  className={`${
                    viewMode === "collection" ? "atelier-editorial-tab-active" : "atelier-editorial-tab"
                  } pb-1.5 text-xs sm:text-sm font-semibold tracking-wide transition-colors`}
                >
                  {c.atelierEditorialModeCollection}
                </button>
              )}
            </nav>

            <button
              type="button"
              onClick={() => activePrimary && toggleFavorite(activePrimary.id)}
              aria-label={c.atelierEditorialFavoriteToggleAria}
              className="inline-flex items-center gap-1.5 text-xs font-medium opacity-80 hover:opacity-100"
            >
              <Heart className={`h-4 w-4 ${isCurrentFavorite ? "fill-current" : ""}`} aria-hidden="true" />
              <span className="hidden sm:inline">{c.atelierEditorialFavoritesLabel}</span>
              {favoriteIds.length > 0 && <span>({favoriteIds.length})</span>}
            </button>
          </div>
        </motion.header>

        {/* Mode 1: Editorial Asymmetric Magazine Showcase */}
        {viewMode === "editorial" && activePrimary && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-stretch">
            {/* Left Column: Product Details, Swatches, Bundles, Craftsmanship & COD CTA */}
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={ATELIER_VIEWPORT}
              transition={ATELIER_TRANSITION}
              className="lg:col-span-5 flex flex-col justify-between gap-6 py-2 min-w-0"
            >
              <div className="space-y-5">
                {scarcityActive && (
                  <div className="atelier-editorial-badge flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-xs font-medium">
                    <span className="inline-flex items-center gap-1.5">
                      <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{c.atelierEditorialScarcityDefaultBadge}</span>
                    </span>
                    <span dir="ltr" className="font-mono">
                      {c.atelierEditorialScarcityCountdownLabel}: {formatCountdown(countdownSeconds)}
                    </span>
                  </div>
                )}

                <div className="space-y-2.5">
                  <div className="text-xs font-medium tracking-widest uppercase opacity-65">
                    {c.atelierEditorialEyebrow}
                  </div>
                  <h1 className="text-2xl sm:text-3xl font-serif font-medium tracking-tight leading-snug">
                    {activePrimary.name}
                  </h1>
                  <div className="flex flex-wrap items-baseline gap-3 pt-1">
                    <span dir="ltr" className="text-xl sm:text-2xl font-bold tracking-tight">
                      {formatAmount(unitPrice)} {currency}
                    </span>
                    {showDiscountBadge && comparePrice && (
                      <>
                        <span dir="ltr" className="text-sm line-through opacity-50">
                          {formatAmount(comparePrice)} {currency}
                        </span>
                        <span dir="ltr" className="atelier-editorial-badge px-2 py-0.5 text-xs font-semibold">
                          -{discountPct}%
                        </span>
                      </>
                    )}
                  </div>
                </div>

                {/* Variant Option Selectors (Leather Shade / Format) */}
                {activePrimary.variantOptions && activePrimary.variantOptions.length > 0 && (
                  <div className="space-y-4 border-t border-current/10 pt-4">
                    {activePrimary.variantOptions.map((group) => (
                      <div key={group.name} className="space-y-2">
                        <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider">
                          <span>
                            {group.name ||
                              (group.values.some((v) => v.hexColor)
                                ? c.atelierEditorialColorwayLabel
                                : c.atelierEditorialFormatLabel)}
                          </span>
                          <span className="opacity-70">{selectedOptions[group.name] ?? ""}</span>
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
                                  isSelected ? "atelier-editorial-pill-active" : "atelier-editorial-pill"
                                } inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium transition-all`}
                              >
                                {hex && (
                                  <span
                                    aria-hidden="true"
                                    className="h-2.5 w-2.5 rounded-full border border-current opacity-85"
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
                  <div className="space-y-2 border-t border-current/10 pt-4">
                    <div className="text-xs font-semibold uppercase tracking-wider opacity-75">
                      {c.atelierEditorialBundleTitle}
                    </div>
                    <div className="space-y-2">
                      {computedBundles.map((tier, idx) => {
                        const isSelected = selectedBundleIdx === idx;
                        return (
                          <button
                            key={tier.id}
                            type="button"
                            onClick={() => handleSelectBundle(idx, tier.quantity)}
                            className={`${
                              isSelected ? "atelier-editorial-cta" : "atelier-editorial-panel"
                            } flex w-full items-center justify-between gap-2 px-4 py-3 text-start transition-colors`}
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center">
                                {isSelected && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                              </span>
                              <span className="text-xs sm:text-sm font-medium truncate">{tier.label}</span>
                              {tier.badge && (
                                <span className="atelier-editorial-badge px-2 py-0.5 text-xs">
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
                                  {c.atelierEditorialBundleSavePrefix} {formatAmount(tier.savings)} {currency}
                                </div>
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Expandable Craftsmanship & Material Notes */}
                <div className="border-t border-b border-current/15">
                  <button
                    type="button"
                    onClick={() => setCraftOpen((prev) => !prev)}
                    aria-expanded={craftOpen}
                    className="flex w-full items-center justify-between py-3 text-xs font-semibold uppercase tracking-wider"
                  >
                    <span>{c.atelierEditorialCraftToggle}</span>
                    <ChevronDown
                      className={`h-4 w-4 transition-transform ${craftOpen ? "rotate-180" : ""}`}
                      aria-hidden="true"
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {craftOpen && (
                      <motion.div
                        initial={reduceMotion ? false : { height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={reduceMotion ? undefined : { height: 0, opacity: 0 }}
                        transition={ATELIER_TRANSITION}
                        className="overflow-hidden pb-3 space-y-2 text-xs"
                      >
                        <div className="flex justify-between gap-2">
                          <span className="opacity-65">{c.atelierEditorialCraftLeatherLabel}</span>
                          <span className="font-medium text-end">{c.atelierEditorialCraftLeatherValue}</span>
                        </div>
                        <div className="flex justify-between gap-2">
                          <span className="opacity-65">{c.atelierEditorialCraftHardwareLabel}</span>
                          <span className="font-medium text-end">{c.atelierEditorialCraftHardwareValue}</span>
                        </div>
                        <div className="flex justify-between gap-2">
                          <span className="opacity-65">{c.atelierEditorialCraftLiningLabel}</span>
                          <span className="font-medium text-end">{c.atelierEditorialCraftLiningValue}</span>
                        </div>
                        <div className="flex justify-between gap-2">
                          <span className="opacity-65">{c.atelierEditorialCraftDeliveryLabel}</span>
                          <span className="font-medium text-end">{c.atelierEditorialCraftDeliveryValue}</span>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              {/* Primary COD Acquisition CTA */}
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={handleScrollToOrder}
                  className="atelier-editorial-cta w-full py-4 px-6 text-xs sm:text-sm font-semibold uppercase tracking-widest transition-opacity hover:opacity-90"
                >
                  {c.atelierEditorialOrderCta}
                </button>
                <div className="flex items-center justify-center gap-1.5 text-xs opacity-70">
                  <Truck className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{c.atelierEditorialCodNote}</span>
                </div>
              </div>
            </motion.div>

            {/* Right Column: Oversized Editorial Product Stage (Zero Overlays, Zero Cropping) */}
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={ATELIER_VIEWPORT}
              transition={ATELIER_TRANSITION}
              className="atelier-editorial-stage lg:col-span-7 p-4 sm:p-8 flex flex-col justify-between gap-4 min-w-0"
            >
              {/* Angle Selector Tabs Above Image */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-3">
                  {(images.length > 0 ? images.slice(0, 4) : [null]).map((_, idx) => (
                    <button
                      key={`ae-angle-${idx}`}
                      type="button"
                      onClick={() => setActiveImageIdx(idx)}
                      className={`${
                        idx === safeImageIdx ? "atelier-editorial-tab-active" : "atelier-editorial-tab"
                      } pb-1 text-xs font-semibold uppercase tracking-wider transition-colors`}
                    >
                      {angleLabels[idx % angleLabels.length]}
                    </button>
                  ))}
                </div>

                {images.length > 1 && (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => stepImage(-1)}
                      aria-label={c.atelierEditorialPrevAngleAria}
                      className="atelier-editorial-pill inline-flex h-8 w-8 items-center justify-center"
                    >
                      {isRTL ? (
                        <ChevronRight className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => stepImage(1)}
                      aria-label={c.atelierEditorialNextAngleAria}
                      className="atelier-editorial-pill inline-flex h-8 w-8 items-center justify-center"
                    >
                      {isRTL ? (
                        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <ChevronRight className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                )}
              </div>

              {/* Clean Unobstructed Stage */}
              <div
                tabIndex={0}
                onKeyDown={handleStageKeyDown}
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
                className="relative flex-1 min-h-[260px] sm:min-h-[400px] lg:min-h-[480px] flex items-center justify-center overflow-hidden outline-none"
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
                      transition={ATELIER_TRANSITION}
                      className="atelier-product-image max-h-[460px] select-none"
                    />
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          </div>
        )}

        {/* Mode 2: Collection Browse, Search & Filter */}
        {viewMode === "collection" && (
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={ATELIER_TRANSITION}
            className="space-y-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg sm:text-xl font-serif font-medium">
                {c.atelierEditorialCollectionTitle}
              </h2>

              <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                <div className="relative flex-1 sm:w-64">
                  <Search
                    className="pointer-events-none absolute top-1/2 -translate-y-1/2 start-3 h-3.5 w-3.5 opacity-60"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={c.atelierEditorialSearchPlaceholder}
                    aria-label={c.atelierEditorialSearchPlaceholder}
                    className="atelier-editorial-panel w-full py-2 ps-8 pe-3 text-xs sm:text-sm outline-none"
                  />
                </div>
              </div>
            </div>

            {categories.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveCategory("__all__")}
                  className={`${
                    activeCategory === "__all__" ? "atelier-editorial-pill-active" : "atelier-editorial-pill"
                  } px-3.5 py-1 text-xs font-medium`}
                >
                  {c.atelierEditorialFilterAll}
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.slug}
                    type="button"
                    onClick={() => setActiveCategory(cat.slug)}
                    className={`${
                      activeCategory === cat.slug ? "atelier-editorial-pill-active" : "atelier-editorial-pill"
                    } px-3.5 py-1 text-xs font-medium`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            )}

            {filteredCatalog.length === 0 ? (
              <p className="py-10 text-center text-sm opacity-70">{c.atelierEditorialNoMatches}</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredCatalog.map((item) => {
                  const thumb = item.image || item.images?.[0] || null;
                  const isFav = favoriteIds.includes(item.id);
                  return (
                    <article key={item.id} className="atelier-editorial-panel p-4 flex flex-col justify-between gap-4">
                      <div className="atelier-editorial-stage h-56 w-full p-4 flex items-center justify-center overflow-hidden">
                        {thumb && (
                          <img
                            src={thumb}
                            alt={item.name}
                            className="atelier-product-image select-none"
                            loading="lazy"
                          />
                        )}
                      </div>
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="space-y-1 min-w-0">
                            <h3 className="text-sm font-medium truncate">{item.name}</h3>
                            <div dir="ltr" className="text-sm font-bold">
                              {formatAmount(item.price)} {currency}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => toggleFavorite(item.id)}
                            aria-label={c.atelierEditorialFavoriteToggleAria}
                            className="p-1.5 opacity-80 hover:opacity-100"
                          >
                            <Heart className={`h-4 w-4 ${isFav ? "fill-current" : ""}`} aria-hidden="true" />
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setActiveCatalogOverride(item);
                            setActiveImageIdx(0);
                            setViewMode("editorial");
                          }}
                          className="atelier-editorial-cta w-full py-2.5 text-xs font-semibold uppercase tracking-wider"
                        >
                          {c.atelierEditorialInspectCta}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </motion.div>
        )}
      </div>
    </section>
  );
};

export default AtelierEditorialMotion;
