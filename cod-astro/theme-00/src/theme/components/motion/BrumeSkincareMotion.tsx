import React, { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Menu, Pause, Play, ShoppingBag, Sparkles, X, Plus, Minus, Trash2 } from "lucide-react";
import type { StoreFrontContent } from "@/theme/content/types";
import type { QuantityBundlesConfig, ScarcityOfferConfig } from "@/theme/types";
import { arOffers } from "@/theme/content/ar/offers";
import { arOrderForm } from "@/theme/content/ar/order-form";
import { arBrumeSkincareMotion } from "@/theme/content/ar/brume-skincare-motion";
import {
  BRUME_TRANSITION,
  BRUME_VIEWPORT,
  createBrumeHeroVariants,
} from "./brume-skincare.motion";

export interface BrumeVariantItem {
  id: string;
  name: string;
  options: Record<string, string>;
  price?: number | null;
  comparePrice?: number | null;
  inventory?: number | null;
  image?: string | null;
}

export interface BrumeVariantOptionGroup {
  name: string;
  values: Array<{
    value: string;
    hexColor?: string | null;
  }>;
}

export interface BrumeOfferTier {
  id: string;
  quantity: number;
  price: number;
  label?: string | null;
  badge?: string | null;
}

export interface BrumePrimaryProduct {
  id: string;
  name: string;
  price: number;
  comparePrice?: number | null;
  images: string[];
  variantOptions?: BrumeVariantOptionGroup[];
  variants?: BrumeVariantItem[];
  offers?: BrumeOfferTier[];
}

export interface BrumeCatalogItem {
  id: string;
  name: string;
  price: number;
  image: string;
  href?: string;
  categoryName?: string | null;
  categorySlug?: string | null;
}

export interface BrumeSkincareMotionProps {
  product?: BrumePrimaryProduct | null;
  products?: BrumeCatalogItem[];
  content?: Partial<StoreFrontContent>;
  isRTL?: boolean;
  currency?: string;
  storeName?: string;
  homeHref?: string;
  catalogHref?: string;
  quantityBundles?: QuantityBundlesConfig | null;
  scarcityOffer?: ScarcityOfferConfig | null;
}

type BrumeSlotKey =
  | "face-serum"
  | "face-cream"
  | "cleanser"
  | "face-moisturizer"
  | "facial-oil"
  | "body-lotion";

const FREE_DELIVERY_THRESHOLD = 15000;

function formatAmount(amount: number, currency: string): string {
  const formatted = new Intl.NumberFormat("fr-DZ").format(Math.max(0, Math.round(amount)));
  return currency ? `${formatted} ${currency}` : formatted;
}

export const BrumeSkincareMotion: React.FC<BrumeSkincareMotionProps> = ({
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
  const stageVariants = useMemo(() => createBrumeHeroVariants(reduceMotion), [reduceMotion]);

  const c = useMemo(
    () => ({ ...arOffers, ...arOrderForm, ...arBrumeSkincareMotion, ...content }),
    [content],
  );

  const primary = useMemo<BrumePrimaryProduct | null>(() => {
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

  const slotEntries = useMemo(() => {
    const slotDefs: Array<{ key: BrumeSlotKey; label: string }> = [
      { key: "face-serum", label: c.brumeSlotFaceSerum },
      { key: "face-cream", label: c.brumeSlotFaceCream },
      { key: "cleanser", label: c.brumeSlotCleanser },
      { key: "face-moisturizer", label: c.brumeSlotFaceMoisturizer },
      { key: "facial-oil", label: c.brumeSlotFacialOil },
      { key: "body-lotion", label: c.brumeSlotBodyLotion },
    ];
    const imgs = primary?.images ?? [];
    const catalogImgs = products.map((p) => p.image).filter(Boolean);
    const pool = imgs.length > 0 ? imgs : catalogImgs;

    return slotDefs.map((slot, idx) => {
      const catItem = products[idx];
      return {
        key: slot.key,
        label: slot.label,
        title: catItem?.name ?? primary?.name ?? slot.label,
        price: catItem?.price ?? primary?.price ?? 0,
        image: catItem?.image || (pool.length > 0 ? pool[idx % pool.length]! : ""),
        id: catItem?.id ?? primary?.id ?? slot.key,
      };
    });
  }, [c.brumeSlotBodyLotion, c.brumeSlotCleanser, c.brumeSlotFaceCream, c.brumeSlotFaceMoisturizer, c.brumeSlotFaceSerum, c.brumeSlotFacialOil, primary, products]);

  const [activeIdx, setActiveIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [bagOpen, setBagOpen] = useState(false);

  const volumeOptions = useMemo<string[]>(() => {
    const group = primary?.variantOptions?.find((g) => /volume|size|contenance|حجم/i.test(g.name));
    if (group && group.values.length > 0) return group.values.map((v) => v.value);
    return ["30 ml", "50 ml", "100 ml"];
  }, [primary]);

  const ingredientPills = useMemo<string[]>(() => {
    const group = primary?.variantOptions?.find((g) => /formula|edition|ingredient|نوع/i.test(g.name));
    if (group && group.values.length > 0) return group.values.map((v) => v.value);
    return [
      c.brumeSlotFaceSerum,
      c.brumeSlotFaceCream,
      c.brumeSlotFacialOil,
    ];
  }, [c.brumeSlotFaceCream, c.brumeSlotFaceSerum, c.brumeSlotFacialOil, primary]);

  const [selectedVolume, setSelectedVolume] = useState<string>(() => volumeOptions[0] ?? "30 ml");
  const [selectedQty, setSelectedQty] = useState<number>(1);
  const [bagItems, setBagItems] = useState<
    Array<{ id: string; title: string; volume: string; qty: number; unitPrice: number }>
  >([]);

  const activeSlot = slotEntries[activeIdx] ?? slotEntries[0]!;
  const unitPrice = activeSlot.price;

  const bundleTiers = useMemo(() => {
    if (quantityBundles && !quantityBundles.enabled) return [];
    if (primary?.offers && primary.offers.length > 0) return primary.offers;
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
          id: `brume_tier_${i}`,
          quantity: t.qty,
          price: Math.max(0, tierPrice),
          label: t.label ?? undefined,
        };
      });
    }
    return [];
  }, [primary?.offers, quantityBundles, unitPrice]);

  useEffect(() => {
    if (!isPlaying || reduceMotion) return;
    const timer = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % slotEntries.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [isPlaying, reduceMotion, slotEntries.length]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") {
        setActiveIdx((prev) => (prev - 1 + slotEntries.length) % slotEntries.length);
      } else if (e.key === "ArrowRight") {
        setActiveIdx((prev) => (prev + 1) % slotEntries.length);
      } else if (e.key === "Escape" && bagOpen) {
        setBagOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [bagOpen, slotEntries.length]);

  const handleAddToBag = useCallback(() => {
    setBagItems((prev) => {
      const idx = prev.findIndex(
        (entry) => entry.id === activeSlot.id && entry.volume === selectedVolume,
      );
      if (idx >= 0) {
        return prev.map((entry, i) =>
          i === idx ? { ...entry, qty: entry.qty + selectedQty } : entry,
        );
      }
      return [
        ...prev,
        {
          id: activeSlot.id,
          title: activeSlot.title,
          volume: selectedVolume,
          qty: selectedQty,
          unitPrice,
        },
      ];
    });
    setBagOpen(true);
    window.dispatchEvent(
      new CustomEvent("wocart:add-to-bag", {
        detail: {
          productId: activeSlot.id,
          volume: selectedVolume,
          quantity: selectedQty,
        },
      }),
    );
  }, [activeSlot.id, activeSlot.title, selectedQty, selectedVolume, unitPrice]);

  const subtotal = bagItems.reduce((acc, item) => acc + item.qty * item.unitPrice, 0);
  const bagCount = bagItems.reduce((acc, item) => acc + item.qty, 0);
  const freeDeliveryRatio = Math.min(100, Math.round((subtotal / FREE_DELIVERY_THRESHOLD) * 100));
  const freeDeliveryUnlocked = subtotal >= FREE_DELIVERY_THRESHOLD;

  return (
    <section
      dir={isRTL ? "rtl" : "ltr"}
      data-template="brume-skincare"
      data-slot={activeSlot.key}
      data-brume-skincare-stage="true"
      className="w-full max-w-full overflow-x-clip transition-colors duration-300 font-sans touch-manipulation"
      style={{
        background: "var(--brume-bg-active)",
        color: "var(--brume-ink-primary)",
      }}
    >
      {/* Announcement Bar */}
      <div
        className="w-full border-b px-4 py-2 text-center text-xs font-medium"
        style={{ borderColor: "var(--brume-border-hairline)" }}
      >
        {c.brumeAnnouncementText}
      </div>

      {/* Compact Top Header */}
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 py-4">
        <a
          href={homeHref}
          className="text-lg font-black tracking-widest uppercase truncate"
          style={{ color: "var(--brume-ink-primary)" }}
        >
          {storeName}
        </a>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setBagOpen(true)}
            aria-label={c.brumeBagLabel}
            className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold"
            style={{ borderColor: "var(--brume-border-hairline)" }}
          >
            <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{c.brumeBagLabel}</span>
            <span dir="ltr">({bagCount})</span>
          </button>
          <a
            href={catalogHref}
            aria-label={c.brumeMenuLabel}
            className="inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-semibold"
            style={{ borderColor: "var(--brume-border-hairline)" }}
          >
            <Menu className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{c.brumeMenuLabel}</span>
          </a>
        </div>
      </header>

      {/* Main 6-Slot Hero Showcase */}
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 pb-8 space-y-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
          {/* Left Product Copy & Controls */}
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={BRUME_VIEWPORT}
            transition={BRUME_TRANSITION}
            className="lg:col-span-5 min-w-0 space-y-4"
          >
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold"
                style={{ borderColor: "var(--brume-border-hairline)" }}
              >
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                <span>{activeSlot.label}</span>
              </span>
              <span className="text-xs font-bold opacity-75" dir="ltr">
                0{activeIdx + 1} / 0{slotEntries.length}
              </span>
              {scarcityOffer?.enabled && (
                <span
                  className="rounded-full border px-2.5 py-0.5 text-xs font-bold"
                  style={{ borderColor: "var(--brume-border-hairline)" }}
                >
                  {c.brumeScarcityBadge}
                </span>
              )}
            </div>

            <h1 className="text-3xl sm:text-4xl font-black tracking-tight leading-tight">
              {activeSlot.title}
            </h1>

            <p className="text-sm leading-relaxed" style={{ color: "var(--brume-ink-secondary)" }}>
              {c.brumePhilosophyBody}
            </p>

            {/* Outlined Ingredient Pills */}
            <div className="flex flex-wrap items-center gap-1.5">
              {ingredientPills.map((pill) => (
                <span
                  key={pill}
                  className="rounded-full border px-3 py-1 text-xs font-semibold"
                  style={{ borderColor: "var(--brume-border-hairline)" }}
                >
                  {pill}
                </span>
              ))}
            </div>

            {/* Price & Volume Selector */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <span className="text-2xl font-extrabold" dir="ltr">
                {formatAmount(unitPrice, currency)}
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                {volumeOptions.map((vol) => {
                  const active = vol === selectedVolume;
                  return (
                    <button
                      key={vol}
                      type="button"
                      onClick={() => setSelectedVolume(vol)}
                      aria-pressed={active}
                      className="rounded-full border px-3 py-1 text-xs font-bold"
                      style={{
                        borderColor: "var(--brume-border-hairline)",
                        background: active ? "var(--brume-cta-bg)" : "transparent",
                        color: active ? "var(--brume-cta-ink)" : "var(--brume-ink-primary)",
                      }}
                    >
                      {vol}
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
                      className="flex items-center justify-between rounded-full border px-3.5 py-2 text-xs font-bold"
                      style={{
                        borderColor: active ? "var(--brume-ink-primary)" : "var(--brume-border-hairline)",
                      }}
                    >
                      <span>{tier.label || `x${tier.quantity}`}</span>
                      <span dir="ltr">{formatAmount(tier.price, currency)}</span>
                    </button>
                  );
                })}
              </div>
            )}

            <button
              type="button"
              onClick={handleAddToBag}
              className="w-full rounded-full py-3.5 px-6 text-xs font-black uppercase tracking-widest transition-transform active:scale-95"
              style={{
                background: "var(--brume-cta-bg)",
                color: "var(--brume-cta-ink)",
              }}
            >
              {c.brumeAddToBagLabel}
            </button>
          </motion.div>

          {/* Right Oversized Clean Product Photography */}
          <div className="lg:col-span-7 min-w-0">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeSlot.key}
                variants={stageVariants}
                initial="initial"
                whileInView="animate"
                exit="exit"
                viewport={BRUME_VIEWPORT}
                className="flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-[var(--brume-radius-card)] border p-4"
                style={{
                  borderColor: "var(--brume-border-hairline)",
                  minHeight: "var(--brume-stage-min-h)",
                }}
              >
                {activeSlot.image && (
                  <img
                    src={activeSlot.image}
                    alt={activeSlot.title}
                    className="brume-product-image"
                    loading="eager"
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Bottom Horizontal Thumbnail Selector & Play/Pause Toggle */}
        <div
          className="flex flex-wrap items-center justify-between gap-3 border-t pt-4"
          style={{ borderColor: "var(--brume-border-hairline)" }}
        >
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            {slotEntries.map((slot, idx) => {
              const active = idx === activeIdx;
              return (
                <button
                  key={slot.key}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  aria-pressed={active}
                  data-brume-thumb-active={active ? "true" : "false"}
                  className="inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold opacity-75 transition-opacity"
                  style={{ borderColor: "var(--brume-border-hairline)" }}
                >
                  <span>{slot.label}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setIsPlaying((prev) => !prev)}
            aria-label={isPlaying ? c.brumePauseLabel : c.brumePlayLabel}
            className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold"
            style={{ borderColor: "var(--brume-border-hairline)" }}
          >
            {isPlaying ? (
              <Pause className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{isPlaying ? c.brumePauseLabel : c.brumePlayLabel}</span>
          </button>
        </div>

        {/* Below-the-Fold Editorial Sections */}
        <div className="grid grid-cols-1 gap-4 pt-6 md:grid-cols-2 lg:grid-cols-4">
          <div
            className="rounded-[var(--brume-radius-card)] border p-5 space-y-2"
            style={{ borderColor: "var(--brume-border-hairline)" }}
          >
            <h2 className="text-sm font-black uppercase tracking-wider">
              {c.brumePhilosophyTitle}
            </h2>
            <p className="text-xs leading-relaxed" style={{ color: "var(--brume-ink-secondary)" }}>
              {c.brumePhilosophyBody}
            </p>
          </div>
          <div
            className="rounded-[var(--brume-radius-card)] border p-5 space-y-2"
            style={{ borderColor: "var(--brume-border-hairline)" }}
          >
            <h2 className="text-sm font-black uppercase tracking-wider">
              {c.brumeIngredientsTitle}
            </h2>
            <p className="text-xs leading-relaxed" style={{ color: "var(--brume-ink-secondary)" }}>
              {c.brumeIngredientsBody}
            </p>
          </div>
          <div
            className="rounded-[var(--brume-radius-card)] border p-5 space-y-2"
            style={{ borderColor: "var(--brume-border-hairline)" }}
          >
            <h2 className="text-sm font-black uppercase tracking-wider">
              {c.brumeRoutineTitle}
            </h2>
            <p className="text-xs leading-relaxed" style={{ color: "var(--brume-ink-secondary)" }}>
              {c.brumeRoutineBody}
            </p>
          </div>
          <div
            className="rounded-[var(--brume-radius-card)] border p-5 space-y-2"
            style={{ borderColor: "var(--brume-border-hairline)" }}
          >
            <h2 className="text-sm font-black uppercase tracking-wider">
              {c.brumeCollectionsTitle}
            </h2>
            <p className="text-xs leading-relaxed" style={{ color: "var(--brume-ink-secondary)" }}>
              {c.brumeProductInfoTitle}
            </p>
          </div>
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
              transition={BRUME_TRANSITION}
              onClick={(e) => e.stopPropagation()}
              className="flex h-full w-full max-w-md flex-col justify-between p-5 shadow-2xl"
              style={{
                background: "var(--brume-surface-card)",
                color: "var(--brume-ink-primary)",
              }}
            >
              <div className="space-y-3 border-b pb-4" style={{ borderColor: "var(--brume-border-hairline)" }}>
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-black">{c.brumeBagLabel}</h2>
                  <button
                    type="button"
                    onClick={() => setBagOpen(false)}
                    aria-label={c.brumeCloseBagLabel}
                    className="rounded-full border p-1.5"
                    style={{ borderColor: "var(--brume-border-hairline)" }}
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                {/* Free-Delivery Threshold Progress */}
                <div className="space-y-1.5">
                  <p className="text-xs font-semibold">
                    {freeDeliveryUnlocked
                      ? c.brumeFreeDeliveryUnlocked
                      : c.brumeFreeDeliveryRemaining}
                  </p>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-black/10">
                    <div
                      className="h-full transition-all"
                      style={{
                        width: `${freeDeliveryRatio}%`,
                        background: "var(--brume-cta-bg)",
                      }}
                    />
                  </div>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto py-4 space-y-3">
                {bagItems.length === 0 ? (
                  <p className="text-sm opacity-70">{c.brumeBagEmptyLabel}</p>
                ) : (
                  bagItems.map((item, idx) => (
                    <div
                      key={`${item.id}-${item.volume}-${idx}`}
                      className="flex items-center justify-between gap-3 rounded-2xl border p-3"
                      style={{ borderColor: "var(--brume-border-hairline)" }}
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold truncate">{item.title}</p>
                        <p className="text-xs opacity-75" dir="ltr">
                          {item.volume} — {formatAmount(item.unitPrice * item.qty, currency)}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5">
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
                          style={{ borderColor: "var(--brume-border-hairline)" }}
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
                          style={{ borderColor: "var(--brume-border-hairline)" }}
                        >
                          <Plus className="h-3 w-3" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setBagItems((prev) => prev.filter((_, i) => i !== idx))
                          }
                          aria-label={c.brumeRemoveLabel}
                          className="rounded-full border p-1"
                          style={{ borderColor: "var(--brume-border-hairline)" }}
                        >
                          <Trash2 className="h-3 w-3" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="border-t pt-4 space-y-2.5" style={{ borderColor: "var(--brume-border-hairline)" }}>
                <div className="flex items-center justify-between text-xs">
                  <span>{c.brumeSubtotalLabel}</span>
                  <span dir="ltr">{formatAmount(subtotal, currency)}</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span>{c.brumeShippingLabel}</span>
                  <span dir="ltr">{freeDeliveryUnlocked ? formatAmount(0, currency) : "69 Wilayas"}</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span>{c.brumeTaxLabel}</span>
                  <span dir="ltr">{formatAmount(0, currency)}</span>
                </div>
                <p className="text-[11px] opacity-75">{c.brumeDemoCheckoutDisclosure}</p>
                <div className="flex items-center gap-2 pt-1">
                  <a
                    href="#cod-order-form"
                    onClick={() => setBagOpen(false)}
                    className="flex-1 rounded-full py-3 text-center text-xs font-black uppercase tracking-wider"
                    style={{
                      background: "var(--brume-cta-bg)",
                      color: "var(--brume-cta-ink)",
                    }}
                  >
                    {c.brumeCheckoutLabel}
                  </a>
                  <a
                    href={catalogHref}
                    onClick={() => setBagOpen(false)}
                    className="rounded-full border px-4 py-3 text-xs font-bold"
                    style={{ borderColor: "var(--brume-border-hairline)" }}
                  >
                    {c.brumeViewBagLabel}
                  </a>
                </div>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

export default BrumeSkincareMotion;
