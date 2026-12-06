import { AnimatePresence, motion, useReducedMotion, type PanInfo } from "framer-motion";
import React, { useCallback, useMemo, useState } from "react";
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Heart,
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
import type { StoreFrontContent } from "@/theme/content/types";
import { arEditorialMotion } from "@/theme/content/ar/editorial-motion";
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

export interface EditorialOfferTier {
  id: string;
  quantity: number;
  discountPercent?: number;
  price?: number;
  label?: string;
}

export interface ProductForShowcase {
  id: string;
  name: string;
  price: number;
  comparePrice?: number;
  images: string[];
  description?: string;
  auraColorHex?: string | null;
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
  className?: string;
}

const DEFAULT_BUNDLES = [
  { id: "bundle-1", quantity: 1, discountPercent: 0 },
  { id: "bundle-2", quantity: 2, discountPercent: 10 },
  { id: "bundle-3", quantity: 3, discountPercent: 20 },
] as const;

export const EditorialShowcaseMotion: React.FC<EditorialShowcaseMotionProps> = ({
  product,
  products,
  onOrder,
  content,
  isRTL = true,
  currency = "DZD",
  auraColorHex,
  className = "",
}) => {
  const reduceMotion = Boolean(useReducedMotion());
  const copy = useMemo(() => ({ ...arEditorialMotion, ...content }), [content]);

  const productList = useMemo(() => {
    if (products && products.length > 0) return products;
    return [product];
  }, [product, products]);

  const [selectedProductIdx, setSelectedProductIdx] = useState(0);
  const activeProduct = productList[selectedProductIdx % productList.length] ?? product;

  const images = useMemo(
    () => (activeProduct.images.length > 0 ? activeProduct.images : ["/placeholder.png"]),
    [activeProduct.images],
  );
  const hasMultipleImages = images.length > 1;

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [direction, setDirection] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});
  const [selectedBundleIdx, setSelectedBundleIdx] = useState(0);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  const safeImageIndex = activeImageIndex % images.length;

  const optionGroups = useMemo(() => {
    const variants = activeProduct.variants ?? [];
    if (variants.length === 0) return [] as Array<{ name: string; values: string[] }>;
    const map = new Map<string, string[]>();
    for (const variant of variants) {
      for (const [k, v] of Object.entries(variant.options ?? {})) {
        if (!v) continue;
        const list = map.get(k) ?? [];
        if (!list.includes(v)) list.push(v);
        map.set(k, list);
      }
    }
    return Array.from(map.entries()).map(([name, values]) => ({ name, values }));
  }, [activeProduct.variants]);

  const effectiveOptions = useMemo(() => {
    const resolved: Record<string, string> = {};
    for (const group of optionGroups) {
      resolved[group.name] = selectedOptions[group.name] ?? group.values[0] ?? "";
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
  const compareUnitPrice = activeProduct.comparePrice && activeProduct.comparePrice > unitPrice
    ? activeProduct.comparePrice
    : null;

  const bundleTiers = useMemo(() => {
    if (activeProduct.offers && activeProduct.offers.length > 0) {
      return activeProduct.offers.slice(0, 3).map((offer, idx) => {
        const qty = Math.max(1, offer.quantity);
        const full = unitPrice * qty;
        const total = typeof offer.price === "number"
          ? offer.price
          : Math.round(full * (1 - (offer.discountPercent ?? 0) / 100));
        const savings = Math.max(0, full - total);
        return {
          id: offer.id || `tier-${idx}`,
          quantity: qty,
          total,
          savings,
          label: offer.label || (qty === 1 ? copy.editorialBundleSingle : qty === 2 ? copy.editorialBundleDouble : copy.editorialBundleTriple),
          badge: idx === 1 ? copy.editorialBundlePopular : idx === 2 ? copy.editorialBundleBestValue : null,
        };
      });
    }
    return DEFAULT_BUNDLES.map((b, idx) => {
      const full = unitPrice * b.quantity;
      const total = Math.round(full * (1 - b.discountPercent / 100));
      const savings = Math.max(0, full - total);
      return {
        id: b.id,
        quantity: b.quantity,
        total,
        savings,
        label: b.quantity === 1 ? copy.editorialBundleSingle : b.quantity === 2 ? copy.editorialBundleDouble : copy.editorialBundleTriple,
        badge: idx === 1 ? copy.editorialBundlePopular : idx === 2 ? copy.editorialBundleBestValue : null,
      };
    });
  }, [activeProduct.offers, unitPrice, copy]);

  const activeTier = bundleTiers[selectedBundleIdx % bundleTiers.length] ?? bundleTiers[0]!;
  const totalSavings = activeTier.savings + (compareUnitPrice ? (compareUnitPrice - unitPrice) * activeTier.quantity : 0);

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
      if (hasMultipleImages) {
        const nextIdx = valueIdx % images.length;
        setDirection(nextIdx > safeImageIndex ? 1 : -1);
        setActiveImageIndex(nextIdx);
      }
    },
    [hasMultipleImages, images.length, safeImageIndex],
  );

  const handleOrderClick = useCallback(() => {
    if (onOrder) {
      onOrder(activeProduct, effectiveOptions);
      return;
    }
    document.getElementById("order-section")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [onOrder, activeProduct, effectiveOptions]);

  const slideVariants = {
    enter: (dir: number) =>
      reduceMotion
        ? { opacity: 0 }
        : { x: (isRTL ? -dir : dir) > 0 ? 140 : -140, opacity: 0, scale: 0.96 },
    center: { zIndex: 1, x: 0, opacity: 1, scale: 1 },
    exit: (dir: number) =>
      reduceMotion
        ? { opacity: 0 }
        : { zIndex: 0, x: (isRTL ? -dir : dir) < 0 ? 140 : -140, opacity: 0, scale: 0.96 },
  };

  const specs = [
    { icon: ShieldCheck, label: copy.editorialSpec1Label, value: copy.editorialSpec1Value },
    { icon: Truck, label: copy.editorialSpec2Label, value: copy.editorialSpec2Value },
    { icon: PackageCheck, label: copy.editorialSpec3Label, value: copy.editorialSpec3Value },
    { icon: Sparkles, label: copy.editorialSpec4Label, value: copy.editorialSpec4Value },
  ];

  const comparisonRows = [
    { label: copy.editorialCompareRow1Label, us: copy.editorialCompareRow1Us, others: copy.editorialCompareRow1Others },
    { label: copy.editorialCompareRow2Label, us: copy.editorialCompareRow2Us, others: copy.editorialCompareRow2Others },
    { label: copy.editorialCompareRow3Label, us: copy.editorialCompareRow3Us, others: copy.editorialCompareRow3Others },
  ];

  const reviews = [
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

  return (
    <section
      dir={isRTL ? "rtl" : "ltr"}
      className={`editorial-showcase-root mx-auto max-w-6xl px-4 py-6 ${className}`}
    >
      <div className="editorial-card rounded-3xl border border-border p-4 sm:p-8 shadow-sm">
        {/* Optional product switcher when multiple catalog items are provided */}
        {productList.length > 1 && (
          <div className="mb-6 flex flex-wrap items-center gap-2 border-b border-border pb-4">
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
                  className={`relative rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    isSelected ? "text-white" : "text-muted hover:text-ink"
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

        {/* Hero Product Stage + Controls */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Stage Media */}
          <div className="lg:col-span-6">
            <div className="editorial-stage relative aspect-square overflow-hidden rounded-2xl border border-border">
              <AmbientAuraGlow colorHex={resolvedAura} />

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
                  className="relative z-10 flex h-full w-full cursor-pointer items-center justify-center p-6 select-none"
                >
                  <motion.img
                    src={images[safeImageIndex]}
                    alt={activeProduct.name}
                    draggable={false}
                    loading="eager"
                    fetchPriority={safeImageIndex === 0 ? "high" : "auto"}
                    decoding="async"
                    animate={
                      reduceMotion
                        ? { scale: isZoomed ? 1.2 : 1, y: 0 }
                        : isZoomed
                          ? { scale: 1.24, y: 0 }
                          : { scale: 1, y: [0, -6, 0] }
                    }
                    transition={
                      isZoomed || reduceMotion
                        ? EDITORIAL_SPRING
                        : {
                            scale: EDITORIAL_SPRING,
                            y: { duration: 4.2, repeat: Infinity, ease: "easeInOut" },
                          }
                    }
                    className="h-full w-full object-contain will-change-transform"
                  />
                </motion.div>
              </AnimatePresence>

              {/* Stage Controls */}
              <div className="pointer-events-none absolute inset-x-3 top-3 z-20 flex items-center justify-between">
                <span className="editorial-counter rounded-full px-3 py-1 text-xs font-semibold text-white">
                  {safeImageIndex + 1} / {images.length}
                </span>
                <button
                  type="button"
                  onClick={() => setIsZoomed((prev) => !prev)}
                  aria-label={copy.editorialZoomAria}
                  className="pointer-events-auto flex h-10 w-10 items-center justify-center rounded-full border border-border bg-bg/90 text-ink shadow-sm backdrop-blur-sm transition-transform hover:scale-105"
                >
                  <Maximize2 size={16} />
                </button>
              </div>

              {hasMultipleImages && (
                <div className="pointer-events-none absolute inset-x-3 top-1/2 z-20 flex -translate-y-1/2 items-center justify-between">
                  <button
                    type="button"
                    onClick={() => stepImage(-1)}
                    aria-label={copy.editorialPrevAria}
                    className="pointer-events-auto flex h-10 w-10 items-center justify-center rounded-full border border-border bg-bg/90 text-ink shadow-sm backdrop-blur-sm transition-transform hover:scale-105"
                  >
                    {isRTL ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
                  </button>
                  <button
                    type="button"
                    onClick={() => stepImage(1)}
                    aria-label={copy.editorialNextAria}
                    className="pointer-events-auto flex h-10 w-10 items-center justify-center rounded-full border border-border bg-bg/90 text-ink shadow-sm backdrop-blur-sm transition-transform hover:scale-105"
                  >
                    {isRTL ? <ChevronLeft size={18} /> : <ChevronRight size={18} />}
                  </button>
                </div>
              )}

              <div className="pointer-events-none absolute inset-x-0 bottom-3 z-20 flex justify-center">
                <span className="rounded-full bg-bg/85 px-3 py-1 text-xs font-medium text-muted backdrop-blur-sm">
                  {hasMultipleImages ? copy.editorialSwipeHint : isZoomed ? copy.editorialZoomActive : copy.editorialZoomAria}
                </span>
              </div>
            </div>

            {hasMultipleImages && (
              <div className="mt-3 flex gap-2.5 overflow-x-auto pb-1">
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
                      className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-border bg-surface p-1"
                    >
                      <img src={img} alt="" className="h-full w-full object-contain" />
                      {activeThumb && (
                        <motion.span
                          layoutId="editorial-active-thumb"
                          transition={MICRO_SPRING}
                          className="editorial-thumb-ring pointer-events-none absolute inset-0 rounded-xl"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Info, Shared-Element Variant & Bundle Pills, Live Savings, CTA */}
          <div className="lg:col-span-6 space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="editorial-stock-badge inline-flex items-center gap-1 rounded-lg px-3 py-1 text-xs font-bold">
                <Zap size={12} />
                {copy.editorialBadgeAvailable}
              </span>
              <span className="editorial-guarantee-badge inline-flex items-center gap-1 rounded-lg px-3 py-1 text-xs font-bold">
                <ShieldCheck size={12} />
                {copy.editorialBadgeGuarantee}
              </span>
            </div>

            <h1 className="editorial-title font-black leading-tight">{activeProduct.name}</h1>

            <div className="flex flex-wrap items-baseline gap-3">
              <motion.span
                key={activeTier.total}
                initial={reduceMotion ? false : { opacity: 0.6, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={MICRO_SPRING}
                className="editorial-price font-extrabold"
              >
                {formatAmount(activeTier.total)} {currency}
              </motion.span>
              {compareUnitPrice && (
                <span className="editorial-compare line-through">
                  {formatAmount(compareUnitPrice * activeTier.quantity)} {currency}
                </span>
              )}
              <AnimatePresence mode="wait">
                {totalSavings > 0 && (
                  <motion.span
                    key={totalSavings}
                    initial={reduceMotion ? false : { opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={MICRO_SPRING}
                    className="editorial-stock-badge inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold"
                  >
                    {copy.editorialSavingsLabel}: {formatAmount(totalSavings)} {currency}
                  </motion.span>
                )}
              </AnimatePresence>
            </div>

            {activeProduct.description && (
              <p className="editorial-desc leading-relaxed">{activeProduct.description}</p>
            )}

            {/* Shared-Element layoutId Variant Pills */}
            {optionGroups.length > 0 && (
              <div className="space-y-3">
                {optionGroups.map((group) => (
                  <div key={group.name} className="space-y-1.5">
                    <span className="block text-xs font-bold text-muted">{group.name}</span>
                    <div className="flex flex-wrap gap-2">
                      {group.values.map((val, valIdx) => {
                        const isSelected = effectiveOptions[group.name] === val;
                        return (
                          <button
                            key={val}
                            type="button"
                            onClick={() => handleVariantSelect(group.name, val, valIdx)}
                            className={`relative rounded-xl border border-border px-3.5 py-2 text-xs font-semibold transition-colors ${
                              isSelected ? "text-white" : "bg-bg text-ink"
                            }`}
                          >
                            {isSelected && (
                              <motion.span
                                layoutId={`editorial-variant-pill-${group.name}`}
                                transition={MICRO_SPRING}
                                className="editorial-pill-bg absolute inset-0 rounded-xl"
                              />
                            )}
                            <span className="relative z-10">{val}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Shared-Element layoutId Bundle Tiers */}
            <div className="space-y-2">
              <span className="block text-xs font-bold text-muted">{copy.editorialBundleTitle}</span>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                {bundleTiers.map((tier, idx) => {
                  const isSelected = idx === selectedBundleIdx % bundleTiers.length;
                  return (
                    <button
                      key={tier.id}
                      type="button"
                      onClick={() => setSelectedBundleIdx(idx)}
                      className={`relative flex flex-col items-start rounded-2xl border border-border p-3 text-start transition-colors ${
                        isSelected ? "text-white" : "bg-bg text-ink"
                      }`}
                    >
                      {isSelected && (
                        <motion.span
                          layoutId="editorial-bundle-pill"
                          transition={MICRO_SPRING}
                          className="editorial-pill-bg absolute inset-0 rounded-2xl"
                        />
                      )}
                      <span className="relative z-10 flex w-full items-center justify-between gap-1 text-xs font-bold">
                        <span>{tier.label}</span>
                        {tier.badge && (
                          <span className="rounded-full bg-bg/20 px-2 py-0.5 text-[10px]">
                            {tier.badge}
                          </span>
                        )}
                      </span>
                      <span className="relative z-10 mt-1 text-sm font-extrabold">
                        {formatAmount(tier.total)} {currency}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Tactile Spring CTA + Secondary Actions */}
            <div className="flex items-center gap-3 pt-1">
              <TactileCtaButton
                type="button"
                onClick={handleOrderClick}
                className="editorial-cta-btn flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-2xl px-6 py-4 text-base font-bold text-white shadow-md"
              >
                <ShoppingCart size={20} />
                <span>{copy.editorialOrderCta}</span>
              </TactileCtaButton>

              <button
                type="button"
                onClick={() => setIsWishlisted((prev) => !prev)}
                aria-label={copy.editorialFavoriteAria}
                className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-border bg-bg text-muted transition-colors hover:text-ink"
              >
                <Heart size={20} className={isWishlisted ? "fill-current text-red-500" : ""} />
              </button>

              <button
                type="button"
                onClick={() => {
                  if (typeof navigator !== "undefined" && navigator.share) {
                    navigator.share({ title: activeProduct.name, url: window.location.href }).catch(() => {});
                  }
                }}
                aria-label={copy.editorialShareAria}
                className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-border bg-bg text-muted transition-colors hover:text-ink"
              >
                <Share2 size={20} />
              </button>
            </div>

            {/* Trust Badges (Staggered Viewport Reveal) */}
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

        {/* 4-Column Spec Grid */}
        <div className="mt-10 border-t border-border pt-8">
          <h2 className="mb-4 text-lg font-extrabold text-ink">{copy.editorialSpecsTitle}</h2>
          <StaggerRevealGroup className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {specs.map((spec) => {
              const IconComp = spec.icon;
              return (
                <StaggerRevealItem
                  key={spec.label}
                  className="rounded-2xl border border-border bg-surface p-4"
                >
                  <IconComp size={20} className="mb-2 text-ink" />
                  <p className="text-xs font-semibold text-muted">{spec.label}</p>
                  <p className="mt-0.5 text-sm font-bold text-ink">{spec.value}</p>
                </StaggerRevealItem>
              );
            })}
          </StaggerRevealGroup>
        </div>

        {/* Us vs. Others Comparison Rows */}
        <div className="mt-10 border-t border-border pt-8">
          <h2 className="mb-4 text-lg font-extrabold text-ink">{copy.editorialCompareTitle}</h2>
          <StaggerRevealGroup className="overflow-hidden rounded-2xl border border-border">
            <div className="grid grid-cols-3 bg-surface px-4 py-3 text-xs font-bold text-muted">
              <span />
              <span className="text-center text-ink">{copy.editorialCompareUs}</span>
              <span className="text-center">{copy.editorialCompareOthers}</span>
            </div>
            {comparisonRows.map((row) => (
              <StaggerRevealItem
                key={row.label}
                className="grid grid-cols-3 items-center border-t border-border px-4 py-3 text-xs sm:text-sm"
              >
                <span className="font-bold text-ink">{row.label}</span>
                <span className="flex items-center justify-center gap-1.5 font-semibold text-ink">
                  <Check size={14} className="editorial-check-icon shrink-0" />
                  <span>{row.us}</span>
                </span>
                <span className="flex items-center justify-center gap-1.5 text-muted">
                  <X size={14} className="shrink-0 opacity-60" />
                  <span>{row.others}</span>
                </span>
              </StaggerRevealItem>
            ))}
          </StaggerRevealGroup>
        </div>

        {/* Verified Algerian Wilaya Reviews */}
        <div className="mt-10 border-t border-border pt-8">
          <h2 className="mb-4 text-lg font-extrabold text-ink">{copy.editorialReviewsTitle}</h2>
          <StaggerRevealGroup className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {reviews.map((rev) => (
              <StaggerRevealItem
                key={rev.author}
                className="flex flex-col justify-between rounded-2xl border border-border bg-surface p-4"
              >
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <div className="flex items-center gap-0.5 text-amber-500">
                      {[0, 1, 2, 3, 4].map((starIdx) => (
                        <Star key={starIdx} size={13} className="fill-current" />
                      ))}
                    </div>
                    <span className="editorial-stock-badge rounded-full px-2 py-0.5 text-[10px] font-bold">
                      {copy.editorialReviewVerified}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-ink">{rev.text}</p>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-border pt-2.5 text-xs text-muted">
                  <span className="font-bold text-ink">{rev.author}</span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin size={12} />
                    {rev.wilaya}
                  </span>
                </div>
              </StaggerRevealItem>
            ))}
          </StaggerRevealGroup>
        </div>

        {/* FAQs Accordion */}
        <div className="mt-10 border-t border-border pt-8">
          <h2 className="mb-4 text-lg font-extrabold text-ink">{copy.editorialFaqTitle}</h2>
          <StaggerRevealGroup className="space-y-2.5">
            {faqs.map((faq, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <StaggerRevealItem key={faq.q} className="overflow-hidden rounded-2xl border border-border bg-surface">
                  <button
                    type="button"
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-start text-sm font-bold text-ink"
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
                        <p className="border-t border-border px-4 py-3 text-xs leading-relaxed text-muted">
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
          background: var(--clr-motion-editorial-bg);
        }
        .editorial-stage {
          background: var(--clr-motion-editorial-surface);
        }
        .editorial-counter {
          background: var(--clr-motion-editorial-counter-bg);
        }
        .editorial-pill-bg,
        .editorial-cta-btn {
          background: var(--clr-motion-editorial-ink);
        }
        .editorial-thumb-ring {
          border: 2px solid var(--clr-motion-editorial-ink);
        }
        .editorial-stock-badge {
          background: var(--clr-motion-editorial-stock-bg);
          color: var(--clr-motion-editorial-stock-ink);
        }
        .editorial-guarantee-badge {
          background: var(--clr-motion-editorial-guarantee-bg);
          color: var(--clr-motion-editorial-guarantee-ink);
        }
        .editorial-dot {
          background: var(--clr-motion-editorial-stock-ink);
        }
        .editorial-check-icon {
          color: var(--clr-motion-editorial-stock-ink);
        }
        .editorial-title {
          font-size: var(--text-3xl);
          color: var(--clr-motion-editorial-ink);
        }
        .editorial-price {
          font-size: var(--text-3xl);
          color: var(--clr-motion-editorial-ink);
        }
        .editorial-compare {
          font-size: var(--text-xl);
          color: var(--clr-motion-editorial-compare);
        }
        .editorial-desc {
          font-size: var(--text-md);
          color: var(--clr-motion-editorial-text);
        }
      `}</style>
    </section>
  );
};

export default EditorialShowcaseMotion;
