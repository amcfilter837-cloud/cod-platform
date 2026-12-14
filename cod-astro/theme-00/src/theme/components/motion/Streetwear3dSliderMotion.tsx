import React, { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion, type PanInfo } from "framer-motion";
import { ChevronLeft, ChevronRight, ShoppingBag, Sparkles, X, Plus, Minus } from "lucide-react";
import type { StoreFrontContent } from "@/theme/content/types";
import type { QuantityBundlesConfig, ScarcityOfferConfig } from "@/theme/types";
import { arOffers } from "@/theme/content/ar/offers";
import { arOrderForm } from "@/theme/content/ar/order-form";
import { arStreetwear3dSliderMotion } from "@/theme/content/ar/streetwear-3d-slider-motion";
import {
  STREETWEAR_SLIDER_SPRING,
  STREETWEAR_SLIDER_VIEWPORT,
  createStreetwearSliderVariants,
} from "./streetwear-3d-slider.motion";

export interface Streetwear3dSliderVariantItem {
  id: string;
  name: string;
  options: Record<string, string>;
  price?: number | null;
  comparePrice?: number | null;
  inventory?: number | null;
  image?: string | null;
}

export interface Streetwear3dSliderVariantOptionGroup {
  name: string;
  values: Array<{
    value: string;
    hexColor?: string | null;
  }>;
}

export interface Streetwear3dSliderOfferTier {
  id: string;
  quantity: number;
  price: number;
  label?: string | null;
  badge?: string | null;
}

export interface Streetwear3dSliderPrimaryProduct {
  id: string;
  name: string;
  price: number;
  comparePrice?: number | null;
  images: string[];
  variantOptions?: Streetwear3dSliderVariantOptionGroup[];
  variants?: Streetwear3dSliderVariantItem[];
  offers?: Streetwear3dSliderOfferTier[];
}

export interface Streetwear3dSliderCatalogItem {
  id: string;
  name: string;
  price: number;
  image: string;
  href?: string;
  categoryName?: string | null;
  categorySlug?: string | null;
}

export interface Streetwear3dSliderMotionProps {
  product?: Streetwear3dSliderPrimaryProduct | null;
  products?: Streetwear3dSliderCatalogItem[];
  content?: Partial<StoreFrontContent>;
  isRTL?: boolean;
  currency?: string;
  storeName?: string;
  homeHref?: string;
  catalogHref?: string;
  quantityBundles?: QuantityBundlesConfig | null;
  scarcityOffer?: ScarcityOfferConfig | null;
}

type ColorwayKey = "OBSIDIAN" | "BONE" | "STONE" | "FOREST" | "SAND" | "CRIMSON";

interface ColorwaySlide {
  key: ColorwayKey;
  bgToken: string;
  inkToken: string;
  isLight: boolean;
  image: string;
}

const COLORWAY_TOKENS: Record<ColorwayKey, { bgToken: string; inkToken: string; isLight: boolean }> = {
  OBSIDIAN: { bgToken: "var(--sws-bg-obsidian)", inkToken: "var(--sws-ink-light)", isLight: false },
  BONE: { bgToken: "var(--sws-bg-bone)", inkToken: "var(--sws-ink-dark)", isLight: true },
  STONE: { bgToken: "var(--sws-bg-stone)", inkToken: "var(--sws-ink-dark)", isLight: true },
  FOREST: { bgToken: "var(--sws-bg-forest)", inkToken: "var(--sws-ink-light)", isLight: false },
  SAND: { bgToken: "var(--sws-bg-sand)", inkToken: "var(--sws-ink-dark)", isLight: true },
  CRIMSON: { bgToken: "var(--sws-bg-crimson)", inkToken: "var(--sws-ink-light)", isLight: false },
};

const COLORWAY_KEYS: ColorwayKey[] = ["OBSIDIAN", "BONE", "STONE", "FOREST", "SAND", "CRIMSON"];

function formatAmount(amount: number, currency: string): string {
  const formatted = new Intl.NumberFormat("fr-DZ").format(Math.max(0, Math.round(amount)));
  return currency ? `${formatted} ${currency}` : formatted;
}

function wrapIndex(index: number, length: number): number {
  if (length <= 0) return 0;
  return ((index % length) + length) % length;
}

export const Streetwear3dSliderMotion: React.FC<Streetwear3dSliderMotionProps> = ({
  product,
  products = [],
  content,
  isRTL = false,
  currency = "DZD",
  storeName = "",
  homeHref = "/",
  catalogHref = "/products",
  quantityBundles = null,
  scarcityOffer = null,
}) => {
  const reduceMotion = useReducedMotion() ?? false;
  const stageVariants = useMemo(() => createStreetwearSliderVariants(reduceMotion), [reduceMotion]);

  const c = useMemo(
    () => ({ ...arOffers, ...arOrderForm, ...arStreetwear3dSliderMotion, ...content }),
    [content],
  );

  const fallbackPrimary = useMemo<Streetwear3dSliderPrimaryProduct | null>(() => {
    if (product) return product;
    const first = products[0];
    if (!first) return null;
    return {
      id: first.id,
      name: first.name,
      price: first.price,
      images: first.image ? [first.image] : [],
    };
  }, [product, products]);

  const slides = useMemo<ColorwaySlide[]>(() => {
    const imgs = fallbackPrimary?.images ?? [];
    const catalogImgs = products.map((p) => p.image).filter(Boolean);
    const pool = imgs.length > 0 ? imgs : catalogImgs;
    return COLORWAY_KEYS.map((key, idx) => {
      const tokenCfg = COLORWAY_TOKENS[key];
      const image = pool.length > 0 ? pool[idx % pool.length]! : "";
      return {
        key,
        bgToken: tokenCfg.bgToken,
        inkToken: tokenCfg.inkToken,
        isLight: tokenCfg.isLight,
        image,
      };
    });
  }, [fallbackPrimary, products]);

  const [activeIndex, setActiveIndex] = useState(0);
  const activeSlide = slides[wrapIndex(activeIndex, slides.length)] ?? slides[0]!;

  const sizeOptions = useMemo<string[]>(() => {
    const sizeGroup = fallbackPrimary?.variantOptions?.find((g) =>
      /size|taille|مقاس/i.test(g.name),
    );
    if (sizeGroup && sizeGroup.values.length > 0) {
      return sizeGroup.values.map((v) => v.value);
    }
    return ["XS", "S", "M", "L", "XL", "XXL"];
  }, [fallbackPrimary]);

  const [selectedSize, setSelectedSize] = useState<string>(() => sizeOptions[2] ?? sizeOptions[0] ?? "M");
  const [selectedQty, setSelectedQty] = useState<number>(1);
  const [bagOpen, setBagOpen] = useState(false);
  const [bagItems, setBagItems] = useState<Array<{ colorway: ColorwayKey; size: string; qty: number; unitPrice: number }>>([]);

  const unitPrice = fallbackPrimary?.price ?? 0;
  const totalBagCount = bagItems.reduce((acc, item) => acc + item.qty, 0);
  const totalBagAmount = bagItems.reduce((acc, item) => acc + item.qty * item.unitPrice, 0);

  const bundleTiers = useMemo(() => {
    if (quantityBundles && !quantityBundles.enabled) return [];
    if (fallbackPrimary?.offers && fallbackPrimary.offers.length > 0) {
      return fallbackPrimary.offers;
    }
    if (quantityBundles?.tiers && quantityBundles.tiers.length > 0) {
      return quantityBundles.tiers.map((t, i) => {
        let tierPrice = unitPrice * t.qty;
        if (t.discountType === "percent" && typeof t.discountValue === "number") {
          tierPrice = Math.round(tierPrice * (1 - t.discountValue / 100));
        } else if (t.discountType === "fixed" && typeof t.discountValue === "number") {
          tierPrice = Math.max(0, tierPrice - t.discountValue);
        } else if (t.discountType === "price" && typeof t.discountValue === "number") {
          tierPrice = t.discountValue;
        }
        return {
          id: `tier_${i}`,
          quantity: t.qty,
          price: Math.max(0, tierPrice),
          label: t.label ?? undefined,
        };
      });
    }
    return [];
  }, [fallbackPrimary, quantityBundles, unitPrice]);

  const scarcityEnabled = Boolean(scarcityOffer?.enabled);

  const goPrev = useCallback(() => {
    setActiveIndex((prev) => wrapIndex(prev - 1, slides.length));
  }, [slides.length]);

  const goNext = useCallback(() => {
    setActiveIndex((prev) => wrapIndex(prev + 1, slides.length));
  }, [slides.length]);

  const handleDragEnd = useCallback(
    (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
      if (info.offset.x > 48) {
        if (isRTL) goNext();
        else goPrev();
      } else if (info.offset.x < -48) {
        if (isRTL) goPrev();
        else goNext();
      }
    },
    [goNext, goPrev, isRTL],
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") {
        if (isRTL) goNext();
        else goPrev();
      } else if (e.key === "ArrowRight") {
        if (isRTL) goPrev();
        else goNext();
      } else if (e.key === "Escape" && bagOpen) {
        setBagOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [bagOpen, goNext, goPrev, isRTL]);

  const handleAddToBag = useCallback(() => {
    setBagItems((prev) => {
      const existingIdx = prev.findIndex(
        (item) => item.colorway === activeSlide.key && item.size === selectedSize,
      );
      if (existingIdx >= 0) {
        return prev.map((item, idx) =>
          idx === existingIdx ? { ...item, qty: item.qty + selectedQty } : item,
        );
      }
      return [
        ...prev,
        {
          colorway: activeSlide.key,
          size: selectedSize,
          qty: selectedQty,
          unitPrice,
        },
      ];
    });
    setBagOpen(true);
    window.dispatchEvent(
      new CustomEvent("wocart:add-to-bag", {
        detail: {
          productId: fallbackPrimary?.id,
          colorway: activeSlide.key,
          size: selectedSize,
          quantity: selectedQty,
        },
      }),
    );
  }, [activeSlide.key, fallbackPrimary?.id, selectedQty, selectedSize, unitPrice]);

  const prevSlide = slides[wrapIndex(activeIndex - 1, slides.length)];
  const nextSlide = slides[wrapIndex(activeIndex + 1, slides.length)];

  return (
    <section
      dir={isRTL ? "rtl" : "ltr"}
      data-template="streetwear-3d-slider"
      data-colorway={activeSlide.key}
      data-streetwear-3d-slider-stage="true"
      className="relative w-full max-w-full overflow-x-clip py-5 sm:py-8 transition-colors duration-300 touch-manipulation"
      style={{
        background: "var(--sws-active-bg)",
        color: "var(--sws-active-ink)",
      }}
    >
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 space-y-5">
        {/* Top Bar: Brand + Bag Trigger */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0 flex items-center gap-2.5">
            <a
              href={homeHref}
              className="text-sm sm:text-base font-black tracking-widest uppercase truncate"
              style={{ color: "var(--sws-active-ink)" }}
            >
              {storeName || c.swsEyebrow}
            </a>
            <span
              className="hidden sm:inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold"
              style={{ borderColor: "var(--sws-border-hairline)" }}
            >
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              <span>{c.swsEyebrow}</span>
            </span>
          </div>

          <div className="flex items-center gap-2">
            {scarcityEnabled && (
              <span
                className="inline-flex items-center rounded-full border px-3 py-1 text-xs font-bold"
                style={{ borderColor: "var(--sws-border-hairline)" }}
              >
                {c.swsScarcityBadge}
              </span>
            )}
            <button
              type="button"
              onClick={() => setBagOpen(true)}
              aria-label={c.swsBagDrawerTitle}
              className="inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-bold transition-transform active:scale-95"
              style={{
                borderColor: "var(--sws-border-hairline)",
                background: activeSlide.isLight ? "var(--sws-ink-dark)" : "var(--sws-ink-light)",
                color: activeSlide.isLight ? "var(--sws-ink-light)" : "var(--sws-ink-dark)",
              }}
            >
              <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
              <span dir="ltr">{totalBagCount}</span>
            </button>
          </div>
        </div>

        {/* Main Single-Screen 3D Horizontal Slider Stage */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
          {/* 3D Slider Stage */}
          <div className="lg:col-span-7 min-w-0">
            <div className="relative flex items-center justify-center overflow-hidden py-2">
              {/* Left Side Card (Desktop Peek) */}
              {prevSlide && prevSlide.image && (
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label={c.swsPrevSlideLabel}
                  className="hidden sm:flex w-28 lg:w-36 shrink-0 flex-col items-center opacity-45 hover:opacity-80 transition-opacity focus:outline-none"
                  style={{ transform: "perspective(900px) rotateY(16deg) scale(0.84)" }}
                >
                  <div className="aspect-[3/4] w-full overflow-hidden rounded-[var(--sws-radius-card)]">
                    <img
                      src={prevSlide.image}
                      alt={fallbackPrimary?.name ?? prevSlide.key}
                      className="streetwear-slider-image"
                      loading="lazy"
                    />
                  </div>
                </button>
              )}

              {/* Center Dominant Card */}
              <div className="w-full max-w-md min-w-0 px-1 sm:px-3">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeSlide.key}
                    variants={stageVariants}
                    initial="initial"
                    whileInView="animate"
                    exit="exit"
                    viewport={STREETWEAR_SLIDER_VIEWPORT}
                    drag={reduceMotion ? false : "x"}
                    dragConstraints={{ left: 0, right: 0 }}
                    dragElastic={0.18}
                    onDragEnd={handleDragEnd}
                    className="relative flex aspect-[3/4] w-full cursor-grab active:cursor-grabbing items-center justify-center overflow-hidden rounded-[var(--sws-radius-card)] border"
                    style={{
                      borderColor: "var(--sws-border-hairline)",
                      minHeight: "var(--sws-stage-min-h)",
                    }}
                  >
                    {activeSlide.image && (
                      <img
                        src={activeSlide.image}
                        alt={fallbackPrimary?.name ?? activeSlide.key}
                        className="streetwear-slider-image"
                        loading="eager"
                      />
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Right Side Card (Desktop Peek) */}
              {nextSlide && nextSlide.image && (
                <button
                  type="button"
                  onClick={goNext}
                  aria-label={c.swsNextSlideLabel}
                  className="hidden sm:flex w-28 lg:w-36 shrink-0 flex-col items-center opacity-45 hover:opacity-80 transition-opacity focus:outline-none"
                  style={{ transform: "perspective(900px) rotateY(-16deg) scale(0.84)" }}
                >
                  <div className="aspect-[3/4] w-full overflow-hidden rounded-[var(--sws-radius-card)]">
                    <img
                      src={nextSlide.image}
                      alt={fallbackPrimary?.name ?? nextSlide.key}
                      className="streetwear-slider-image"
                      loading="lazy"
                    />
                  </div>
                </button>
              )}
            </div>

            {/* Arrow Controls & Slide Indicators */}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label={c.swsPrevSlideLabel}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border transition-transform active:scale-95"
                  style={{ borderColor: "var(--sws-border-hairline)" }}
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label={c.swsNextSlideLabel}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border transition-transform active:scale-95"
                  style={{ borderColor: "var(--sws-border-hairline)" }}
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {slides.map((slide, idx) => {
                  const isActive = idx === wrapIndex(activeIndex, slides.length);
                  return (
                    <button
                      key={slide.key}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      aria-label={slide.key}
                      aria-pressed={isActive}
                      className="h-2 rounded-full transition-all"
                      style={{
                        width: isActive ? "var(--sws-radius-card)" : "0.5rem",
                        background: "var(--sws-active-ink)",
                        opacity: isActive ? 1 : 0.3,
                      }}
                    />
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Panel: Oversized Typography, Colorways, Sizes, Quantity Bundles, ADD TO BAG */}
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={STREETWEAR_SLIDER_VIEWPORT}
            transition={STREETWEAR_SLIDER_SPRING}
            className="lg:col-span-5 min-w-0 space-y-5"
          >
            <div className="space-y-2">
              <p className="text-xs font-bold tracking-widest uppercase opacity-75">
                {activeSlide.key}
              </p>
              <h1 className="text-3xl sm:text-4xl font-black tracking-tight leading-none">
                {fallbackPrimary?.name ?? c.swsEyebrow}
              </h1>
              <div className="flex flex-wrap items-baseline gap-3 pt-1">
                <span className="text-2xl font-extrabold" dir="ltr">
                  {formatAmount(unitPrice, currency)}
                </span>
                {typeof fallbackPrimary?.comparePrice === "number" &&
                  fallbackPrimary.comparePrice > unitPrice && (
                    <span className="text-sm line-through opacity-60" dir="ltr">
                      {formatAmount(fallbackPrimary.comparePrice, currency)}
                    </span>
                  )}
              </div>
            </div>

            {/* 6 Colorway Swatches */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider">
                <span>{c.swsColorwayLabel}</span>
                <span dir="ltr">{activeSlide.key}</span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {slides.map((slide, idx) => {
                  const selected = idx === wrapIndex(activeIndex, slides.length);
                  return (
                    <button
                      key={slide.key}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      aria-label={slide.key}
                      aria-pressed={selected}
                      data-sws-swatch={slide.key}
                      className="h-8 w-8 rounded-full border-2 transition-transform"
                      style={{
                        borderColor: selected ? "var(--sws-active-ink)" : "var(--sws-border-hairline)",
                        transform: selected ? "scale(1.12)" : "scale(1)",
                      }}
                    />
                  );
                })}
              </div>
            </div>

            {/* Size Selector */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider">
                <span>{c.swsSizeLabel}</span>
                <span dir="ltr">{selectedSize}</span>
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {sizeOptions.map((sz) => {
                  const active = sz === selectedSize;
                  return (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setSelectedSize(sz)}
                      aria-pressed={active}
                      data-sws-size-active={active ? "true" : "false"}
                      className="rounded-xl border py-2 text-xs font-bold transition-colors"
                      style={{
                        borderColor: "var(--sws-border-hairline)",
                      }}
                    >
                      {sz}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Optional Quantity Bundles */}
            {bundleTiers.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {bundleTiers.map((tier) => {
                  const active = selectedQty === tier.quantity;
                  return (
                    <button
                      key={tier.id}
                      type="button"
                      onClick={() => setSelectedQty(tier.quantity)}
                      aria-pressed={active}
                      className="flex items-center justify-between rounded-xl border px-3 py-2 text-xs font-bold"
                      style={{
                        borderColor: active ? activeSlide.inkToken : "var(--sws-border-hairline)",
                      }}
                    >
                      <span>{tier.label || `x${tier.quantity}`}</span>
                      <span dir="ltr">{formatAmount(tier.price, currency)}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Primary ADD TO BAG CTA */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={handleAddToBag}
                className="flex-1 min-w-[200px] rounded-full py-3.5 px-6 text-sm font-black tracking-widest uppercase transition-transform active:scale-95"
                style={{
                  background: activeSlide.isLight ? "var(--sws-ink-dark)" : "var(--sws-ink-light)",
                  color: activeSlide.isLight ? "var(--sws-ink-light)" : "var(--sws-ink-dark)",
                }}
              >
                {c.swsAddToBagLabel}
              </button>
              <a
                href={catalogHref}
                className="rounded-full border px-5 py-3.5 text-xs font-bold uppercase tracking-wider"
                style={{ borderColor: "var(--sws-border-hairline)" }}
              >
                {c.swsBagDrawerTitle}
              </a>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Slide-out Shopping Bag Drawer */}
      <AnimatePresence>
        {bagOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex justify-end bg-black/50"
            onClick={() => setBagOpen(false)}
          >
            <motion.aside
              initial={reduceMotion ? { opacity: 1 } : { x: isRTL ? "-100%" : "100%" }}
              animate={{ x: 0 }}
              exit={reduceMotion ? { opacity: 0 } : { x: isRTL ? "-100%" : "100%" }}
              transition={STREETWEAR_SLIDER_SPRING}
              onClick={(e) => e.stopPropagation()}
              className="flex h-full w-full max-w-md flex-col justify-between p-5 shadow-2xl"
              style={{
                background: "var(--sws-surface-card)",
                color: "var(--sws-ink-light)",
              }}
            >
              <div className="flex items-center justify-between border-b pb-4" style={{ borderColor: "var(--sws-border-hairline)" }}>
                <h2 className="text-base font-black uppercase tracking-wider">
                  {c.swsBagDrawerTitle}
                </h2>
                <button
                  type="button"
                  onClick={() => setBagOpen(false)}
                  aria-label={c.swsCloseBagLabel}
                  className="rounded-full border p-1.5"
                  style={{ borderColor: "var(--sws-border-hairline)" }}
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto py-4 space-y-3">
                {bagItems.length === 0 ? (
                  <p className="text-sm opacity-70">{c.swsBagEmptyLabel}</p>
                ) : (
                  bagItems.map((item, idx) => (
                    <div
                      key={`${item.colorway}-${item.size}-${idx}`}
                      className="flex items-center justify-between gap-3 rounded-xl border p-3"
                      style={{ borderColor: "var(--sws-border-hairline)" }}
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold uppercase truncate">
                          {item.colorway} / {item.size}
                        </p>
                        <p className="text-xs opacity-75" dir="ltr">
                          {formatAmount(item.unitPrice * item.qty, currency)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setBagItems((prev) =>
                              prev
                                .map((entry, i) =>
                                  i === idx ? { ...entry, qty: entry.qty - 1 } : entry,
                                )
                                .filter((entry) => entry.qty > 0),
                            )
                          }
                          aria-label="-"
                          className="rounded-full border p-1"
                          style={{ borderColor: "var(--sws-border-hairline)" }}
                        >
                          <Minus className="h-3 w-3" aria-hidden="true" />
                        </button>
                        <span className="text-xs font-bold" dir="ltr">
                          {item.qty}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setBagItems((prev) =>
                              prev.map((entry, i) =>
                                i === idx ? { ...entry, qty: entry.qty + 1 } : entry,
                              ),
                            )
                          }
                          aria-label="+"
                          className="rounded-full border p-1"
                          style={{ borderColor: "var(--sws-border-hairline)" }}
                        >
                          <Plus className="h-3 w-3" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="border-t pt-4 space-y-3" style={{ borderColor: "var(--sws-border-hairline)" }}>
                <div className="flex items-center justify-between text-sm font-bold">
                  <span>{c.totalLabel ?? c.swsBagDrawerTitle}</span>
                  <span dir="ltr">{formatAmount(totalBagAmount, currency)}</span>
                </div>
                <a
                  href="#cod-order-form"
                  onClick={() => setBagOpen(false)}
                  className="block w-full rounded-full py-3 text-center text-xs font-black uppercase tracking-widest"
                  style={{
                    background: "var(--sws-ink-light)",
                    color: "var(--sws-ink-dark)",
                  }}
                >
                  {c.swsAddToBagLabel}
                </a>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

export default Streetwear3dSliderMotion;
