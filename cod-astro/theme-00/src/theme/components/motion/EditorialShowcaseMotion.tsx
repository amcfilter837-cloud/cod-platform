import { AnimatePresence, motion, useReducedMotion, type PanInfo } from "framer-motion";
import React, { useCallback, useMemo, useState } from "react";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Flame,
  Heart,
  Layers,
  MapPin,
  Maximize2,
  PackageCheck,
  Share2,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Star,
  Truck,
  X,
  Zap,
} from "lucide-react";
import { formatAmount } from "@/theme/utils/money";
import { safeHex } from "@/theme/utils/brand";
import type { StoreFrontContent } from "@/theme/content/types";
import type { QuantityBundlesConfig, ScarcityOfferConfig } from "@/theme/types";
import { arEditorialMotion } from "@/theme/content/ar/editorial-motion";
import { arOrderForm } from "@/theme/content/ar/order-form";
import { arOffers } from "@/theme/content/ar/offers";
import {
  AmbientAuraGlow,
  EDITORIAL_SPRING,
  MICRO_SPRING,
  StaggerRevealGroup,
  StaggerRevealItem,
  TactileCtaButton,
} from "./MotionPrimitives";

export interface EditorialVariantItem {
  id: string;
  name: string;
  options: Record<string, string>;
  price: number;
  inventory: number;
  image?: string | null;
}

export interface EditorialVariantOptionGroup {
  name: string;
  values: Array<{
    value: string;
    hexColor?: string | null;
  }>;
}

export interface EditorialOfferTier {
  id: string;
  quantity: number;
  discountPercent?: number;
  price?: number;
  label?: string;
  freeShipping?: boolean;
}

export interface ProductForShowcase {
  id: string;
  name: string;
  price: number;
  comparePrice?: number;
  images: string[];
  description?: string;
  auraColorHex?: string | null;
  reviewStats?: {
    avgRating: number;
    reviewCount: number;
  } | null;
  variantOptions?: EditorialVariantOptionGroup[];
  variants?: EditorialVariantItem[];
  offers?: EditorialOfferTier[];
}

export interface EditorialShowcaseMotionProps {
  product: ProductForShowcase;
  products?: ProductForShowcase[];
  onOrder?: (product: ProductForShowcase, selections?: Record<string, string>) => void;
  content?: StoreFrontContent;
  isRTL?: boolean;
  currency?: string;
  auraColorHex?: string | null;
  quantityBundles?: QuantityBundlesConfig | null;
  scarcityOffer?: ScarcityOfferConfig | null;
  className?: string;
}

interface ComputedBundleTier {
  id: string;
  quantity: number;
  total: number;
  rawTotal: number;
  savings: number;
  savePct: number;
  label: string;
  badge: string | null;
  freeShipping: boolean;
}

const DEFAULT_BUNDLES = [
  { id: "bundle-1", quantity: 1, discountPercent: 0 },
  { id: "bundle-2", quantity: 2, discountPercent: 10 },
  { id: "bundle-3", quantity: 3, discountPercent: 20 },
] as const;

function syncOrderFormOption(groupName: string, value: string): void {
  if (typeof document === "undefined") return;
  const orderSection = document.getElementById("order-section");
  if (!orderSection) return;
  const buttons = orderSection.querySelectorAll<HTMLButtonElement>(".variant-opt");
  for (const btn of buttons) {
    if (btn.dataset.option === groupName && btn.dataset.value === value) {
      btn.click();
      break;
    }
  }
}

function syncOrderFormQuantity(quantity: number): void {
  if (typeof document === "undefined") return;
  const orderSection = document.getElementById("order-section");
  if (!orderSection) return;
  const tierTile = orderSection.querySelector<HTMLButtonElement>(`.qty-tier[data-qty="${quantity}"]`);
  if (tierTile && !tierTile.disabled) {
    tierTile.click();
    return;
  }
  const offerLabel = orderSection.querySelector<HTMLElement>(`.tier-label[data-qty="${quantity}"]`);
  if (offerLabel) {
    offerLabel.click();
    return;
  }
  const qtyInput = orderSection.querySelector<HTMLInputElement>("#qty-input");
  if (qtyInput) {
    qtyInput.value = String(quantity);
    qtyInput.dispatchEvent(new Event("input", { bubbles: true }));
    qtyInput.dispatchEvent(new Event("change", { bubbles: true }));
  }
}

export const EditorialShowcaseMotion: React.FC<EditorialShowcaseMotionProps> = ({
  product,
  products,
  onOrder,
  content,
  isRTL = true,
  currency = "DZD",
  auraColorHex,
  quantityBundles = null,
  scarcityOffer = null,
  className = "",
}) => {
  const reduceMotion = Boolean(useReducedMotion());
  const copy = useMemo(
    () => ({ ...arOffers, ...arOrderForm, ...arEditorialMotion, ...content }),
    [content],
  );

  const productList = useMemo(() => {
    if (products && products.length > 0 && product.id === products[0]?.id) return products;
    return [product];
  }, [product, products]);

  const [selectedProductIdx, setSelectedProductIdx] = useState(0);
  const activeProduct = productList[selectedProductIdx % productList.length] ?? product;

  const images = useMemo(
    () => (activeProduct.images.length > 0 ? activeProduct.images : []),
    [activeProduct.images],
  );
  const hasImages = images.length > 0;
  const hasMultipleImages = images.length > 1;

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [direction, setDirection] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});
  const [selectedBundleIdx, setSelectedBundleIdx] = useState(0);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  const safeImageIndex = hasImages ? activeImageIndex % images.length : 0;

  const optionGroups = useMemo((): EditorialVariantOptionGroup[] => {
    if (activeProduct.variantOptions && activeProduct.variantOptions.length > 0) {
      return activeProduct.variantOptions.filter((g) => g.values.length > 0);
    }
    const variants = activeProduct.variants ?? [];
    if (variants.length === 0) return [];
    const map = new Map<string, string[]>();
    for (const variant of variants) {
      for (const [k, v] of Object.entries(variant.options ?? {})) {
        if (!v) continue;
        const list = map.get(k) ?? [];
        if (!list.includes(v)) list.push(v);
        map.set(k, list);
      }
    }
    return Array.from(map.entries()).map(([name, values]) => ({
      name,
      values: values.map((value) => ({ value, hexColor: null })),
    }));
  }, [activeProduct.variantOptions, activeProduct.variants]);

  const effectiveOptions = useMemo(() => {
    const resolved: Record<string, string> = {};
    for (const group of optionGroups) {
      resolved[group.name] = selectedOptions[group.name] ?? group.values[0]?.value ?? "";
    }
    return resolved;
  }, [optionGroups, selectedOptions]);

  const matchedVariant = useMemo(() => {
    const variants = activeProduct.variants ?? [];
    if (variants.length === 0) return null;
    return (
      variants.find((v) =>
        optionGroups.every((g) => v.options?.[g.name] === effectiveOptions[g.name]),
      ) ?? variants[0] ?? null
    );
  }, [activeProduct.variants, optionGroups, effectiveOptions]);

  const unitPrice = matchedVariant?.price ?? activeProduct.price;
  const compareUnitPrice =
    activeProduct.comparePrice && activeProduct.comparePrice > unitPrice
      ? activeProduct.comparePrice
      : null;

  const bundlesDisabled = quantityBundles?.enabled === false;

  const bundleTiers = useMemo((): ComputedBundleTier[] => {
    if (bundlesDisabled) {
      return [
        {
          id: "single",
          quantity: 1,
          total: unitPrice,
          rawTotal: unitPrice,
          savings: 0,
          savePct: 0,
          label: copy.editorialBundleSingle,
          badge: null,
          freeShipping: false,
        },
      ];
    }

    if (quantityBundles?.enabled === true && Array.isArray(quantityBundles.tiers) && quantityBundles.tiers.length > 0) {
      const valid = quantityBundles.tiers.filter((t) => Number.isFinite(t.qty) && t.qty >= 1);
      const normalized =
        valid.length > 0 && !valid.some((t) => Math.floor(t.qty) === 1)
          ? [{ qty: 1, label: copy.offerBuyOne, discountType: "fixed" as const, discountValue: 0, freeShipping: false }, ...valid]
          : valid;

      if (normalized.length > 0) {
        return normalized.map((tier, idx) => {
          const qty = Math.max(1, Math.floor(tier.qty));
          const rawTotal = unitPrice * qty;
          const dVal = typeof tier.discountValue === "number" && Number.isFinite(tier.discountValue) ? tier.discountValue : 0;
          let total = rawTotal;
          if (tier.discountType === "percent" && dVal > 0) {
            total = Math.max(0, Math.round(rawTotal * (1 - dVal / 100)));
          } else if (tier.discountType === "fixed" && dVal > 0) {
            total = Math.max(0, rawTotal - dVal);
          } else if (tier.discountType === "price" && dVal >= 0 && tier.discountValue !== undefined) {
            total = Math.max(0, dVal);
          }
          const savings = Math.max(0, rawTotal - total);
          const savePct = rawTotal > 0 ? Math.round((savings / rawTotal) * 100) : 0;
          const fallbackLabel =
            qty === 1
              ? copy.editorialBundleSingle
              : qty === 2
                ? copy.editorialBundleDouble
                : copy.editorialBundleTriple;
          return {
            id: `qb-${qty}-${idx}`,
            quantity: qty,
            total,
            rawTotal,
            savings,
            savePct,
            label: tier.label?.trim() || fallbackLabel,
            badge: tier.badge?.trim() || null,
            freeShipping: Boolean(tier.freeShipping),
          };
        });
      }
    }

    if (activeProduct.offers && activeProduct.offers.length > 0) {
      const baseEntry: ComputedBundleTier = {
        id: "tier-base",
        quantity: 1,
        total: unitPrice,
        rawTotal: unitPrice,
        savings: 0,
        savePct: 0,
        label: copy.editorialBundleSingle,
        badge: null,
        freeShipping: false,
      };
      const mapped = activeProduct.offers.slice(0, 3).map((offer, idx) => {
        const qty = Math.max(1, offer.quantity);
        const rawTotal = unitPrice * qty;
        const total =
          typeof offer.price === "number"
            ? offer.price
            : Math.round(rawTotal * (1 - (offer.discountPercent ?? 0) / 100));
        const savings = Math.max(0, rawTotal - total);
        const savePct = rawTotal > 0 ? Math.round((savings / rawTotal) * 100) : 0;
        return {
          id: offer.id || `tier-${idx}`,
          quantity: qty,
          total,
          rawTotal,
          savings,
          savePct,
          label:
            offer.label ||
            (qty === 1
              ? copy.editorialBundleSingle
              : qty === 2
                ? copy.editorialBundleDouble
                : copy.editorialBundleTriple),
          badge: idx === 0 ? copy.editorialBundlePopular : idx === 1 ? copy.editorialBundleBestValue : null,
          freeShipping: Boolean(offer.freeShipping),
        };
      });
      return mapped.some((m) => m.quantity === 1) ? mapped : [baseEntry, ...mapped];
    }

    if (quantityBundles === null) {
      return [
        {
          id: DEFAULT_BUNDLES[0].id,
          quantity: 1,
          total: unitPrice,
          rawTotal: unitPrice,
          savings: 0,
          savePct: 0,
          label: copy.editorialBundleSingle,
          badge: null,
          freeShipping: false,
        },
      ];
    }

    return DEFAULT_BUNDLES.map((b, idx) => {
      const rawTotal = unitPrice * b.quantity;
      const total = Math.round(rawTotal * (1 - b.discountPercent / 100));
      const savings = Math.max(0, rawTotal - total);
      return {
        id: b.id,
        quantity: b.quantity,
        total,
        rawTotal,
        savings,
        savePct: b.discountPercent,
        label:
          b.quantity === 1
            ? copy.editorialBundleSingle
            : b.quantity === 2
              ? copy.editorialBundleDouble
              : copy.editorialBundleTriple,
        badge: idx === 1 ? copy.editorialBundlePopular : idx === 2 ? copy.editorialBundleBestValue : null,
        freeShipping: false,
      };
    });
  }, [activeProduct.offers, bundlesDisabled, copy, quantityBundles, unitPrice]);

  const showBundleSelector = !bundlesDisabled && bundleTiers.length > 1;
  const activeTier = bundleTiers[selectedBundleIdx % bundleTiers.length] ?? bundleTiers[0]!;
  const totalSavings =
    activeTier.savings +
    (compareUnitPrice ? (compareUnitPrice - unitPrice) * activeTier.quantity : 0);

  const stepImage = useCallback(
    (delta: 1 | -1) => {
      if (!hasMultipleImages) {
        setIsZoomed((prev) => !prev);
        return;
      }
      setDirection(delta);
      setActiveImageIndex((prev) => (prev + delta + images.length) % images.length);
    },
    [hasMultipleImages, images.length],
  );

  const handleDragEnd = useCallback(
    (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
      if (!hasMultipleImages) return;
      if (Math.abs(info.offset.x) > 36) {
        const rawDir: 1 | -1 = info.offset.x < 0 ? 1 : -1;
        stepImage(isRTL ? ((rawDir * -1) as 1 | -1) : rawDir);
      }
    },
    [hasMultipleImages, isRTL, stepImage],
  );

  const handleVariantSelect = useCallback(
    (groupName: string, value: string, valueIdx: number) => {
      setSelectedOptions((prev) => ({ ...prev, [groupName]: value }));
      syncOrderFormOption(groupName, value);
      if (hasMultipleImages) {
        const nextIdx = valueIdx % images.length;
        setDirection(nextIdx > safeImageIndex ? 1 : -1);
        setActiveImageIndex(nextIdx);
      }
    },
    [hasMultipleImages, images.length, safeImageIndex],
  );

  const handleBundleSelect = useCallback(
    (idx: number, qty: number) => {
      setSelectedBundleIdx(idx);
      syncOrderFormQuantity(qty);
    },
    [],
  );

  const handleOrderClick = useCallback(() => {
    for (const [optName, optValue] of Object.entries(effectiveOptions)) {
      if (optValue) syncOrderFormOption(optName, optValue);
    }
    syncOrderFormQuantity(activeTier.quantity);

    if (onOrder) {
      onOrder(activeProduct, effectiveOptions);
      return;
    }
    const target = document.getElementById("order-section") ?? document.getElementById("order-section-wrapper");
    target?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    window.setTimeout(
      () => document.getElementById("f-name")?.focus(),
      reduceMotion ? 0 : 380,
    );
  }, [onOrder, activeProduct, effectiveOptions, activeTier.quantity, reduceMotion]);

  const slideVariants = {
    enter: (dir: number) =>
      reduceMotion
        ? { opacity: 0 }
        : { x: (isRTL ? -dir : dir) > 0 ? 120 : -120, opacity: 0, scale: 0.97 },
    center: { zIndex: 1, x: 0, opacity: 1, scale: 1 },
    exit: (dir: number) =>
      reduceMotion
        ? { opacity: 0 }
        : { zIndex: 0, x: (isRTL ? -dir : dir) < 0 ? 120 : -120, opacity: 0, scale: 0.97 },
  };

  const specs = [
    { icon: ShieldCheck, label: copy.editorialSpec1Label, value: copy.editorialSpec1Value },
    { icon: Truck, label: copy.editorialSpec2Label, value: copy.editorialSpec2Value },
    { icon: PackageCheck, label: copy.editorialSpec3Label, value: copy.editorialSpec3Value },
    { icon: Sparkles, label: copy.editorialSpec4Label, value: copy.editorialSpec4Value },
  ];

  const benefitCards = [
    { icon: Zap, title: copy.lpBenefit1Title, desc: copy.lpBenefit1Desc },
    { icon: Layers, title: copy.lpBenefit2Title, desc: copy.lpBenefit2Desc },
    { icon: MapPin, title: copy.lpBenefit3Title, desc: copy.lpBenefit3Desc },
  ];

  const comparisonRows = [
    { label: copy.editorialCompareRow1Label, us: copy.editorialCompareRow1Us, others: copy.editorialCompareRow1Others },
    { label: copy.editorialCompareRow2Label, us: copy.editorialCompareRow2Us, others: copy.editorialCompareRow2Others },
    { label: copy.editorialCompareRow3Label, us: copy.editorialCompareRow3Us, others: copy.editorialCompareRow3Others },
  ];

  const sampleReviews = [
    { author: copy.editorialReview1Author, wilaya: copy.editorialReview1Wilaya, text: copy.editorialReview1Text },
    { author: copy.editorialReview2Author, wilaya: copy.editorialReview2Wilaya, text: copy.editorialReview2Text },
    { author: copy.editorialReview3Author, wilaya: copy.editorialReview3Wilaya, text: copy.editorialReview3Text },
  ];

  const faqs = [
    { q: copy.editorialFaq1Q, a: copy.editorialFaq1A },
    { q: copy.editorialFaq2Q, a: copy.editorialFaq2A },
    { q: copy.editorialFaq3Q, a: copy.editorialFaq3A },
  ];

  const resolvedAura = auraColorHex ?? activeProduct.auraColorHex;
  const realStats =
    activeProduct.reviewStats && activeProduct.reviewStats.reviewCount > 0
      ? activeProduct.reviewStats
      : null;
  const showScarcity = scarcityOffer?.enabled === true;
  const scarcityLabel = scarcityOffer?.label?.trim() || copy.lpScarcityDefaultLabel;

  return (
    <section
      dir={isRTL ? "rtl" : "ltr"}
      className={`editorial-showcase-root mx-auto max-w-6xl px-3.5 py-4 sm:px-4 sm:py-6 ${className}`}
    >
      <div className="editorial-card border p-4 shadow-sm sm:p-7">
        {productList.length > 1 && (
          <div className="mb-5 flex flex-wrap items-center gap-2 border-b border-border pb-4">
            {productList.slice(0, 6).map((item, idx) => {
              const isSelected = idx === selectedProductIdx % productList.length;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setSelectedProductIdx(idx);
                    setActiveImageIndex(0);
                    setIsZoomed(false);
                  }}
                  className={`relative min-h-11 rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                    isSelected ? "editorial-pill-fg" : "text-muted hover:text-ink"
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="editorial-product-tab"
                      transition={MICRO_SPRING}
                      className="editorial-pill-bg absolute inset-0 rounded-full"
                    />
                  )}
                  <span className="relative z-10">{item.name}</span>
                </button>
              );
            })}
          </div>
        )}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start lg:gap-9">
          <div className="lg:col-span-6">
            <div className="editorial-stage relative aspect-square overflow-hidden border">
              <AmbientAuraGlow colorHex={resolvedAura} />

              {hasImages ? (
                <AnimatePresence initial={false} custom={direction} mode="wait">
                  <motion.div
                    key={`${activeProduct.id}-${safeImageIndex}`}
                    custom={direction}
                    variants={slideVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={reduceMotion ? { duration: 0.1 } : EDITORIAL_SPRING}
                    drag={hasMultipleImages ? "x" : false}
                    dragConstraints={{ left: 0, right: 0 }}
                    dragElastic={0.18}
                    onDragEnd={handleDragEnd}
                    onClick={() => setIsZoomed((prev) => !prev)}
                    className="relative z-10 flex h-full w-full cursor-pointer items-center justify-center p-4 sm:p-6 select-none"
                  >
                    <motion.img
                      src={images[safeImageIndex]}
                      alt={activeProduct.name}
                      draggable={false}
                      loading="eager"
                      fetchPriority={safeImageIndex === 0 ? "high" : "auto"}
                      decoding="async"
                      animate={{ scale: isZoomed ? 1.2 : 1 }}
                      transition={EDITORIAL_SPRING}
                      className="h-full w-full object-contain will-change-transform"
                    />
                  </motion.div>
                </AnimatePresence>
              ) : (
                <div className="relative z-10 flex h-full w-full items-center justify-center p-6">
                  <PackageCheck size={44} className="opacity-35" />
                </div>
              )}

              {hasImages && (
                <div className="pointer-events-none absolute inset-x-3 top-3 z-20 flex items-center justify-between">
                  <span className="editorial-counter rounded-full px-3 py-1 text-xs font-semibold" dir="ltr">
                    {safeImageIndex + 1} / {images.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsZoomed((prev) => !prev)}
                    aria-label={content?.editorialZoomAria ?? copy.editorialZoomAria}
                    className="pointer-events-auto flex h-11 w-11 items-center justify-center rounded-full border border-border bg-bg/90 text-ink shadow-sm backdrop-blur-sm transition-transform hover:scale-105"
                  >
                    <Maximize2 size={16} />
                  </button>
                </div>
              )}

              {hasMultipleImages && (
                <div className="pointer-events-none absolute inset-x-3 top-1/2 z-20 flex -translate-y-1/2 items-center justify-between">
                  <button
                    type="button"
                    onClick={() => stepImage(-1)}
                    aria-label={content?.editorialPrevAria ?? copy.editorialPrevAria}
                    className="pointer-events-auto flex h-11 w-11 items-center justify-center rounded-full border border-border bg-bg/90 text-ink shadow-sm backdrop-blur-sm transition-transform hover:scale-105"
                  >
                    {isRTL ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
                  </button>
                  <button
                    type="button"
                    onClick={() => stepImage(1)}
                    aria-label={content?.editorialNextAria ?? copy.editorialNextAria}
                    className="pointer-events-auto flex h-11 w-11 items-center justify-center rounded-full border border-border bg-bg/90 text-ink shadow-sm backdrop-blur-sm transition-transform hover:scale-105"
                  >
                    {isRTL ? <ChevronLeft size={18} /> : <ChevronRight size={18} />}
                  </button>
                </div>
              )}

              {hasImages && (
                <div className="pointer-events-none absolute inset-x-0 bottom-3 z-20 flex justify-center">
                  <span className="rounded-full bg-bg/85 px-3 py-1 text-xs font-medium text-muted backdrop-blur-sm">
                    {hasMultipleImages ? copy.editorialSwipeHint : isZoomed ? copy.editorialZoomActive : copy.editorialZoomAria}
                  </span>
                </div>
              )}
            </div>

            {hasMultipleImages && (
              <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
                {images.map((img, idx) => {
                  const activeThumb = idx === safeImageIndex;
                  return (
                    <button
                      key={`${img}-${idx}`}
                      type="button"
                      onClick={() => {
                        setDirection(idx > safeImageIndex ? 1 : -1);
                        setActiveImageIndex(idx);
                      }}
                      className="editorial-thumb relative h-16 w-16 shrink-0 overflow-hidden border bg-surface p-1"
                    >
                      <img src={img} alt={activeProduct.name} className="h-full w-full object-contain" />
                      {activeThumb && (
                        <motion.span
                          layoutId="editorial-active-thumb"
                          transition={MICRO_SPRING}
                          className="editorial-thumb-ring pointer-events-none absolute inset-0"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="lg:col-span-6 space-y-4 sm:space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="editorial-stock-badge inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold">
                <Zap size={12} />
                {copy.editorialBadgeAvailable}
              </span>
              <span className="editorial-guarantee-badge inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold">
                <ShieldCheck size={12} />
                {copy.editorialBadgeGuarantee}
              </span>
              {realStats && (
                <span className="editorial-rating-pill inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-bold" dir="ltr">
                  <Star size={12} className="fill-current" />
                  <span>{realStats.avgRating.toFixed(1)}</span>
                  <span className="opacity-75">({realStats.reviewCount})</span>
                </span>
              )}
            </div>

            <h1 className="editorial-title font-extrabold leading-tight">{activeProduct.name}</h1>

            <div className="editorial-price-box flex flex-wrap items-baseline gap-2.5 border p-3.5 sm:p-4">
              <motion.span
                key={activeTier.total}
                initial={reduceMotion ? false : { opacity: 0.65, y: -3 }}
                animate={{ opacity: 1, y: 0 }}
                transition={MICRO_SPRING}
                dir="ltr"
                className="editorial-price num font-black"
              >
                {formatAmount(activeTier.total)} {currency}
              </motion.span>
              {(compareUnitPrice || activeTier.savings > 0) && (
                <span dir="ltr" className="editorial-compare num line-through">
                  {formatAmount((compareUnitPrice ?? unitPrice) * activeTier.quantity)} {currency}
                </span>
              )}
              <AnimatePresence mode="wait">
                {totalSavings > 0 && (
                  <motion.span
                    key={totalSavings}
                    initial={reduceMotion ? false : { opacity: 0, scale: 0.92 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.92 }}
                    transition={MICRO_SPRING}
                    className="editorial-stock-badge inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold"
                  >
                    <span>{copy.editorialSavingsLabel}:</span>
                    <span dir="ltr" className="num">{formatAmount(totalSavings)} {currency}</span>
                  </motion.span>
                )}
              </AnimatePresence>
              {activeTier.freeShipping && (
                <span className="editorial-stock-badge inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold">
                  <Truck size={12} />
                  <span>{copy.offerFreeShippingBadge}</span>
                </span>
              )}
            </div>

            {showScarcity && (
              <div className="editorial-scarcity-strip flex items-center justify-between gap-2 border px-3.5 py-2.5 text-xs font-bold">
                <span className="inline-flex items-center gap-1.5">
                  <Flame size={14} className="editorial-accent-icon shrink-0" />
                  <span>{scarcityLabel}</span>
                </span>
                {typeof scarcityOffer?.stockLeft === "number" && scarcityOffer.stockLeft > 0 && (
                  <span dir="ltr" className="num rounded-full border px-2.5 py-0.5">
                    {scarcityOffer.stockLeft}
                  </span>
                )}
              </div>
            )}

            {activeProduct.description && (
              <p className="editorial-desc line-clamp-3 leading-relaxed">{activeProduct.description}</p>
            )}

            {optionGroups.length > 0 && (
              <div className="space-y-3">
                {optionGroups.map((group) => (
                  <div key={group.name} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-muted">{group.name}</span>
                      <strong className="editorial-selected-val font-bold">
                        {effectiveOptions[group.name]}
                      </strong>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {group.values.map((item, valIdx) => {
                        const isSelected = effectiveOptions[group.name] === item.value;
                        const swatchHex = item.hexColor ? safeHex(item.hexColor, "") : "";
                        return (
                          <button
                            key={item.value}
                            type="button"
                            onClick={() => handleVariantSelect(group.name, item.value, valIdx)}
                            aria-pressed={isSelected}
                            className={`editorial-opt-btn relative inline-flex min-h-11 min-w-11 items-center justify-center gap-2 border px-3.5 py-2 text-xs font-semibold transition-colors ${
                              isSelected ? "editorial-pill-fg" : "bg-bg text-ink"
                            }`}
                          >
                            {isSelected && (
                              <motion.span
                                layoutId={`editorial-variant-pill-${group.name}`}
                                transition={MICRO_SPRING}
                                className="editorial-pill-bg absolute inset-0"
                              />
                            )}
                            {swatchHex && (
                              <span
                                className="editorial-swatch relative z-10 h-4 w-4 shrink-0 rounded-full border"
                                style={{ backgroundColor: swatchHex }}
                              />
                            )}
                            <span className="relative z-10">{item.value}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {showBundleSelector && (
              <div className="space-y-2">
                <span className="block text-xs font-bold text-muted">{copy.editorialBundleTitle}</span>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {bundleTiers.map((tier, idx) => {
                    const isSelected = idx === selectedBundleIdx % bundleTiers.length;
                    return (
                      <button
                        key={tier.id}
                        type="button"
                        onClick={() => handleBundleSelect(idx, tier.quantity)}
                        aria-pressed={isSelected}
                        className={`editorial-bundle-btn relative flex min-h-14 flex-col items-start justify-between border p-3 text-start transition-colors ${
                          isSelected ? "editorial-pill-fg" : "bg-bg text-ink"
                        }`}
                      >
                        {isSelected && (
                          <motion.span
                            layoutId="editorial-bundle-pill"
                            transition={MICRO_SPRING}
                            className="editorial-pill-bg absolute inset-0"
                          />
                        )}
                        <span className="relative z-10 flex w-full flex-wrap items-center justify-between gap-1 text-xs font-bold">
                          <span>{tier.label}</span>
                          {tier.badge && (
                            <span className="editorial-bundle-tag rounded-full px-2 py-0.5">
                              {tier.badge}
                            </span>
                          )}
                        </span>
                        <span className="relative z-10 mt-1.5 flex w-full flex-wrap items-baseline justify-between gap-1">
                          <span dir="ltr" className="num text-sm font-extrabold">
                            {formatAmount(tier.total)} {currency}
                          </span>
                          {tier.savePct > 0 && (
                            <span dir="ltr" className="num text-xs font-bold opacity-90">
                              -{tier.savePct}%
                            </span>
                          )}
                        </span>
                        {tier.freeShipping && (
                          <span className="relative z-10 mt-1 inline-flex items-center gap-1 text-xs font-bold">
                            <Truck size={11} />
                            <span>{copy.offerFreeShippingBadge}</span>
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="flex items-center gap-2.5 pt-1">
              <TactileCtaButton
                type="button"
                onClick={handleOrderClick}
                className="editorial-cta-btn flex min-h-14 flex-1 cursor-pointer items-center justify-center gap-2.5 px-5 py-3.5 text-base font-extrabold shadow-md"
              >
                <ShoppingCart size={20} className="shrink-0" />
                <span>{copy.lpHeroOrderCta || copy.editorialOrderCta}</span>
              </TactileCtaButton>

              <button
                type="button"
                onClick={() => setIsWishlisted((prev) => !prev)}
                aria-label={content?.editorialFavoriteAria ?? copy.editorialFavoriteAria}
                className="editorial-icon-action flex h-14 w-14 shrink-0 items-center justify-center border bg-bg text-muted transition-colors hover:text-ink"
              >
                <Heart size={20} className={isWishlisted ? "editorial-accent-icon fill-current" : ""} />
              </button>

              <button
                type="button"
                onClick={() => {
                  if (typeof navigator !== "undefined" && navigator.share) {
                    navigator.share({ title: activeProduct.name, url: window.location.href }).catch(() => {});
                  } else if (typeof navigator !== "undefined" && navigator.clipboard) {
                    navigator.clipboard.writeText(window.location.href).catch(() => {});
                  }
                }}
                aria-label={content?.editorialShareAria ?? copy.editorialShareAria}
                className="editorial-icon-action flex h-14 w-14 shrink-0 items-center justify-center border bg-bg text-muted transition-colors hover:text-ink"
              >
                <Share2 size={20} />
              </button>
            </div>

            <StaggerRevealGroup className="grid grid-cols-2 gap-2.5 border-t border-border pt-4">
              {[
                copy.editorialTrustDelivery,
                copy.editorialTrustCod,
                copy.editorialTrustWarranty,
                copy.editorialTrustSupport,
              ].map((label) => (
                <StaggerRevealItem
                  key={label}
                  className="flex items-center gap-2 text-xs font-semibold text-muted"
                >
                  <span className="editorial-dot h-2 w-2 shrink-0 rounded-full" />
                  <span>{label}</span>
                </StaggerRevealItem>
              ))}
            </StaggerRevealGroup>
          </div>
        </div>

        <div className="mt-9 border-t border-border pt-7">
          <div className="mb-4 space-y-1">
            <span className="editorial-eyebrow inline-block text-xs font-bold uppercase tracking-wider">
              {copy.lpStoryEyebrow}
            </span>
            <h2 className="editorial-sec-heading font-extrabold">{copy.lpStoryTitle}</h2>
          </div>

          <StaggerRevealGroup className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
            <StaggerRevealItem className="editorial-subcard border p-4 sm:p-5">
              <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-bold text-muted">
                <AlertCircle size={13} />
                <span>{copy.lpStoryProblemBadge}</span>
              </div>
              <h3 className="text-sm font-extrabold text-ink sm:text-base">{copy.lpStoryProblemTitle}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-muted sm:text-sm">{copy.lpStoryProblemDesc}</p>
            </StaggerRevealItem>

            <StaggerRevealItem className="editorial-subcard editorial-solution-card border p-4 sm:p-5">
              <div className="editorial-stock-badge mb-2 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold">
                <CheckCircle2 size={13} />
                <span>{copy.lpStorySolutionBadge}</span>
              </div>
              <h3 className="text-sm font-extrabold text-ink sm:text-base">{copy.lpStorySolutionTitle}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-muted sm:text-sm">{copy.lpStorySolutionDesc}</p>
            </StaggerRevealItem>
          </StaggerRevealGroup>

          <StaggerRevealGroup className="mt-3.5 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {benefitCards.map((b) => {
              const BenefitIcon = b.icon;
              return (
                <StaggerRevealItem key={b.title} className="editorial-subcard border p-4">
                  <BenefitIcon size={18} className="editorial-accent-icon mb-2" />
                  <h3 className="text-sm font-bold text-ink">{b.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-muted">{b.desc}</p>
                </StaggerRevealItem>
              );
            })}
          </StaggerRevealGroup>
        </div>

        <div className="mt-8 border-t border-border pt-7">
          <h2 className="editorial-sec-heading mb-4 font-extrabold">{copy.editorialSpecsTitle}</h2>
          <StaggerRevealGroup className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {specs.map((spec) => {
              const IconComp = spec.icon;
              return (
                <StaggerRevealItem
                  key={spec.label}
                  className="editorial-subcard border p-4"
                >
                  <IconComp size={20} className="editorial-accent-icon mb-2" />
                  <p className="text-xs font-semibold text-muted">{spec.label}</p>
                  <p className="mt-0.5 text-sm font-bold text-ink">{spec.value}</p>
                </StaggerRevealItem>
              );
            })}
          </StaggerRevealGroup>
        </div>

        <div className="mt-8 border-t border-border pt-7">
          <h2 className="editorial-sec-heading mb-4 font-extrabold">{copy.editorialCompareTitle}</h2>
          <StaggerRevealGroup className="editorial-subcard overflow-hidden border">
            <div className="grid grid-cols-3 px-3.5 py-3 text-xs font-bold text-muted sm:px-4">
              <span />
              <span className="text-center text-ink">{copy.editorialCompareUs}</span>
              <span className="text-center">{copy.editorialCompareOthers}</span>
            </div>
            {comparisonRows.map((row) => (
              <StaggerRevealItem
                key={row.label}
                className="grid grid-cols-3 items-center gap-2 border-t border-border px-3.5 py-3 text-xs sm:px-4 sm:text-sm"
              >
                <span className="font-bold text-ink">{row.label}</span>
                <span className="flex items-center justify-center gap-1 font-semibold text-ink text-center">
                  <Check size={14} className="editorial-check-icon shrink-0" />
                  <span>{row.us}</span>
                </span>
                <span className="flex items-center justify-center gap-1 text-muted text-center">
                  <X size={14} className="shrink-0 opacity-60" />
                  <span>{row.others}</span>
                </span>
              </StaggerRevealItem>
            ))}
          </StaggerRevealGroup>
        </div>

        {realStats && sampleReviews.length > 0 && (
          <div className="mt-8 border-t border-border pt-7">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h2 className="editorial-sec-heading font-extrabold">{copy.editorialReviewsTitle}</h2>
              <span className="editorial-stock-badge inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold" dir="ltr">
                <Star size={13} className="fill-current" />
                <span>{realStats.avgRating.toFixed(1)}</span>
                <span>({realStats.reviewCount})</span>
                <span>· {copy.editorialReviewVerified}</span>
              </span>
            </div>
          </div>
        )}

        <div className="mt-8 border-t border-border pt-7">
          <h2 className="editorial-sec-heading mb-4 font-extrabold">{copy.editorialFaqTitle}</h2>
          <StaggerRevealGroup className="space-y-2.5">
            {faqs.map((faq, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <StaggerRevealItem key={faq.q} className="editorial-subcard overflow-hidden border">
                  <button
                    type="button"
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="flex min-h-12 w-full items-center justify-between gap-3 px-4 py-3.5 text-start text-sm font-bold text-ink"
                  >
                    <span>{faq.q}</span>
                    <motion.span
                      animate={{ rotate: isOpen ? 180 : 0 }}
                      transition={MICRO_SPRING}
                      className="shrink-0"
                    >
                      <ChevronDown size={16} />
                    </motion.span>
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={reduceMotion ? { opacity: 1 } : { height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={reduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                        transition={EDITORIAL_SPRING}
                        className="overflow-hidden"
                      >
                        <p className="border-t border-border px-4 py-3 text-xs leading-relaxed text-muted sm:text-sm">
                          {faq.a}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </StaggerRevealItem>
              );
            })}
          </StaggerRevealGroup>
        </div>
      </div>

      <style>{`
        .editorial-card {
          background: var(--niche-surface, var(--clr-motion-editorial-bg));
          border-color: var(--niche-border, var(--clr-border));
          border-radius: var(--niche-radius, var(--radius-panel));
          color: var(--niche-ink, var(--clr-motion-editorial-ink));
        }
        .editorial-stage {
          background: var(--niche-bg, var(--clr-motion-editorial-surface));
          border-color: var(--niche-border, var(--clr-border));
          border-radius: var(--niche-radius, var(--radius-media));
        }
        .editorial-thumb,
        .editorial-opt-btn,
        .editorial-bundle-btn,
        .editorial-icon-action,
        .editorial-price-box,
        .editorial-scarcity-strip,
        .editorial-subcard {
          border-color: var(--niche-border, var(--clr-border));
          border-radius: var(--niche-radius, var(--radius-input));
        }
        .editorial-subcard {
          background: var(--niche-bg, var(--clr-surface));
        }
        .editorial-solution-card {
          border-color: var(--niche-accent, var(--clr-primary));
        }
        .editorial-price-box,
        .editorial-scarcity-strip {
          background: var(--niche-bg, var(--clr-plate));
        }
        .editorial-counter {
          background: var(--clr-motion-editorial-counter-bg);
          color: var(--clr-on-primary);
        }
        .editorial-pill-bg,
        .editorial-cta-btn {
          background: var(--niche-accent, var(--clr-primary));
          border-radius: var(--niche-radius, var(--radius-btn));
        }
        .editorial-pill-fg,
        .editorial-cta-btn {
          color: var(--niche-accent-fg, var(--clr-on-primary));
        }
        .editorial-bundle-tag {
          background: color-mix(in oklab, var(--niche-surface, var(--clr-surface)) 22%, transparent);
          font-size: var(--text-2xs);
        }
        .editorial-thumb-ring {
          border: 2px solid var(--niche-accent, var(--clr-primary));
          border-radius: var(--niche-radius, var(--radius-input));
        }
        .editorial-swatch {
          border-color: var(--niche-border, var(--clr-border));
        }
        .editorial-stock-badge {
          background: var(--clr-motion-editorial-stock-bg);
          color: var(--clr-motion-editorial-stock-ink);
        }
        .editorial-guarantee-badge {
          background: var(--clr-motion-editorial-guarantee-bg);
          color: var(--clr-motion-editorial-guarantee-ink);
        }
        .editorial-rating-pill {
          border-color: var(--niche-border, var(--clr-border));
          background: var(--niche-bg, var(--clr-plate));
          color: var(--niche-ink, var(--clr-ink));
        }
        .editorial-dot {
          background: var(--niche-accent, var(--clr-motion-editorial-stock-ink));
        }
        .editorial-check-icon,
        .editorial-accent-icon,
        .editorial-eyebrow,
        .editorial-selected-val {
          color: var(--niche-accent, var(--clr-primary));
        }
        .editorial-title {
          font-family: var(--font-heading);
          font-size: clamp(var(--text-xl), 4vw, var(--text-3xl));
          color: var(--niche-ink, var(--clr-motion-editorial-ink));
        }
        .editorial-sec-heading {
          font-family: var(--font-heading);
          font-size: var(--text-xl);
          color: var(--niche-ink, var(--clr-ink));
        }
        .editorial-price {
          font-family: var(--font-heading);
          font-size: clamp(var(--text-2xl), 4.5vw, var(--text-3xl));
          color: var(--niche-ink, var(--clr-motion-editorial-ink));
        }
        .editorial-compare {
          font-size: var(--text-lg);
          color: var(--niche-muted, var(--clr-motion-editorial-compare));
        }
        .editorial-desc {
          font-size: var(--text-sm);
          color: var(--niche-muted, var(--clr-motion-editorial-text));
        }
      `}</style>
    </section>
  );
};

export default EditorialShowcaseMotion;
