import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Flame,
  Layers,
  Maximize2,
  RefreshCw,
  Ruler,
  ShieldCheck,
  Star,
  Truck,
  X,
} from "lucide-react";
import { formatAmount } from "@/theme/utils/money";
import { resolveColorHex } from "@/theme/utils/showcase-mode";
import type { StoreFrontContent } from "@/theme/content/types";
import type { QuantityBundlesConfig, ScarcityOfferConfig } from "@/theme/types";
import { arFormeHoodiesMotion } from "@/theme/content/ar/forme-hoodies-motion";
import { arOffers } from "@/theme/content/ar/offers";
import { arOrderForm } from "@/theme/content/ar/order-form";

export interface FormeHoodiesVariantItem {
  id: string;
  name: string;
  options: Record<string, string>;
  price: number;
  comparePrice?: number | null;
  inventory: number;
  image?: string | null;
}

export interface FormeHoodiesVariantOptionGroup {
  name: string;
  values: Array<{
    value: string;
    hexColor?: string | null;
  }>;
}

export interface FormeHoodiesOfferTier {
  id: string;
  quantity: number;
  discountPercent?: number;
  price?: number;
  label?: string;
  freeShipping?: boolean;
}

export interface FormeHoodiesPrimaryProduct {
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
  variantOptions?: FormeHoodiesVariantOptionGroup[];
  variants?: FormeHoodiesVariantItem[];
  offers?: FormeHoodiesOfferTier[];
}

export interface FormeHoodiesCatalogItem {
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

export interface FormeHoodiesMotionProps {
  product?: FormeHoodiesPrimaryProduct | null;
  products?: FormeHoodiesCatalogItem[];
  content?: StoreFrontContent;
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
  { id: "fh-1", quantity: 1, discountPercent: 0 },
  { id: "fh-2", quantity: 2, discountPercent: 10 },
  { id: "fh-3", quantity: 3, discountPercent: 20 },
] as const;

const FORME_SPRING = {
  type: "spring",
  stiffness: 260,
  damping: 26,
  mass: 0.9,
} as const;

const STAGE_BG_STYLE: React.CSSProperties = {
  background: "var(--theme-stage-bg, var(--niche-bg, var(--clr-bg)))",
  color: "var(--theme-stage-ink, var(--niche-ink, var(--clr-ink)))",
};

const STAGE_SURFACE_STYLE: React.CSSProperties = {
  background: "var(--theme-stage-surface, var(--niche-surface, var(--clr-surface)))",
  borderColor: "var(--theme-stage-border, var(--niche-border, var(--clr-border)))",
  borderRadius: "var(--theme-stage-radius, var(--niche-radius, var(--radius-panel)))",
  boxShadow: "var(--theme-stage-shadow, var(--shadow-sm))",
  color: "var(--theme-stage-ink, var(--niche-ink, var(--clr-ink)))",
};

const STAGE_SPOTLIGHT_STYLE: React.CSSProperties = {
  background: "var(--theme-stage-spotlight, var(--theme-stage-surface, var(--clr-surface)))",
  borderColor: "var(--theme-stage-border, var(--niche-border, var(--clr-border)))",
  borderRadius: "var(--theme-stage-radius, var(--niche-radius, var(--radius-panel)))",
  boxShadow: "var(--theme-stage-shadow, var(--shadow-sm))",
};

const ACTIVE_PILL_STYLE: React.CSSProperties = {
  background: "var(--theme-stage-accent, var(--niche-accent, var(--clr-primary)))",
  color: "var(--niche-accent-fg, var(--clr-bg))",
  borderColor: "var(--theme-stage-accent, var(--niche-accent, var(--clr-primary)))",
  borderRadius: "var(--radius-pill)",
};

const INACTIVE_PILL_STYLE: React.CSSProperties = {
  background: "var(--theme-stage-surface, var(--clr-surface))",
  color: "var(--theme-stage-ink, var(--clr-ink))",
  borderColor: "var(--theme-stage-border, var(--clr-border))",
  borderRadius: "var(--radius-pill)",
};

function syncOrderFormOption(groupName: string, value: string): void {
  if (typeof document === "undefined") return;
  const orderSection = document.getElementById("order-section");
  if (!orderSection) return;
  const buttons = orderSection.querySelectorAll<HTMLButtonElement>(".variant-opt");
  for (const btn of buttons) {
    if (btn.dataset.option === groupName && btn.dataset.value === value) {
      if (!btn.classList.contains("is-selected")) {
        btn.click();
      }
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
    if (!tierTile.classList.contains("is-selected")) {
      tierTile.click();
    }
    return;
  }
  const offerLabel = orderSection.querySelector<HTMLElement>(`.tier-label[data-qty="${quantity}"]`);
  if (offerLabel) {
    if (!offerLabel.classList.contains("is-selected")) {
      offerLabel.click();
    }
    return;
  }
  const qtyInput = orderSection.querySelector<HTMLInputElement>("#qty-input");
  if (qtyInput && Number(qtyInput.value) !== quantity) {
    qtyInput.value = String(quantity);
    qtyInput.dispatchEvent(new Event("input", { bubbles: true }));
    qtyInput.dispatchEvent(new Event("change", { bubbles: true }));
  }
}

export const FormeHoodiesMotion: React.FC<FormeHoodiesMotionProps> = ({
  product = null,
  products = [],
  content,
  isRTL = true,
  currency = "DZD",
  storeName = "",
  quantityBundles = null,
  scarcityOffer = null,
}) => {
  const reduceMotion = Boolean(useReducedMotion());
  const c = useMemo(
    () => ({ ...arOffers, ...arOrderForm, ...arFormeHoodiesMotion, ...content }),
    [content],
  );

  const fallbackPrimary = useMemo<FormeHoodiesPrimaryProduct | null>(() => {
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
  }, [product, products]);

  const images = useMemo(
    () => (fallbackPrimary?.images ?? []).filter(Boolean),
    [fallbackPrimary],
  );

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [slideDirection, setSlideDirection] = useState<1 | -1>(1);
  const [isZoomed, setIsZoomed] = useState(false);
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});
  const [selectedBundleIdx, setSelectedBundleIdx] = useState(0);
  const [activeCategory, setActiveCategory] = useState<string>("__all__");
  const touchStartXRef = useRef<number | null>(null);

  const safeImageIdx = images.length > 0 ? activeImageIdx % images.length : 0;
  const activeImage = images[safeImageIdx] ?? null;
  const prevImageIdx = images.length > 1 ? (safeImageIdx - 1 + images.length) % images.length : -1;
  const nextImageIdx = images.length > 1 ? (safeImageIdx + 1) % images.length : -1;
  const prevImage = prevImageIdx >= 0 ? images[prevImageIdx] ?? null : null;
  const nextImage = nextImageIdx >= 0 ? images[nextImageIdx] ?? null : null;

  const angleLabels = useMemo(
    () => [
      c.formeHoodiesAngleFront,
      c.formeHoodiesAngleBack,
      c.formeHoodiesAngleModel,
      c.formeHoodiesAngleDetail,
    ],
    [c.formeHoodiesAngleFront, c.formeHoodiesAngleBack, c.formeHoodiesAngleModel, c.formeHoodiesAngleDetail],
  );

  useEffect(() => {
    if (!fallbackPrimary?.variantOptions) return;
    setSelectedOptions((prev) => {
      const next = { ...prev };
      let changed = false;
      for (const group of fallbackPrimary.variantOptions ?? []) {
        if (!next[group.name] && group.values[0]) {
          next[group.name] = group.values[0].value;
          changed = true;
        }
      }
      return changed ? next : prev;
    });
  }, [fallbackPrimary?.id, fallbackPrimary?.variantOptions]);

  const matchedVariant = useMemo(() => {
    if (!fallbackPrimary?.variants || fallbackPrimary.variants.length === 0) return null;
    const keys = Object.keys(selectedOptions);
    if (keys.length === 0) return fallbackPrimary.variants[0] ?? null;
    return (
      fallbackPrimary.variants.find((v) =>
        keys.every((k) => !v.options[k] || v.options[k] === selectedOptions[k]),
      ) ?? fallbackPrimary.variants[0] ?? null
    );
  }, [fallbackPrimary, selectedOptions]);

  const unitPrice = matchedVariant?.price ?? fallbackPrimary?.price ?? 0;
  const comparePrice = matchedVariant?.comparePrice ?? fallbackPrimary?.comparePrice;

  const bundlesDisabled = quantityBundles?.enabled === false;
  const bundleTiers = useMemo<ComputedBundleTier[]>(() => {
    if (bundlesDisabled) {
      return [
        {
          id: "fh-single",
          quantity: 1,
          total: unitPrice,
          rawTotal: unitPrice,
          savings: 0,
          label: c.offerBuyOne,
          badge: null,
          freeShipping: false,
        },
      ];
    }

    if (quantityBundles?.enabled && Array.isArray(quantityBundles.tiers) && quantityBundles.tiers.length > 0) {
      return quantityBundles.tiers.map((tier, idx) => {
        const rawTotal = unitPrice * tier.qty;
        const discountVal = tier.discountValue ?? 0;
        let total = rawTotal;
        if (tier.discountType === "percent") {
          total = Math.round(rawTotal * (1 - discountVal / 100));
        } else if (tier.discountType === "fixed") {
          total = Math.max(0, rawTotal - discountVal);
        }
        const savings = Math.max(0, rawTotal - total);
        return {
          id: `fh-cfg-${tier.qty}-${idx}`,
          quantity: tier.qty,
          total,
          rawTotal,
          savings,
          label: tier.label?.trim() || (tier.qty === 1 ? c.offerBuyOne : `${tier.qty} ×`),
          badge: tier.badge?.trim() || (savings > 0 && tier.discountType === "percent" ? `-${discountVal}%` : null),
          freeShipping: Boolean(tier.freeShipping),
        };
      });
    }

    if (fallbackPrimary?.offers && fallbackPrimary.offers.length > 0) {
      return fallbackPrimary.offers.map((offer, idx) => {
        const rawTotal = unitPrice * offer.quantity;
        const total =
          typeof offer.price === "number" && offer.price > 0
            ? offer.price * offer.quantity
            : offer.discountPercent
              ? Math.round(rawTotal * (1 - offer.discountPercent / 100))
              : rawTotal;
        const savings = Math.max(0, rawTotal - total);
        return {
          id: offer.id || `fh-offer-${idx}`,
          quantity: offer.quantity,
          total,
          rawTotal,
          savings,
          label: offer.label || (offer.quantity === 1 ? c.offerBuyOne : `${offer.quantity} ×`),
          badge: offer.discountPercent ? `-${offer.discountPercent}%` : savings > 0 ? c.formeHoodiesSummarySaved : null,
          freeShipping: Boolean(offer.freeShipping),
        };
      });
    }

    return DEFAULT_BUNDLES.map((tier) => {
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
        badge: tier.discountPercent > 0 ? `-${tier.discountPercent}%` : null,
        freeShipping: tier.quantity >= 2,
      };
    });
  }, [bundlesDisabled, quantityBundles, fallbackPrimary?.offers, unitPrice, c.offerBuyOne, c.formeHoodiesSummarySaved]);

  const activeBundle = bundleTiers[selectedBundleIdx] ?? bundleTiers[0] ?? null;

  const scarcityEnabled = Boolean(scarcityOffer?.enabled);
  const initialCountdown =
    scarcityEnabled && typeof scarcityOffer?.countdownMinutes === "number" && scarcityOffer.countdownMinutes > 0
      ? Math.round(scarcityOffer.countdownMinutes * 60)
      : 0;
  const [countdownLeft, setCountdownLeft] = useState(initialCountdown);

  useEffect(() => {
    setCountdownLeft(initialCountdown);
  }, [initialCountdown]);

  useEffect(() => {
    if (!scarcityEnabled || countdownLeft <= 0) return;
    const timer = window.setInterval(() => {
      setCountdownLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [scarcityEnabled, countdownLeft > 0]);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const orderSection = document.getElementById("order-section");
    if (!orderSection) return;

    const readFromOrderSection = () => {
      const selectedBtns = orderSection.querySelectorAll<HTMLButtonElement>(".variant-opt.is-selected");
      if (selectedBtns.length > 0) {
        setSelectedOptions((prev) => {
          let changed = false;
          const next = { ...prev };
          selectedBtns.forEach((btn) => {
            const optName = btn.dataset.option;
            const optVal = btn.dataset.value;
            if (optName && optVal && next[optName] !== optVal) {
              next[optName] = optVal;
              changed = true;
            }
          });
          return changed ? next : prev;
        });
      }

      const activeTierEl =
        orderSection.querySelector<HTMLElement>(".qty-tier.is-selected, .tier-label.is-selected");
      const qtyInput = orderSection.querySelector<HTMLInputElement>("#qty-input");
      const qtyRaw = activeTierEl?.dataset.qty ?? qtyInput?.value;
      const qty = qtyRaw ? Number(qtyRaw) : NaN;
      if (Number.isFinite(qty) && qty >= 1) {
        const matchedIdx = bundleTiers.findIndex((t) => t.quantity === qty);
        if (matchedIdx >= 0) {
          setSelectedBundleIdx((prev) => (prev === matchedIdx ? prev : matchedIdx));
        }
      }
    };

    readFromOrderSection();

    const handleOrderChange = () => {
      window.requestAnimationFrame(readFromOrderSection);
    };

    orderSection.addEventListener("click", handleOrderChange);
    orderSection.addEventListener("change", handleOrderChange);
    orderSection.addEventListener("input", handleOrderChange);
    return () => {
      orderSection.removeEventListener("click", handleOrderChange);
      orderSection.removeEventListener("change", handleOrderChange);
      orderSection.removeEventListener("input", handleOrderChange);
    };
  }, [bundleTiers]);

  useEffect(() => {
    if (!isZoomed || typeof window === "undefined") return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsZoomed(false);
      } else if (e.key === "ArrowLeft" && images.length > 1) {
        setSlideDirection(-1);
        setActiveImageIdx((prev) => (prev - 1 + images.length) % images.length);
      } else if (e.key === "ArrowRight" && images.length > 1) {
        setSlideDirection(1);
        setActiveImageIdx((prev) => (prev + 1) % images.length);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isZoomed, images.length]);

  const stepImage = (delta: 1 | -1) => {
    if (images.length <= 1) return;
    setSlideDirection(delta);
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
    if (dx < 0) {
      stepImage(isRTL ? -1 : 1);
    } else {
      stepImage(isRTL ? 1 : -1);
    }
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
    if (activeCategory === "__all__") return products;
    return products.filter(
      (p) => (p.categorySlug?.trim() || p.categoryName?.trim()) === activeCategory,
    );
  }, [products, activeCategory]);

  const handleSelectOption = (groupName: string, value: string) => {
    setSelectedOptions((prev) => ({ ...prev, [groupName]: value }));
    syncOrderFormOption(groupName, value);
    if (fallbackPrimary?.variants) {
      const target = fallbackPrimary.variants.find((v) => v.options?.[groupName] === value && v.image);
      if (target?.image) {
        const idx = images.indexOf(target.image);
        if (idx >= 0) {
          setSlideDirection(idx >= safeImageIdx ? 1 : -1);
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

  const formatCountdown = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  if (!fallbackPrimary && products.length === 0) {
    return null;
  }

  const showDiscountBadge = Boolean(comparePrice && comparePrice > unitPrice);
  const discountPct = showDiscountBadge && comparePrice
    ? Math.round(((comparePrice - unitPrice) / comparePrice) * 100)
    : 0;

  return (
    <section
      dir={isRTL ? "rtl" : "ltr"}
      data-forme-hoodies-stage="true"
      className="relative w-full overflow-x-clip py-4 sm:py-6 md:py-10"
      style={STAGE_BG_STYLE}
    >
      <div className="mx-auto max-w-6xl px-3.5 sm:px-6">
        {fallbackPrimary && (
          <div className="grid grid-cols-1 gap-5 sm:gap-8 lg:grid-cols-12 lg:items-start">
            <motion.div
              className="min-w-0 lg:col-span-7"
              initial={reduceMotion ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={FORME_SPRING}
            >
              <div
                tabIndex={0}
                onKeyDown={handleStageKeyDown}
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
                aria-label={fallbackPrimary.name}
                className="relative overflow-hidden border p-3 sm:p-6 focus:outline-none focus-visible:ring-2 focus-visible:ring-current"
                style={STAGE_SPOTLIGHT_STYLE}
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 select-none overflow-hidden text-center"
                >
                  <span className="block max-w-full overflow-hidden whitespace-nowrap text-[clamp(2.75rem,13vw,10.5rem)] font-black uppercase leading-none tracking-tighter opacity-[0.06]">
                    {c.formeHoodiesBackdropLabel}
                  </span>
                </div>

                <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 pb-3">
                  <span
                    className="inline-flex items-center gap-1.5 border px-3 py-1 text-[11px] font-bold uppercase tracking-widest"
                    style={INACTIVE_PILL_STYLE}
                  >
                    {storeName || c.formeHoodiesEyebrow}
                  </span>

                  <div className="flex items-center gap-2">
                    {images.length > 1 && (
                      <span
                        dir="ltr"
                        className="inline-flex items-center border px-2.5 py-1 text-[11px] font-bold tabular-nums"
                        style={INACTIVE_PILL_STYLE}
                      >
                        {safeImageIdx + 1}/{images.length}
                      </span>
                    )}
                    {showDiscountBadge && (
                      <span
                        dir="ltr"
                        className="inline-flex items-center px-2.5 py-1 text-xs font-extrabold tracking-tight"
                        style={ACTIVE_PILL_STYLE}
                      >
                        -{discountPct}%
                      </span>
                    )}
                    {activeImage && (
                      <button
                        type="button"
                        onClick={() => setIsZoomed(true)}
                        aria-label={c.formeHoodiesZoomAria}
                        className="inline-flex min-h-[44px] min-w-[44px] touch-manipulation items-center justify-center border transition hover:scale-105"
                        style={INACTIVE_PILL_STYLE}
                      >
                        <Maximize2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="relative z-10 flex min-h-[240px] items-center justify-center sm:min-h-[420px]">
                  {images.length > 1 && prevImage && (
                    <button
                      type="button"
                      onClick={() => stepImage(-1)}
                      aria-label={c.formeHoodiesPrevAria}
                      className="hidden sm:flex min-h-[44px] min-w-[44px] w-20 md:w-24 shrink-0 touch-manipulation items-center justify-center overflow-hidden rounded-xl border p-2 opacity-55 transition hover:opacity-90"
                      style={{
                        ...STAGE_SURFACE_STYLE,
                        transform: reduceMotion ? undefined : "perspective(700px) rotateY(14deg) scale(0.9)",
                      }}
                    >
                      <img
                        src={prevImage}
                        alt=""
                        aria-hidden="true"
                        className="h-28 w-full object-contain"
                        loading="lazy"
                      />
                    </button>
                  )}

                  <div className="relative mx-auto flex min-w-0 flex-1 items-center justify-center px-1 sm:px-4">
                    <AnimatePresence mode="wait">
                      {activeImage ? (
                        <motion.img
                          key={activeImage}
                          src={activeImage}
                          alt={fallbackPrimary.name}
                          className="max-h-[260px] w-full object-contain sm:max-h-[430px]"
                          initial={
                            reduceMotion
                              ? false
                              : { opacity: 0, x: slideDirection * 24, scale: 0.96 }
                          }
                          animate={{ opacity: 1, x: 0, scale: 1 }}
                          exit={
                            reduceMotion
                              ? undefined
                              : { opacity: 0, x: slideDirection * -24, scale: 0.96 }
                          }
                          transition={FORME_SPRING}
                        />
                      ) : (
                        <div className="flex h-64 w-full items-center justify-center opacity-40">
                          <Layers className="h-12 w-12" />
                        </div>
                      )}
                    </AnimatePresence>
                  </div>

                  {images.length > 1 && nextImage && (
                    <button
                      type="button"
                      onClick={() => stepImage(1)}
                      aria-label={c.formeHoodiesNextAria}
                      className="hidden sm:flex min-h-[44px] min-w-[44px] w-20 md:w-24 shrink-0 touch-manipulation items-center justify-center overflow-hidden rounded-xl border p-2 opacity-55 transition hover:opacity-90"
                      style={{
                        ...STAGE_SURFACE_STYLE,
                        transform: reduceMotion ? undefined : "perspective(700px) rotateY(-14deg) scale(0.9)",
                      }}
                    >
                      <img
                        src={nextImage}
                        alt=""
                        aria-hidden="true"
                        className="h-28 w-full object-contain"
                        loading="lazy"
                      />
                    </button>
                  )}
                </div>

                {images.length > 1 && (
                  <div className="relative z-10 mt-3 flex flex-wrap items-center justify-between gap-2 border-t pt-2.5 sm:mt-4 sm:pt-3" style={{ borderColor: "var(--theme-stage-border, var(--clr-border))" }}>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => stepImage(isRTL ? 1 : -1)}
                        aria-label={c.formeHoodiesPrevAria}
                        className="inline-flex min-h-[44px] min-w-[44px] touch-manipulation items-center justify-center border transition hover:opacity-80"
                        style={INACTIVE_PILL_STYLE}
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => stepImage(isRTL ? -1 : 1)}
                        aria-label={c.formeHoodiesNextAria}
                        className="inline-flex min-h-[44px] min-w-[44px] touch-manipulation items-center justify-center border transition hover:opacity-80"
                        style={INACTIVE_PILL_STYLE}
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {images.slice(0, 6).map((img, idx) => {
                        const isActive = idx === safeImageIdx;
                        const label = angleLabels[idx] ?? `${idx + 1}`;
                        return (
                          <button
                            key={`${img}-${idx}`}
                            type="button"
                            onClick={() => {
                              setSlideDirection(idx >= safeImageIdx ? 1 : -1);
                              setActiveImageIdx(idx);
                            }}
                            className="inline-flex min-h-[44px] min-w-[44px] touch-manipulation items-center gap-1.5 border px-2.5 py-1 text-xs font-semibold transition"
                            style={isActive ? ACTIVE_PILL_STYLE : INACTIVE_PILL_STYLE}
                          >
                            <img
                              src={img}
                              alt=""
                              aria-hidden="true"
                              className="h-6 w-6 rounded object-contain"
                              loading="lazy"
                            />
                            <span className="hidden sm:inline">{label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>

            <motion.div
              className="min-w-0 lg:col-span-5 flex flex-col gap-4 sm:gap-5"
              initial={reduceMotion ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ ...FORME_SPRING, delay: reduceMotion ? 0 : 0.06 }}
            >
              <div>
                <p className="text-xs font-bold uppercase tracking-widest opacity-60">
                  {c.formeHoodiesEyebrow}
                </p>
                <h1 className="mt-1.5 text-2xl font-black tracking-tight sm:text-3xl">
                  {fallbackPrimary.name}
                </h1>

                {fallbackPrimary.reviewStats && fallbackPrimary.reviewStats.reviewCount > 0 && (
                  <div className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold opacity-80">
                    <Star className="h-3.5 w-3.5 fill-current" />
                    <span dir="ltr">{fallbackPrimary.reviewStats.avgRating.toFixed(1)}</span>
                    <span dir="ltr">({fallbackPrimary.reviewStats.reviewCount})</span>
                  </div>
                )}

                <div className="mt-3 flex flex-wrap items-baseline gap-3">
                  <span dir="ltr" className="text-2xl font-black tracking-tight sm:text-3xl">
                    {formatAmount(unitPrice)} {currency}
                  </span>
                  {showDiscountBadge && comparePrice && (
                    <span dir="ltr" className="text-base font-medium line-through opacity-45">
                      {formatAmount(comparePrice)} {currency}
                    </span>
                  )}
                </div>

                {fallbackPrimary.description && (
                  <p className="mt-2.5 text-sm leading-relaxed opacity-75">
                    {fallbackPrimary.description}
                  </p>
                )}
              </div>

              {scarcityEnabled && (
                <div
                  className="flex min-w-0 flex-wrap items-center justify-between gap-2 border px-3.5 py-2.5 text-xs font-bold"
                  style={STAGE_SURFACE_STYLE}
                >
                  <span className="inline-flex min-w-0 items-center gap-1.5">
                    <Flame className="h-4 w-4 shrink-0" />
                    <span className="min-w-0">{scarcityOffer?.label || c.offerBestValue}</span>
                  </span>
                  {countdownLeft > 0 && (
                    <span dir="ltr" className="font-mono text-xs font-black tabular-nums">
                      {formatCountdown(countdownLeft)}
                    </span>
                  )}
                </div>
              )}

              {fallbackPrimary.variantOptions && fallbackPrimary.variantOptions.length > 0 && (
                <div className="space-y-4">
                  {fallbackPrimary.variantOptions.map((group) => {
                    const isColor = /color|colour|couleur|shade|coloris|لون|درجة/i.test(group.name);
                    const activeVal = selectedOptions[group.name] ?? group.values[0]?.value;
                    return (
                      <div key={group.name} className="space-y-2">
                        <div className="flex min-w-0 items-center justify-between gap-2 text-xs font-bold uppercase tracking-wider">
                          <span className="opacity-70">{group.name}</span>
                          <span>{activeVal}</span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {group.values.map((val) => {
                            const selected = activeVal === val.value;
                            const swatchHex = isColor
                              ? val.hexColor || resolveColorHex(val.value, "var(--clr-primary)")
                              : null;
                            return (
                              <button
                                key={val.value}
                                type="button"
                                onClick={() => handleSelectOption(group.name, val.value)}
                                className="inline-flex min-h-[44px] min-w-[44px] touch-manipulation items-center justify-center gap-2 border px-3.5 py-2 text-xs font-bold transition"
                                style={selected ? ACTIVE_PILL_STYLE : INACTIVE_PILL_STYLE}
                              >
                                {swatchHex && (
                                  <span
                                    aria-hidden="true"
                                    className="h-4 w-4 shrink-0 rounded-full border"
                                    style={{
                                      backgroundColor: swatchHex,
                                      borderColor: "var(--theme-stage-border, var(--clr-border))",
                                    }}
                                  />
                                )}
                                <span>{val.value}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {!bundlesDisabled && bundleTiers.length > 1 && (
                <div className="space-y-2.5">
                  <p className="text-xs font-bold uppercase tracking-wider opacity-70">
                    {c.formeHoodiesBundleTitle}
                  </p>
                  <div className="space-y-2">
                    {bundleTiers.map((tier, idx) => {
                      const isSelected = idx === selectedBundleIdx;
                      return (
                        <button
                          key={tier.id}
                          type="button"
                          onClick={() => handleSelectBundle(idx, tier.quantity)}
                          className="flex w-full min-h-[44px] min-w-0 touch-manipulation items-center justify-between gap-2.5 sm:gap-3 border px-3.5 sm:px-4 py-2.5 sm:py-3 text-start transition"
                          style={isSelected ? ACTIVE_PILL_STYLE : STAGE_SURFACE_STYLE}
                        >
                          <div className="flex min-w-0 items-center gap-2.5">
                            <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[10px] font-black">
                              {isSelected ? <Check className="h-3 w-3" /> : tier.quantity}
                            </span>
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-sm font-bold">{tier.label}</span>
                                {tier.badge && (
                                  <span
                                    dir="ltr"
                                    className="border px-2 py-0.5 text-[10px] font-extrabold uppercase"
                                    style={isSelected ? INACTIVE_PILL_STYLE : ACTIVE_PILL_STYLE}
                                  >
                                    {tier.badge}
                                  </span>
                                )}
                              </div>
                              {tier.freeShipping && (
                                <span className="mt-0.5 inline-flex items-center gap-1 text-[11px] opacity-80">
                                  <Truck className="h-3 w-3" />
                                  <span>{c.offerFreeShippingBadge}</span>
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="shrink-0 text-end">
                            <div dir="ltr" className="text-sm font-black tabular-nums">
                              {formatAmount(tier.total)} {currency}
                            </div>
                            {tier.savings > 0 && (
                              <div dir="ltr" className="text-[11px] opacity-75">
                                {c.formeHoodiesSummarySaved} {formatAmount(tier.savings)} {currency}
                              </div>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {activeBundle && (
                <div className="border p-4 space-y-3" style={STAGE_SURFACE_STYLE}>
                  <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider opacity-70">
                    <span>{c.formeHoodiesSummaryTitle}</span>
                    <span>{c.formeHoodiesCodBadge}</span>
                  </div>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-sm font-bold">{c.formeHoodiesSummaryTotal}</span>
                    <span dir="ltr" className="text-xl font-black tabular-nums">
                      {formatAmount(activeBundle.total)} {currency}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleScrollToOrder}
                    className="flex w-full min-h-[48px] touch-manipulation items-center justify-center gap-2 px-5 py-3 text-sm font-extrabold transition hover:opacity-90"
                    style={ACTIVE_PILL_STYLE}
                  >
                    <span>{c.formeHoodiesOrderCta}</span>
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                <div className="flex min-w-0 items-center gap-2 border px-3 py-2.5 text-xs font-semibold" style={STAGE_SURFACE_STYLE}>
                  <Ruler className="h-4 w-4 shrink-0 opacity-75" />
                  <span>{c.formeHoodiesFitCue}</span>
                </div>
                <div className="flex min-w-0 items-center gap-2 border px-3 py-2.5 text-xs font-semibold" style={STAGE_SURFACE_STYLE}>
                  <ShieldCheck className="h-4 w-4 shrink-0 opacity-75" />
                  <span>{c.formeHoodiesFabricCue}</span>
                </div>
                <div className="flex min-w-0 items-center gap-2 border px-3 py-2.5 text-xs font-semibold" style={STAGE_SURFACE_STYLE}>
                  <RefreshCw className="h-4 w-4 shrink-0 opacity-75" />
                  <span>{c.formeHoodiesExchangeCue}</span>
                </div>
              </div>
            </motion.div>
          </div>
        )}

        {products.length > 1 && (
          <motion.div
            className="mt-10 border-t pt-8"
            style={{ borderColor: "var(--theme-stage-border, var(--clr-border))" }}
            initial={reduceMotion ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={FORME_SPRING}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-black tracking-tight sm:text-xl">
                {c.formeHoodiesCatalogTitle}
              </h2>
              {categories.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveCategory("__all__")}
                    className="min-h-[44px] min-w-[44px] touch-manipulation border px-3.5 py-1.5 text-xs font-bold transition"
                    style={activeCategory === "__all__" ? ACTIVE_PILL_STYLE : INACTIVE_PILL_STYLE}
                  >
                    {c.formeHoodiesFilterAll}
                  </button>
                  {categories.map((cat) => (
                    <button
                      key={cat.slug}
                      type="button"
                      onClick={() => setActiveCategory(cat.slug)}
                      className="min-h-[44px] min-w-[44px] touch-manipulation border px-3.5 py-1.5 text-xs font-bold transition"
                      style={activeCategory === cat.slug ? ACTIVE_PILL_STYLE : INACTIVE_PILL_STYLE}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {filteredCatalog.slice(0, 8).map((item) => {
                const img = item.image || item.images?.[0] || null;
                return (
                  <a
                    key={item.id}
                    href={item.href || "#order-section"}
                    className="group flex min-w-0 flex-col overflow-hidden border p-2.5 sm:p-3 transition hover:-translate-y-0.5"
                    style={STAGE_SURFACE_STYLE}
                  >
                    <div className="relative aspect-[3/4] w-full overflow-hidden rounded-lg">
                      {img ? (
                        <img
                          src={img}
                          alt={item.name}
                          className="h-full w-full object-contain transition duration-300 group-hover:scale-105"
                          loading="lazy"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center opacity-30">
                          <Layers className="h-8 w-8" />
                        </div>
                      )}
                    </div>
                    <div className="mt-3 flex flex-1 flex-col justify-between gap-1.5">
                      <span className="line-clamp-2 text-xs font-bold sm:text-sm">
                        {item.name}
                      </span>
                      <div className="flex items-center justify-between gap-2">
                        <span dir="ltr" className="text-xs font-black tabular-nums sm:text-sm">
                          {formatAmount(item.price)} {currency}
                        </span>
                        <span className="text-[11px] font-bold opacity-65 group-hover:opacity-100">
                          {c.formeHoodiesViewProduct}
                        </span>
                      </div>
                    </div>
                  </a>
                );
              })}
            </div>
          </motion.div>
        )}
      </div>

      <AnimatePresence>
        {isZoomed && activeImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
            style={STAGE_BG_STYLE}
            onClick={() => setIsZoomed(false)}
          >
            <div
              className="relative flex max-h-[90vh] w-full max-w-4xl flex-col items-center justify-center border p-4 sm:p-6"
              style={STAGE_SURFACE_STYLE}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setIsZoomed(false)}
                aria-label={c.formeHoodiesCloseZoomAria}
                className="absolute end-3 top-3 inline-flex min-h-[44px] min-w-[44px] touch-manipulation items-center justify-center border"
                style={INACTIVE_PILL_STYLE}
              >
                <X className="h-5 w-5" />
              </button>
              <img
                src={activeImage}
                alt={fallbackPrimary?.name ?? ""}
                className="max-h-[75vh] w-full object-contain"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

export default FormeHoodiesMotion;
