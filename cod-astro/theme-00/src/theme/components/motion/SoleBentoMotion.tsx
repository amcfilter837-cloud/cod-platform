import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Flame,
  Heart,
  Maximize2,
  Search,
  ShoppingBag,
  Sparkles,
  Star,
  Truck,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { formatAmount } from "@/theme/utils/money";
import { resolveColorHex } from "@/theme/utils/showcase-mode";
import type { StoreFrontContent } from "@/theme/content/types";
import type { SoleBentoContent } from "@/theme/content/types/sole-bento-motion";
import type { QuantityBundlesConfig, ScarcityOfferConfig } from "@/theme/types";
import { arSoleBentoMotion, soleBentoContentAr } from "@/theme/content/ar/sole-bento-motion";
import { soleBentoContentEn } from "@/theme/content/en/sole-bento-motion";
import { soleBentoContentFr } from "@/theme/content/fr/sole-bento-motion";
import { arOffers } from "@/theme/content/ar/offers";
import { arOrderForm } from "@/theme/content/ar/order-form";
import {
  SOLE_TRANSITION,
  SOLE_VIEWPORT,
  createSoleStageVariants,
} from "./sole-bento.motion";

export interface SoleBentoVariantItem {
  id: string;
  name: string;
  options: Record<string, string>;
  price: number;
  comparePrice?: number | null;
  inventory: number;
  image?: string | null;
}

export interface SoleBentoVariantOptionGroup {
  name: string;
  values: Array<{
    value: string;
    hexColor?: string | null;
  }>;
}

export interface SoleBentoOfferTier {
  id: string;
  quantity: number;
  discountPercent?: number;
  price?: number;
  label?: string;
  freeShipping?: boolean;
}

export interface SoleBentoPrimaryProduct {
  id: string;
  name: string;
  price: number;
  comparePrice?: number;
  images: string[];
  description?: string;
  reviewStats?: {
    avgRating: number;
    reviewCount: number;
  } | null;
  variantOptions?: SoleBentoVariantOptionGroup[];
  variants?: SoleBentoVariantItem[];
  offers?: SoleBentoOfferTier[];
}

export interface SoleBentoCatalogItem {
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

export interface SoleBentoMotionProps {
  product?: SoleBentoPrimaryProduct | null;
  products?: SoleBentoCatalogItem[];
  content?: StoreFrontContent;
  soleContent?: SoleBentoContent;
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
  { id: "sb-1", quantity: 1, discountPercent: 0 },
  { id: "sb-2", quantity: 2, discountPercent: 12 },
  { id: "sb-3", quantity: 3, discountPercent: 20 },
] as const;

const BENTO_SPRING = {
  type: "spring",
  stiffness: 260,
  damping: 28,
  mass: 0.9,
} as const;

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

export const SoleBentoMotion: React.FC<SoleBentoMotionProps> = ({
  product = null,
  products = [],
  content,
  soleContent,
  locale,
  isRTL = true,
  currency = "DZD",
  storeName = "",
  quantityBundles = null,
  scarcityOffer = null,
}) => {
  const reduceMotion = Boolean(useReducedMotion());
  const c = useMemo(
    () => ({ ...arOffers, ...arOrderForm, ...arSoleBentoMotion, ...content }),
    [content],
  );
  const resolvedSoleContent = useMemo<SoleBentoContent>(() => {
    if (soleContent) return soleContent;
    if (locale === "fr") return soleBentoContentFr;
    if (locale === "en" || !isRTL) return soleBentoContentEn;
    return soleBentoContentAr;
  }, [soleContent, locale, isRTL]);

  const [activeCatalogOverride, setActiveCatalogOverride] = useState<SoleBentoCatalogItem | null>(null);

  const activePrimary = useMemo<SoleBentoPrimaryProduct | null>(() => {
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
        reviewStats: product?.reviewStats,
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
  const [isMacroZoom, setIsMacroZoom] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [specsOpen, setSpecsOpen] = useState(false);
  const [reviewsOpen, setReviewsOpen] = useState(false);
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});
  const [selectedBundleIdx, setSelectedBundleIdx] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<string>("__all__");
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const raw = window.localStorage.getItem("sole_bento_favorites");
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
      c.soleBentoAngleSide,
      c.soleBentoAngleThreeQuarter,
      c.soleBentoAngleHeel,
      c.soleBentoAngleMacro,
    ],
    [
      c.soleBentoAngleSide,
      c.soleBentoAngleThreeQuarter,
      c.soleBentoAngleHeel,
      c.soleBentoAngleMacro,
    ],
  );

  const stageVariants = useMemo(
    () => createSoleStageVariants(reduceMotion),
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
          id: `sb-cfg-${qty}-${idx}`,
          quantity: qty,
          total,
          rawTotal,
          savings,
          label: tier.label?.trim() || (qty === 1 ? c.offerBuyOne : `${qty} ×`),
          badge: tier.badge?.trim() || (idx === 1 ? c.soleBentoBundlePopular : null),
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
          id: offer.id || `sb-offer-${idx}`,
          quantity: qty,
          total,
          rawTotal,
          savings,
          label: offer.label || (qty === 1 ? c.offerBuyOne : `${qty} ×`),
          badge: idx === 1 ? c.soleBentoBundlePopular : offer.freeShipping ? c.soleBentoBundleFreeShipping : null,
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
        badge: idx === 1 ? c.soleBentoBundlePopular : tier.quantity >= 2 ? c.soleBentoBundleFreeShipping : null,
        freeShipping: tier.quantity >= 2,
      };
    });
  }, [
    bundlesDisabled,
    unitPrice,
    quantityBundles,
    activePrimary?.offers,
    c.offerBuyOne,
    c.soleBentoBundlePopular,
    c.soleBentoBundleFreeShipping,
  ]);

  const scarcityActive = Boolean(scarcityOffer?.enabled);
  const [countdownSeconds, setCountdownSeconds] = useState<number>(() =>
    Math.max(60, (scarcityOffer?.countdownMinutes ?? 18) * 60),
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
          window.localStorage.setItem("sole_bento_favorites", JSON.stringify(next));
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
  const ratingValue = activePrimary?.reviewStats?.avgRating
    ? activePrimary.reviewStats.avgRating.toFixed(1)
    : "4.9";
  const reviewCountValue = activePrimary?.reviewStats?.reviewCount ?? 42;
  const isCurrentFavorite = Boolean(activePrimary && favoriteIds.includes(activePrimary.id));

  return (
    <section
      dir={isRTL ? "rtl" : "ltr"}
      data-template="sole-bento"
      data-sole-bento-stage="true"
      className="w-full max-w-full overflow-x-clip py-4 sm:py-6 touch-manipulation"
    >
      <div className="mx-auto max-w-7xl px-3 sm:px-6 space-y-4">
        {/* Compact Top Bento Navigation */}
        <motion.header
          initial={reduceMotion ? false : { opacity: 0, y: -10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={SOLE_VIEWPORT}
          transition={SOLE_TRANSITION}
          className="sole-bento-card flex flex-wrap items-center justify-between gap-2.5 px-3.5 py-2.5 sm:px-5"
        >
          <div className="flex items-center gap-2 min-w-0">
            <span className="inline-flex items-center gap-1.5 font-bold tracking-tight truncate">
              <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{storeName || resolvedSoleContent.brandName || c.soleBentoEyebrow}</span>
            </span>
          </div>

          <div className="flex items-center gap-2 flex-1 justify-end max-w-md">
            {products.length > 1 && (
              <div className="relative flex-1 min-w-0 max-w-xs">
                <Search
                  className="pointer-events-none absolute top-1/2 -translate-y-1/2 start-3 h-3.5 w-3.5 opacity-60"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={c.soleBentoNavSearchPlaceholder}
                  aria-label={c.soleBentoNavSearchPlaceholder}
                  className="sole-bento-pill w-full py-1.5 ps-8 pe-3 text-xs sm:text-sm outline-none"
                />
              </div>
            )}

            <button
              type="button"
              onClick={() => activePrimary && toggleFavorite(activePrimary.id)}
              aria-label={c.soleBentoFavoriteToggleAria}
              className={`sole-bento-pill inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium transition-opacity hover:opacity-85 ${
                isCurrentFavorite ? "sole-bento-pill-active" : ""
              }`}
            >
              <Heart className={`h-3.5 w-3.5 ${isCurrentFavorite ? "fill-current" : ""}`} aria-hidden="true" />
              <span className="hidden sm:inline">{c.soleBentoNavFavoritesLabel}</span>
              {favoriteIds.length > 0 && <span>({favoriteIds.length})</span>}
            </button>

            <button
              type="button"
              onClick={handleScrollToOrder}
              className="sole-bento-pill-active inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold transition-opacity hover:opacity-90"
            >
              <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{c.soleBentoNavOrderBtn}</span>
            </button>
          </div>
        </motion.header>

        {/* Asymmetric Single-Screen Bento Grid */}
        {activePrimary && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
            {/* Left Bento Card: Product Info, Variants, Bundles, Specs, Reviews & COD CTA */}
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={SOLE_VIEWPORT}
              transition={SOLE_TRANSITION}
              className="sole-bento-card lg:col-span-5 p-4 sm:p-6 flex flex-col justify-between gap-4 min-w-0"
            >
              <div className="space-y-4">
                {scarcityActive && (
                  <div className="sole-bento-stone-chip flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-xs font-semibold">
                    <span className="inline-flex items-center gap-1.5">
                      <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{c.soleBentoScarcityDefaultBadge}</span>
                    </span>
                    <span dir="ltr" className="font-mono">
                      {c.soleBentoScarcityCountdownLabel}: {formatCountdown(countdownSeconds)}
                    </span>
                  </div>
                )}

                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="sole-bento-stone-chip px-2.5 py-1 text-xs font-semibold tracking-wide">
                      {c.soleBentoEyebrow}
                    </span>
                    <button
                      type="button"
                      onClick={() => setReviewsOpen(true)}
                      className="sole-bento-pill inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium hover:opacity-80"
                    >
                      <Star className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                      <span dir="ltr">{ratingValue}</span>
                      <span>({reviewCountValue})</span>
                      <span className="hidden sm:inline">• {c.soleBentoReviewsTrigger}</span>
                    </button>
                  </div>

                  <h1 className="text-xl sm:text-2xl font-bold tracking-tight leading-tight">
                    {activePrimary.name}
                  </h1>

                  <div className="flex flex-wrap items-baseline gap-2.5">
                    <span dir="ltr" className="text-xl sm:text-2xl font-extrabold">
                      {formatAmount(unitPrice)} {currency}
                    </span>
                    {showDiscountBadge && comparePrice && (
                      <>
                        <span dir="ltr" className="text-sm line-through opacity-55">
                          {formatAmount(comparePrice)} {currency}
                        </span>
                        <span dir="ltr" className="sole-bento-pill-active px-2 py-0.5 text-xs font-bold">
                          -{discountPct}%
                        </span>
                      </>
                    )}
                  </div>
                </div>

                {/* Colorway Thumbnails (if images > 1) */}
                {images.length > 1 && (
                  <div className="space-y-1.5">
                    <div className="text-xs font-semibold opacity-75">{c.soleBentoColorwayLabel}</div>
                    <div className="flex flex-wrap items-center gap-2">
                      {images.slice(0, 5).map((imgUrl, idx) => (
                        <button
                          key={`${imgUrl}-${idx}`}
                          type="button"
                          onClick={() => {
                            setActiveImageIdx(idx);
                          }}
                          aria-label={angleLabels[idx % angleLabels.length] ?? c.soleBentoAngleSide}
                          className={`sole-bento-stone-chip h-12 w-12 overflow-hidden p-1 transition-transform ${
                            idx === safeImageIdx ? "ring-2 ring-current scale-105" : "opacity-75 hover:opacity-100"
                          }`}
                        >
                          <img
                            src={imgUrl}
                            alt={activePrimary.name}
                            className="h-full w-full object-contain"
                            loading="lazy"
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Variant Option Selectors (Size / Colorway) */}
                {activePrimary.variantOptions && activePrimary.variantOptions.length > 0 && (
                  <div className="space-y-3">
                    {activePrimary.variantOptions.map((group) => (
                      <div key={group.name} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs font-semibold">
                          <span>{group.name || c.soleBentoSizeLabel}</span>
                          <span className="opacity-70">{selectedOptions[group.name] ?? ""}</span>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {group.values.map((val) => {
                            const isSelected = selectedOptions[group.name] === val.value;
                            const hex = val.hexColor || resolveColorHex(val.value, val.hexColor ?? "");
                            return (
                              <button
                                key={val.value}
                                type="button"
                                onClick={() => handleSelectOption(group.name, val.value)}
                                className={`${
                                  isSelected ? "sole-bento-pill-active" : "sole-bento-pill"
                                } inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold transition-all`}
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
                  <div className="space-y-2">
                    <div className="text-xs font-semibold opacity-75">{c.soleBentoBundleTitle}</div>
                    <div className="grid grid-cols-1 gap-2">
                      {computedBundles.map((tier, idx) => {
                        const isSelected = selectedBundleIdx === idx;
                        return (
                          <button
                            key={tier.id}
                            type="button"
                            onClick={() => handleSelectBundle(idx, tier.quantity)}
                            className={`${
                              isSelected ? "sole-bento-pill-active" : "sole-bento-stone-chip"
                            } flex items-center justify-between gap-2 px-3.5 py-2.5 text-start transition-all`}
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center">
                                {isSelected && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                              </span>
                              <span className="text-xs sm:text-sm font-semibold truncate">{tier.label}</span>
                              {tier.badge && (
                                <span className="sole-bento-pill px-2 py-0.5 text-xs font-semibold">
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
                                  {c.soleBentoBundleSavePrefix} {formatAmount(tier.savings)} {currency}
                                </div>
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Expandable Technical Specs */}
                <div className="sole-bento-stone-chip overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setSpecsOpen((prev) => !prev)}
                    aria-expanded={specsOpen}
                    className="flex w-full items-center justify-between px-3.5 py-2.5 text-xs font-semibold"
                  >
                    <span>{c.soleBentoSpecsToggle}</span>
                    <ChevronDown
                      className={`h-4 w-4 transition-transform ${specsOpen ? "rotate-180" : ""}`}
                      aria-hidden="true"
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {specsOpen && (
                      <motion.div
                        initial={reduceMotion ? false : { height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={reduceMotion ? undefined : { height: 0, opacity: 0 }}
                        transition={BENTO_SPRING}
                        className="overflow-hidden border-t border-current/10 px-3.5 py-2.5 space-y-1.5 text-xs"
                      >
                        <div className="flex justify-between gap-2">
                          <span className="opacity-70">{c.soleBentoSpecUpperLabel}</span>
                          <span className="font-medium text-end">{c.soleBentoSpecUpperValue}</span>
                        </div>
                        <div className="flex justify-between gap-2">
                          <span className="opacity-70">{c.soleBentoSpecSoleLabel}</span>
                          <span className="font-medium text-end">{c.soleBentoSpecSoleValue}</span>
                        </div>
                        <div className="flex justify-between gap-2">
                          <span className="opacity-70">{c.soleBentoSpecWeightLabel}</span>
                          <span className="font-medium text-end">{c.soleBentoSpecWeightValue}</span>
                        </div>
                        <div className="flex justify-between gap-2">
                          <span className="opacity-70">{c.soleBentoSpecOriginLabel}</span>
                          <span className="font-medium text-end">{c.soleBentoSpecOriginValue}</span>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              {/* Primary COD CTA */}
              <div className="space-y-2 pt-1">
                <button
                  type="button"
                  onClick={handleScrollToOrder}
                  className="sole-bento-cta w-full py-3.5 px-5 text-sm font-bold tracking-tight transition-opacity hover:opacity-90"
                >
                  {c.soleBentoOrderCta}
                </button>
                <div className="flex items-center justify-center gap-1.5 text-xs opacity-75">
                  <Truck className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{c.soleBentoCodBadge}</span>
                </div>
              </div>
            </motion.div>

            {/* Giant Right Product Viewer: Sharp, Uncropped, Angle Tabs, Macro Zoom & Fullscreen */}
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={SOLE_VIEWPORT}
              transition={SOLE_TRANSITION}
              className="sole-bento-viewer lg:col-span-7 p-4 sm:p-6 flex flex-col justify-between gap-4 min-w-0"
            >
              {/* Viewer Controls Bar (Above Image — zero text overlay on photo) */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  {(images.length > 0 ? images.slice(0, 4) : [null]).map((_, idx) => (
                    <button
                      key={`angle-${idx}`}
                      type="button"
                      onClick={() => {
                        setActiveImageIdx(idx);
                      }}
                      className={`${
                        idx === safeImageIdx ? "sole-bento-pill-active" : "sole-bento-pill"
                      } px-3 py-1 text-xs font-semibold transition-all`}
                    >
                      {angleLabels[idx % angleLabels.length]}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setIsMacroZoom((prev) => !prev)}
                    aria-pressed={isMacroZoom}
                    className={`${
                      isMacroZoom ? "sole-bento-pill-active" : "sole-bento-pill"
                    } inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium`}
                  >
                    {isMacroZoom ? (
                      <ZoomOut className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span className="hidden sm:inline">
                      {isMacroZoom ? c.soleBentoMacroZoomOff : c.soleBentoMacroZoomOn}
                    </span>
                  </button>

                  {activeImage && (
                    <button
                      type="button"
                      onClick={() => setIsFullscreen(true)}
                      aria-label={c.soleBentoFullscreenOpen}
                      className="sole-bento-pill inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium"
                    >
                      <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span className="hidden sm:inline">{c.soleBentoFullscreenOpen}</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Clean Unobstructed Stage */}
              <div
                tabIndex={0}
                onKeyDown={handleStageKeyDown}
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
                className="relative flex-1 min-h-[260px] sm:min-h-[380px] lg:min-h-[460px] flex items-center justify-center overflow-hidden outline-none"
              >
                <AnimatePresence mode="wait" initial={false}>
                  {activeImage && (
                    <motion.img
                      key={`${activeImage}-${safeImageIdx}-${activePrimary.id}`}
                      src={activeImage}
                      alt={activePrimary.name}
                      variants={stageVariants}
                      initial="initial"
                      animate={isMacroZoom ? { opacity: 1, scale: 1.45, y: 0 } : "animate"}
                      exit="exit"
                      transition={SOLE_TRANSITION}
                      className="sole-product-image max-h-[420px] select-none"
                    />
                  )}
                </AnimatePresence>
              </div>

              {/* Bottom Stage Navigation Bar */}
              {images.length > 1 && (
                <div className="flex items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => stepImage(-1)}
                    aria-label={c.soleBentoPrevAngleAria}
                    className="sole-bento-pill inline-flex h-9 w-9 items-center justify-center"
                  >
                    {isRTL ? (
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                  <div className="flex items-center gap-1.5">
                    {images.map((_, idx) => (
                      <button
                        key={`dot-${idx}`}
                        type="button"
                        onClick={() => {
                          setActiveImageIdx(idx);
                        }}
                        aria-label={angleLabels[idx % angleLabels.length]}
                        className={`h-2 rounded-full transition-all ${
                          idx === safeImageIdx ? "sole-bento-pill-active w-6" : "sole-bento-pill w-2 opacity-60"
                        }`}
                      />
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => stepImage(1)}
                    aria-label={c.soleBentoNextAngleAria}
                    className="sole-bento-pill inline-flex h-9 w-9 items-center justify-center"
                  >
                    {isRTL ? (
                      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              )}
            </motion.div>
          </div>
        )}

        {/* Bottom Horizontal Model Carousel with Category Tabs */}
        {products.length > 1 && (
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={SOLE_VIEWPORT}
            transition={SOLE_TRANSITION}
            className="sole-bento-card p-4 sm:p-5 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm sm:text-base font-bold">{c.soleBentoCarouselTitle}</h2>
              {categories.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setActiveCategory("__all__")}
                    className={`${
                      activeCategory === "__all__" ? "sole-bento-pill-active" : "sole-bento-pill"
                    } px-3 py-1 text-xs font-semibold`}
                  >
                    {c.soleBentoFilterAll}
                  </button>
                  {categories.map((cat) => (
                    <button
                      key={cat.slug}
                      type="button"
                      onClick={() => setActiveCategory(cat.slug)}
                      className={`${
                        activeCategory === cat.slug ? "sole-bento-pill-active" : "sole-bento-pill"
                      } px-3 py-1 text-xs font-semibold`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {filteredCatalog.length === 0 ? (
              <p className="py-4 text-center text-xs opacity-70">{c.soleBentoNoMatches}</p>
            ) : (
              <div className="sole-bento-carousel-track flex gap-3 overflow-x-auto pb-1">
                {filteredCatalog.map((item) => {
                  const thumb = item.image || item.images?.[0] || null;
                  const isActive = activePrimary?.id === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setActiveCatalogOverride(item);
                        setActiveImageIdx(0);
                        setIsMacroZoom(false);
                      }}
                      className={`${
                        isActive ? "sole-bento-pill-active" : "sole-bento-stone-chip"
                      } flex-none w-44 sm:w-52 p-3 text-start transition-transform hover:-translate-y-0.5 space-y-2`}
                    >
                      <div className="sole-bento-card h-24 w-full overflow-hidden p-2 flex items-center justify-center">
                        {thumb && (
                          <img
                            src={thumb}
                            alt={item.name}
                            className="h-full w-full object-contain"
                            loading="lazy"
                          />
                        )}
                      </div>
                      <div className="space-y-0.5">
                        <div className="text-xs font-bold truncate">{item.name}</div>
                        <div dir="ltr" className="text-xs font-semibold opacity-80">
                          {formatAmount(item.price)} {currency}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </motion.div>
        )}
      </div>

      {/* Fullscreen Viewer Modal */}
      <AnimatePresence>
        {isFullscreen && activeImage && activePrimary && (
          <motion.div
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduceMotion ? undefined : { opacity: 0 }}
            className="fixed inset-0 z-50 flex flex-col justify-between p-4 sm:p-8 backdrop-blur-md bg-black/80 text-white"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm font-bold truncate">{activePrimary.name}</span>
              <button
                type="button"
                onClick={() => setIsFullscreen(false)}
                aria-label={c.soleBentoFullscreenClose}
                className="sole-bento-pill inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold"
              >
                <X className="h-4 w-4" aria-hidden="true" />
                <span>{c.soleBentoFullscreenClose}</span>
              </button>
            </div>
            <div className="flex-1 flex items-center justify-center overflow-hidden py-4">
              <img
                src={activeImage}
                alt={activePrimary.name}
                className="max-h-full max-w-full object-contain"
              />
            </div>
            {images.length > 1 && (
              <div className="flex items-center justify-center gap-2">
                {images.slice(0, 4).map((_, idx) => (
                  <button
                    key={`fs-angle-${idx}`}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    className={`${
                      idx === safeImageIdx ? "sole-bento-pill-active" : "sole-bento-pill"
                    } px-3 py-1 text-xs font-semibold`}
                  >
                    {angleLabels[idx % angleLabels.length]}
                  </button>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Customer Reviews Drawer / Panel */}
      <AnimatePresence>
        {reviewsOpen && (
          <motion.div
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduceMotion ? undefined : { opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-3 sm:p-6 bg-black/45 backdrop-blur-xs"
          >
            <motion.div
              initial={reduceMotion ? false : { y: 24, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={reduceMotion ? undefined : { y: 24, opacity: 0 }}
              transition={BENTO_SPRING}
              className="sole-bento-card w-full max-w-lg p-5 space-y-4"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-bold">{c.soleBentoReviewsDrawerTitle}</h3>
                <button
                  type="button"
                  onClick={() => setReviewsOpen(false)}
                  aria-label={c.soleBentoReviewsCloseAria}
                  className="sole-bento-pill inline-flex h-8 w-8 items-center justify-center"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <div className="sole-bento-stone-chip p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Star className="h-5 w-5 fill-current" aria-hidden="true" />
                  <span dir="ltr" className="text-xl font-extrabold">
                    {ratingValue}
                  </span>
                </div>
                <span className="text-xs opacity-80">
                  {reviewCountValue} {c.soleBentoRatingLabel}
                </span>
              </div>
              <p className="text-xs opacity-75">{c.soleBentoReviewsEmpty}</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

export default SoleBentoMotion;
