import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flame,
  Sparkles,
  Star,
  Truck,
  UserCheck,
} from "lucide-react";
import { formatAmount } from "@/theme/utils/money";
import { resolveColorHex } from "@/theme/utils/showcase-mode";
import type { StoreFrontContent } from "@/theme/content/types";
import type { MuseSalonContent } from "@/theme/content/types/muse-salon-motion";
import type { QuantityBundlesConfig, ScarcityOfferConfig } from "@/theme/types";
import { arMuseSalonMotion, museSalonContentAr } from "@/theme/content/ar/muse-salon-motion";
import { museSalonContentEn } from "@/theme/content/en/muse-salon-motion";
import { museSalonContentFr } from "@/theme/content/fr/muse-salon-motion";
import { arOffers } from "@/theme/content/ar/offers";
import { arOrderForm } from "@/theme/content/ar/order-form";
import {
  MUSE_SPRING_TRANSITION,
  MUSE_VIEWPORT,
  createMuseStageVariants,
} from "./muse-salon.motion";

export interface MuseSalonVariantItem {
  id: string;
  name: string;
  options: Record<string, string>;
  price: number;
  comparePrice?: number | null;
  inventory: number;
  image?: string | null;
}

export interface MuseSalonVariantOptionGroup {
  name: string;
  values: Array<{
    value: string;
    hexColor?: string | null;
  }>;
}

export interface MuseSalonOfferTier {
  id: string;
  quantity: number;
  discountPercent?: number;
  price?: number;
  label?: string;
  freeShipping?: boolean;
}

export interface MuseSalonPrimaryProduct {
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
  variantOptions?: MuseSalonVariantOptionGroup[];
  variants?: MuseSalonVariantItem[];
  offers?: MuseSalonOfferTier[];
}

export interface MuseSalonCatalogItem {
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

export interface MuseSalonMotionProps {
  product?: MuseSalonPrimaryProduct | null;
  products?: MuseSalonCatalogItem[];
  content?: StoreFrontContent;
  museContent?: MuseSalonContent;
  locale?: "ar" | "en" | "fr";
  isRTL?: boolean;
  currency?: string;
  storeName?: string;
  homeHref?: string;
  catalogHref?: string;
  quantityBundles?: QuantityBundlesConfig | null;
  scarcityOffer?: ScarcityOfferConfig | null;
}

type MuseTabId =
  | "hair"
  | "manicure"
  | "pedicure"
  | "makeup"
  | "brows"
  | "lashes"
  | "skincare"
  | "specialists"
  | "portfolio"
  | "reviews"
  | "contacts";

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
  { id: "ms-1", quantity: 1, discountPercent: 0 },
  { id: "ms-2", quantity: 2, discountPercent: 10 },
  { id: "ms-3", quantity: 3, discountPercent: 18 },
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

export const MuseSalonMotion: React.FC<MuseSalonMotionProps> = ({
  product = null,
  products = [],
  content,
  museContent,
  locale,
  isRTL = true,
  currency = "DZD",
  storeName = "",
  quantityBundles = null,
  scarcityOffer = null,
}) => {
  const reduceMotion = Boolean(useReducedMotion());
  const c = useMemo(
    () => ({ ...arOffers, ...arOrderForm, ...arMuseSalonMotion, ...content }),
    [content],
  );
  const resolvedMuseContent = useMemo<MuseSalonContent>(() => {
    if (museContent) return museContent;
    if (locale === "fr") return museSalonContentFr;
    if (locale === "en" || !isRTL) return museSalonContentEn;
    return museSalonContentAr;
  }, [museContent, locale, isRTL]);

  const tabs = useMemo<Array<{ id: MuseTabId; label: string }>>(
    () => [
      { id: "hair", label: c.museSalonTabHair },
      { id: "manicure", label: c.museSalonTabManicure },
      { id: "pedicure", label: c.museSalonTabPedicure },
      { id: "makeup", label: c.museSalonTabMakeup },
      { id: "brows", label: c.museSalonTabBrows },
      { id: "lashes", label: c.museSalonTabLashes },
      { id: "skincare", label: c.museSalonTabSkincare },
      { id: "specialists", label: c.museSalonTabSpecialists },
      { id: "portfolio", label: c.museSalonTabPortfolio },
      { id: "reviews", label: c.museSalonTabReviews },
      { id: "contacts", label: c.museSalonTabContacts },
    ],
    [
      c.museSalonTabHair,
      c.museSalonTabManicure,
      c.museSalonTabPedicure,
      c.museSalonTabMakeup,
      c.museSalonTabBrows,
      c.museSalonTabLashes,
      c.museSalonTabSkincare,
      c.museSalonTabSpecialists,
      c.museSalonTabPortfolio,
      c.museSalonTabReviews,
      c.museSalonTabContacts,
    ],
  );

  const [activeTab, setActiveTab] = useState<MuseTabId>("hair");
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});
  const [selectedBundleIdx, setSelectedBundleIdx] = useState(0);
  const touchStartXRef = useRef<number | null>(null);

  const activePrimary = useMemo<MuseSalonPrimaryProduct | null>(() => {
    const tabIndex = tabs.findIndex((t) => t.id === activeTab);
    const isServiceTab = tabIndex >= 0 && tabIndex < 7;
    if (products.length > 1 && isServiceTab) {
      const matched = products[tabIndex % products.length];
      if (matched) {
        const imgs =
          matched.images && matched.images.length > 0
            ? matched.images
            : matched.image
              ? [matched.image]
              : product?.images ?? [];
        return {
          id: matched.id,
          name: matched.name,
          price: matched.price,
          comparePrice: matched.comparePrice,
          images: imgs,
          variantOptions: product?.variantOptions,
          variants: product?.variants,
          reviewStats: product?.reviewStats,
          offers: product?.offers,
        };
      }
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
  }, [activeTab, tabs, products, product]);

  const images = useMemo(
    () => (activePrimary?.images ?? []).filter(Boolean),
    [activePrimary],
  );
  const safeImageIdx = images.length > 0 ? activeImageIdx % images.length : 0;
  const activeImage = images[safeImageIdx] ?? null;

  const angleLabels = useMemo(
    () => [c.museSalonAngleResult, c.museSalonAngleProcess, c.museSalonAngleDetail],
    [c.museSalonAngleResult, c.museSalonAngleProcess, c.museSalonAngleDetail],
  );

  const stageVariants = useMemo(
    () => createMuseStageVariants(reduceMotion),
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
          id: `ms-cfg-${qty}-${idx}`,
          quantity: qty,
          total,
          rawTotal,
          savings,
          label: tier.label?.trim() || (qty === 1 ? c.offerBuyOne : `${qty} ×`),
          badge: tier.badge?.trim() || (idx === 1 ? c.museSalonBundlePopular : null),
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
          id: offer.id || `ms-offer-${idx}`,
          quantity: qty,
          total,
          rawTotal,
          savings,
          label: offer.label || (qty === 1 ? c.offerBuyOne : `${qty} ×`),
          badge: idx === 1 ? c.museSalonBundlePopular : offer.freeShipping ? c.museSalonBundleFreeShipping : null,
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
        badge: idx === 1 ? c.museSalonBundlePopular : tier.quantity >= 2 ? c.museSalonBundleFreeShipping : null,
        freeShipping: tier.quantity >= 2,
      };
    });
  }, [
    bundlesDisabled,
    unitPrice,
    quantityBundles,
    activePrimary?.offers,
    c.offerBuyOne,
    c.museSalonBundlePopular,
    c.museSalonBundleFreeShipping,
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
  const activeTabLabel = tabs.find((t) => t.id === activeTab)?.label ?? "";
  const ratingValue = activePrimary?.reviewStats?.avgRating
    ? activePrimary.reviewStats.avgRating.toFixed(1)
    : "4.9";

  const infoTabNote =
    activeTab === "specialists"
      ? c.museSalonSpecialistsNote
      : activeTab === "portfolio"
        ? c.museSalonPortfolioNote
        : activeTab === "reviews"
          ? c.museSalonReviewsNote
          : activeTab === "contacts"
            ? c.museSalonContactsNote
            : null;

  return (
    <section
      dir={isRTL ? "rtl" : "ltr"}
      data-template="muse-salon"
      data-muse-salon-stage="true"
      data-muse-tab={activeTab}
      className="muse-salon-shell w-full max-w-full overflow-x-clip py-4 sm:py-6 touch-manipulation font-sans"
    >
      <div className="mx-auto max-w-7xl px-3 sm:px-6">
        {/* Three-Column Asymmetric Bento Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          {/* Column 1: Narrow Left Vertical Navigation */}
          <motion.nav
            initial={reduceMotion ? false : { opacity: 0, x: isRTL ? 12 : -12 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={MUSE_VIEWPORT}
            transition={MUSE_SPRING_TRANSITION}
            aria-label={resolvedMuseContent.brandName}
            className="muse-salon-nav lg:col-span-2 p-3 flex flex-col justify-between gap-3 min-w-0"
          >
            <div className="flex items-center gap-2 px-2 pt-1">
              <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="text-sm font-semibold tracking-tight truncate">
                {storeName || resolvedMuseContent.brandName}
              </span>
            </div>

            <div className="muse-salon-nav-track flex lg:flex-col gap-1.5 overflow-x-auto lg:overflow-x-visible pb-1 lg:pb-0">
              {tabs.map((tab) => {
                const isSelected = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    data-muse-nav-tab={tab.id}
                    onClick={() => {
                      setActiveTab(tab.id);
                      setActiveImageIdx(0);
                    }}
                    className={`${
                      isSelected ? "muse-salon-pill-active" : "muse-salon-pill"
                    } shrink-0 px-3.5 py-2 text-xs font-medium text-start transition-colors`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="hidden lg:block px-2 pb-1 text-xs opacity-70">
              {c.museSalonEyebrow}
            </div>
          </motion.nav>

          {/* Column 2: Center Service / Product Info Card */}
          {activePrimary && (
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={MUSE_VIEWPORT}
              transition={MUSE_SPRING_TRANSITION}
              className="muse-salon-card lg:col-span-5 p-4 sm:p-6 flex flex-col justify-between gap-4 min-w-0"
            >
              <div className="space-y-4">
                {scarcityActive && (
                  <div className="muse-salon-chip flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-xs font-medium">
                    <span className="inline-flex items-center gap-1.5">
                      <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{c.museSalonScarcityBadge}</span>
                    </span>
                    <span dir="ltr" className="font-mono">
                      {c.museSalonScarcityCountdownLabel}: {formatCountdown(countdownSeconds)}
                    </span>
                  </div>
                )}

                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="muse-salon-chip px-3 py-1 text-xs font-medium">
                      {activeTabLabel}
                    </span>
                    <div className="flex items-center gap-3 text-xs opacity-80">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{c.museSalonDurationLabel}: {c.museSalonDefaultDuration}</span>
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Star className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                        <span dir="ltr">{ratingValue}</span>
                      </span>
                    </div>
                  </div>

                  <h1 className="text-xl sm:text-2xl font-semibold tracking-tight leading-snug">
                    {activePrimary.name}
                  </h1>

                  <div className="flex flex-wrap items-baseline gap-2.5">
                    <span dir="ltr" className="text-xl sm:text-2xl font-bold">
                      {formatAmount(unitPrice)} {currency}
                    </span>
                    {showDiscountBadge && comparePrice && (
                      <>
                        <span dir="ltr" className="text-sm line-through opacity-50">
                          {formatAmount(comparePrice)} {currency}
                        </span>
                        <span dir="ltr" className="muse-salon-pill-active px-2 py-0.5 text-xs font-semibold">
                          -{discountPct}%
                        </span>
                      </>
                    )}
                  </div>
                </div>

                {infoTabNote && (
                  <div className="muse-salon-chip p-3.5 text-xs leading-relaxed">
                    {infoTabNote}
                  </div>
                )}

                {/* Specialist / Tone Option Selectors */}
                {activePrimary.variantOptions && activePrimary.variantOptions.length > 0 && (
                  <div className="space-y-3">
                    {activePrimary.variantOptions.map((group) => (
                      <div key={group.name} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs font-medium">
                          <span className="inline-flex items-center gap-1.5">
                            <UserCheck className="h-3.5 w-3.5 opacity-75" aria-hidden="true" />
                            <span>
                              {group.name ||
                                (group.values.some((v) => v.hexColor)
                                  ? c.museSalonToneLabel
                                  : c.museSalonSpecialistLabel)}
                            </span>
                          </span>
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
                                  isSelected ? "muse-salon-pill-active" : "muse-salon-pill"
                                } inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium transition-colors`}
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

                {/* Quantity / Session Bundles */}
                {computedBundles.length > 0 && (
                  <div className="space-y-2">
                    <div className="text-xs font-medium opacity-75">{c.museSalonBundlesTitle}</div>
                    <div className="space-y-2">
                      {computedBundles.map((tier, idx) => {
                        const isSelected = selectedBundleIdx === idx;
                        return (
                          <button
                            key={tier.id}
                            type="button"
                            onClick={() => handleSelectBundle(idx, tier.quantity)}
                            className={`${
                              isSelected ? "muse-salon-pill-active" : "muse-salon-chip"
                            } flex w-full items-center justify-between gap-2 px-3.5 py-2.5 text-start transition-colors`}
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center">
                                {isSelected && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                              </span>
                              <span className="text-xs sm:text-sm font-medium truncate">{tier.label}</span>
                              {tier.badge && (
                                <span className="muse-salon-pill px-2 py-0.5 text-xs font-medium">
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
                                  {c.museSalonBundleSavePrefix} {formatAmount(tier.savings)} {currency}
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

              {/* Primary Booking / COD CTA */}
              <div className="space-y-2 pt-1">
                <button
                  type="button"
                  onClick={handleScrollToOrder}
                  className="muse-salon-cta w-full py-3.5 px-5 text-sm font-semibold transition-opacity hover:opacity-90"
                >
                  {c.museSalonBookCta}
                </button>
                <div className="flex items-center justify-center gap-1.5 text-xs opacity-75">
                  <Truck className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{c.museSalonCodNote}</span>
                </div>
              </div>
            </motion.div>
          )}

          {/* Column 3: Large Right Visual Card (Uncropped, Zero Overlays) */}
          {activePrimary && (
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={MUSE_VIEWPORT}
              transition={MUSE_SPRING_TRANSITION}
              className="muse-salon-stage lg:col-span-5 p-4 sm:p-6 flex flex-col justify-between gap-4 min-w-0"
            >
              {/* Angle / Gallery Controls Above Image */}
              {images.length > 1 && (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {images.slice(0, 3).map((_, idx) => (
                      <button
                        key={`ms-angle-${idx}`}
                        type="button"
                        onClick={() => setActiveImageIdx(idx)}
                        className={`${
                          idx === safeImageIdx ? "muse-salon-pill-active" : "muse-salon-pill"
                        } px-3 py-1 text-xs font-medium`}
                      >
                        {angleLabels[idx % angleLabels.length]}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => stepImage(-1)}
                      aria-label={c.museSalonPrevAngleAria}
                      className="muse-salon-pill inline-flex h-8 w-8 items-center justify-center"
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
                      aria-label={c.museSalonNextAngleAria}
                      className="muse-salon-pill inline-flex h-8 w-8 items-center justify-center"
                    >
                      {isRTL ? (
                        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <ChevronRight className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>
              )}

              {/* Unobstructed Product / Salon Visual */}
              <div
                tabIndex={0}
                onKeyDown={handleStageKeyDown}
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
                className="relative flex-1 min-h-[260px] sm:min-h-[380px] flex items-center justify-center overflow-hidden outline-none"
              >
                <AnimatePresence mode="wait" initial={false}>
                  {activeImage && (
                    <motion.img
                      key={`${activeImage}-${safeImageIdx}-${activeTab}`}
                      src={activeImage}
                      alt={activePrimary.name}
                      variants={stageVariants}
                      initial="initial"
                      animate="animate"
                      exit="exit"
                      transition={MUSE_SPRING_TRANSITION}
                      className="muse-visual-image max-h-[440px] select-none"
                    />
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </section>
  );
};

export default MuseSalonMotion;
