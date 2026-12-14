import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Eye,
  Flame,
  Layers,
  Maximize2,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
  X,
} from "lucide-react";
import { formatAmount } from "@/theme/utils/money";
import { resolveColorHex } from "@/theme/utils/showcase-mode";
import type { StoreFrontContent } from "@/theme/content/types";
import type { QuantityBundlesConfig, ScarcityOfferConfig } from "@/theme/types";
import { arEyewearOneFrameMotion } from "@/theme/content/ar/eyewear-one-frame-motion";
import { arOffers } from "@/theme/content/ar/offers";
import { arOrderForm } from "@/theme/content/ar/order-form";

export interface EyewearOneFrameVariantItem {
  id: string;
  name: string;
  options: Record<string, string>;
  price: number;
  comparePrice?: number | null;
  inventory: number;
  image?: string | null;
}

export interface EyewearOneFrameVariantOptionGroup {
  name: string;
  values: Array<{
    value: string;
    hexColor?: string | null;
  }>;
}

export interface EyewearOneFrameOfferTier {
  id: string;
  quantity: number;
  discountPercent?: number;
  price?: number;
  label?: string;
  freeShipping?: boolean;
}

export interface EyewearOneFramePrimaryProduct {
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
  variantOptions?: EyewearOneFrameVariantOptionGroup[];
  variants?: EyewearOneFrameVariantItem[];
  offers?: EyewearOneFrameOfferTier[];
}

export interface EyewearOneFrameCatalogItem {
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

export interface EyewearOneFrameMotionProps {
  product?: EyewearOneFramePrimaryProduct | null;
  products?: EyewearOneFrameCatalogItem[];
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
  { id: "eof-1", quantity: 1, discountPercent: 0 },
  { id: "eof-2", quantity: 2, discountPercent: 12 },
  { id: "eof-3", quantity: 3, discountPercent: 20 },
] as const;

type StyleSwitchId = "DEFAULT" | "BUSINESS" | "STREET" | "ACTIVE" | "COUTURE";

const STUDIO_SPRING = {
  type: "spring",
  stiffness: 250,
  damping: 28,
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
  color: "var(--theme-stage-ink, var(--niche-ink, var(--clr-ink)))",
};

const STAGE_FRAME_STYLE: React.CSSProperties = {
  background: "var(--theme-stage-bg, var(--clr-bg))",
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
  background: "var(--theme-stage-bg, var(--clr-bg))",
  color: "var(--theme-stage-ink, var(--niche-ink, var(--clr-ink)))",
  borderColor: "var(--theme-stage-border, var(--clr-border))",
  borderRadius: "var(--radius-pill)",
};

const SCARCITY_BANNER_STYLE: React.CSSProperties = {
  background: "var(--theme-stage-surface, var(--clr-surface))",
  borderColor: "var(--theme-stage-ink, var(--clr-ink))",
  color: "var(--theme-stage-ink, var(--clr-ink))",
  borderRadius: "var(--theme-stage-radius, var(--radius-panel))",
};

const ACCENT_ICON_STYLE: React.CSSProperties = {
  color: "var(--theme-stage-accent, var(--clr-primary))",
};

const BORDER_COLOR_STYLE: React.CSSProperties = {
  borderColor: "var(--theme-stage-border, var(--clr-border))",
};

function syncOrderFormOption(optionName: string, value: string): void {
  if (typeof document === "undefined") return;
  const orderSection = document.getElementById("order-section");
  if (!orderSection) return;
  const buttons = orderSection.querySelectorAll<HTMLButtonElement>(".variant-opt");
  for (const btn of buttons) {
    if (btn.dataset.option === optionName && btn.dataset.value === value) {
      btn.click();
      return;
    }
  }
}

function syncOrderFormQuantity(qty: number): void {
  if (typeof document === "undefined") return;
  const orderSection = document.getElementById("order-section");
  if (!orderSection) return;
  const tiers = orderSection.querySelectorAll<HTMLElement>(".qty-tier, .tier-label");
  for (const tier of tiers) {
    const tierQty = Number(tier.dataset.qty);
    if (tierQty === qty) {
      tier.click();
      return;
    }
  }
  const qtyInput = orderSection.querySelector<HTMLInputElement>("#qty-input");
  if (qtyInput) {
    qtyInput.value = String(qty);
    qtyInput.dispatchEvent(new Event("change", { bubbles: true }));
    qtyInput.dispatchEvent(new Event("input", { bubbles: true }));
  }
}

export const EyewearOneFrameMotion: React.FC<EyewearOneFrameMotionProps> = ({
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
    () => ({ ...arOffers, ...arOrderForm, ...arEyewearOneFrameMotion, ...content }),
    [content],
  );

  const fallbackPrimary = useMemo<EyewearOneFramePrimaryProduct | null>(() => {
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

  const [activeStyle, setActiveStyle] = useState<StyleSwitchId>("DEFAULT");
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [slideDirection, setSlideDirection] = useState<1 | -1>(1);
  const [isZoomed, setIsZoomed] = useState(false);
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});
  const [selectedBundleIdx, setSelectedBundleIdx] = useState(0);
  const [activeCategory, setActiveCategory] = useState<string>("__all__");
  const touchStartXRef = useRef<number | null>(null);

  const safeImageIdx = images.length > 0 ? activeImageIdx % images.length : 0;
  const activeImage = images[safeImageIdx] ?? null;

  const styleOptions = useMemo(
    () => [
      { id: "DEFAULT" as const, label: c.eyewearOneFrameStyleDefault },
      { id: "BUSINESS" as const, label: c.eyewearOneFrameStyleBusiness },
      { id: "STREET" as const, label: c.eyewearOneFrameStyleStreet },
      { id: "ACTIVE" as const, label: c.eyewearOneFrameStyleActive },
      { id: "COUTURE" as const, label: c.eyewearOneFrameStyleCouture },
    ],
    [
      c.eyewearOneFrameStyleDefault,
      c.eyewearOneFrameStyleBusiness,
      c.eyewearOneFrameStyleStreet,
      c.eyewearOneFrameStyleActive,
      c.eyewearOneFrameStyleCouture,
    ],
  );

  const angleLabels = useMemo(
    () => [
      c.eyewearOneFrameAngleFront,
      c.eyewearOneFrameAngleProfile,
      c.eyewearOneFrameAngleHinge,
      c.eyewearOneFrameAngleLens,
    ],
    [
      c.eyewearOneFrameAngleFront,
      c.eyewearOneFrameAngleProfile,
      c.eyewearOneFrameAngleHinge,
      c.eyewearOneFrameAngleLens,
    ],
  );

  const stageTransition = useMemo(() => {
    if (reduceMotion) {
      return {
        initial: false as const,
        animate: { opacity: 1, x: 0, scale: 1 },
        exit: undefined,
      };
    }
    return {
      initial: { opacity: 0, x: slideDirection * 24, scale: 0.98 },
      animate: { opacity: 1, x: 0, scale: 1 },
      exit: { opacity: 0, x: slideDirection * -24, scale: 0.98 },
    };
  }, [reduceMotion, slideDirection]);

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
          id: "eof-single",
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
          id: `eof-cfg-${tier.qty}-${idx}`,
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
          id: offer.id || `eof-offer-${idx}`,
          quantity: offer.quantity,
          total,
          rawTotal,
          savings,
          label: offer.label || (offer.quantity === 1 ? c.offerBuyOne : `${offer.quantity} ×`),
          badge: offer.discountPercent ? `-${offer.discountPercent}%` : savings > 0 ? c.eyewearOneFrameSummarySaved : null,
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
  }, [bundlesDisabled, quantityBundles, fallbackPrimary?.offers, unitPrice, c.offerBuyOne, c.eyewearOneFrameSummarySaved]);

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

  const handleSelectStyle = (styleId: StyleSwitchId, idx: number) => {
    setActiveStyle(styleId);
    if (images.length > 1) {
      const targetIdx = idx % images.length;
      setSlideDirection(targetIdx >= safeImageIdx ? 1 : -1);
      setActiveImageIdx(targetIdx);
    }
    if (fallbackPrimary?.variantOptions) {
      for (const group of fallbackPrimary.variantOptions) {
        const match = group.values.find(
          (v) => v.value.trim().toUpperCase() === styleId,
        );
        if (match) {
          handleSelectOption(group.name, match.value);
          break;
        }
      }
    }
  };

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
      data-eyewear-one-frame-stage="true"
      data-active-style={activeStyle}
      className="relative w-full overflow-x-clip py-4 sm:py-6 md:py-10"
      style={STAGE_BG_STYLE}
    >
      <div className="mx-auto max-w-6xl min-w-0 px-3.5 sm:px-6">
        {fallbackPrimary && (
          <div className="grid min-w-0 grid-cols-1 gap-5 sm:gap-8 lg:grid-cols-12 lg:items-start">
            <motion.div
              className="min-w-0 lg:col-span-7 space-y-3"
              initial={reduceMotion ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={STUDIO_SPRING}
            >
              <div
                tabIndex={0}
                onKeyDown={handleStageKeyDown}
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
                aria-label={fallbackPrimary.name}
                className="relative overflow-hidden border p-3 sm:p-5 focus:outline-none focus-visible:ring-2 focus-visible:ring-current"
                style={STAGE_FRAME_STYLE}
              >
                <div className="flex min-w-0 flex-wrap items-center justify-between gap-2 border-b pb-3" style={BORDER_COLOR_STYLE}>
                  <div className="flex min-w-0 flex-wrap items-center gap-2">
                    <span
                      className="inline-flex items-center gap-1.5 border px-3 py-1 text-[11px] font-bold uppercase tracking-widest"
                      style={INACTIVE_PILL_STYLE}
                    >
                      {storeName || c.eyewearOneFrameEyebrow}
                    </span>
                    <span className="min-w-0 break-words text-[11px] font-black uppercase tracking-[0.2em] opacity-65">
                      {c.eyewearOneFrameHeadline}
                    </span>
                  </div>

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
                        aria-label={c.eyewearOneFrameZoomAria}
                        className="inline-flex min-h-[44px] min-w-[44px] touch-manipulation items-center justify-center border transition hover:scale-105"
                        style={INACTIVE_PILL_STYLE}
                      >
                        <Maximize2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="relative flex min-h-[240px] w-full items-center justify-center py-3 sm:min-h-[380px] sm:py-6">
                  <AnimatePresence mode="wait">
                    {activeImage ? (
                      <motion.img
                        key={`${activeImage}-${activeStyle}`}
                        src={activeImage}
                        alt={fallbackPrimary.name}
                        className="max-h-[260px] w-full object-contain sm:max-h-[420px]"
                        initial={stageTransition.initial}
                        animate={stageTransition.animate}
                        exit={stageTransition.exit}
                        transition={STUDIO_SPRING}
                      />
                    ) : (
                      <div className="flex h-64 w-full items-center justify-center opacity-40">
                        <Layers className="h-12 w-12" />
                      </div>
                    )}
                  </AnimatePresence>
                </div>

                <div
                  className="flex min-w-0 flex-wrap items-center justify-between gap-2 border-t pt-3"
                  style={BORDER_COLOR_STYLE}
                >
                  <div className="flex min-w-0 flex-wrap items-center gap-1.5" role="tablist" aria-label={c.eyewearOneFrameSwitchLabel}>
                    <span className="px-2 text-[10px] font-black uppercase tracking-[0.22em] opacity-55">
                      {c.eyewearOneFrameSwitchLabel}
                    </span>
                    {styleOptions.map((styleOpt, idx) => {
                      const isActive = styleOpt.id === activeStyle;
                      return (
                        <button
                          key={styleOpt.id}
                          type="button"
                          role="tab"
                          aria-selected={isActive}
                          data-style-switch={styleOpt.id}
                          onClick={() => handleSelectStyle(styleOpt.id, idx)}
                          className="inline-flex min-h-[44px] min-w-[44px] touch-manipulation items-center justify-center border px-3 py-1.5 text-xs font-extrabold uppercase tracking-wider transition"
                          style={isActive ? ACTIVE_PILL_STYLE : INACTIVE_PILL_STYLE}
                        >
                          {styleOpt.label}
                        </button>
                      );
                    })}
                  </div>

                  {images.length > 1 && (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => stepImage(isRTL ? 1 : -1)}
                        aria-label={c.eyewearOneFramePrevAria}
                        className="inline-flex min-h-[44px] min-w-[44px] touch-manipulation items-center justify-center border transition hover:opacity-80"
                        style={INACTIVE_PILL_STYLE}
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => stepImage(isRTL ? -1 : 1)}
                        aria-label={c.eyewearOneFrameNextAria}
                        className="inline-flex min-h-[44px] min-w-[44px] touch-manipulation items-center justify-center border transition hover:opacity-80"
                        style={INACTIVE_PILL_STYLE}
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>

                {images.length > 1 && (
                  <div className="mt-2.5 flex min-w-0 flex-wrap items-center gap-1.5">
                    {images.slice(0, 4).map((img, idx) => {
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
                            alt={label}
                            className="h-6 w-6 rounded object-contain"
                          />
                          <span>{label}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </motion.div>

            <motion.div
              className="min-w-0 lg:col-span-5 space-y-5"
              initial={reduceMotion ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ ...STUDIO_SPRING, delay: reduceMotion ? 0 : 0.05 }}
            >
              <div className="space-y-2">
                <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-widest opacity-60">
                    {c.eyewearOneFrameEyebrow}
                  </span>
                  {fallbackPrimary.reviewStats && fallbackPrimary.reviewStats.reviewCount > 0 && (
                    <div className="flex items-center gap-1 text-xs font-semibold">
                      <Star className="h-3.5 w-3.5 fill-current" style={ACCENT_ICON_STYLE} />
                      <span dir="ltr">{fallbackPrimary.reviewStats.avgRating.toFixed(1)}</span>
                      <span className="opacity-60">({fallbackPrimary.reviewStats.reviewCount})</span>
                    </div>
                  )}
                </div>

                <h1 className="break-words text-2xl font-black tracking-tight sm:text-3xl">
                  {fallbackPrimary.name}
                </h1>

                <div className="flex min-w-0 flex-wrap items-baseline gap-3 pt-1">
                  <span dir="ltr" className="text-2xl font-black tracking-tight sm:text-3xl tabular-nums">
                    {formatAmount(unitPrice)} {currency}
                  </span>
                  {showDiscountBadge && comparePrice && (
                    <span dir="ltr" className="text-sm font-medium line-through opacity-45 tabular-nums">
                      {formatAmount(comparePrice)} {currency}
                    </span>
                  )}
                </div>
              </div>

              {scarcityEnabled && (
                <div
                  className="flex flex-wrap items-center justify-between gap-2 border px-3.5 py-2.5 text-xs font-bold"
                  style={SCARCITY_BANNER_STYLE}
                >
                  <span className="inline-flex items-center gap-1.5">
                    <Flame className="h-4 w-4 shrink-0" style={ACCENT_ICON_STYLE} />
                    <span>{scarcityOffer?.label || c.offerBestValue}</span>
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
                    const isColor = /color|colour|couleur|shade|coloris|model|موديل|لون|درجة/i.test(group.name);
                    const currentVal = selectedOptions[group.name] ?? group.values[0]?.value;
                    return (
                      <div key={group.name} className="space-y-2">
                        <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider">
                          <span className="opacity-70">{group.name}</span>
                          {currentVal && <span>{currentVal}</span>}
                        </div>
                        <div className="flex min-w-0 flex-wrap gap-2">
                          {group.values.map((val) => {
                            const selected = currentVal === val.value;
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
                    {c.eyewearOneFrameBundleTitle}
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
                                <span className="mt-0.5 inline-flex items-center gap-1 text-[11px] opacity-85">
                                  <Truck className="h-3 w-3" />
                                  <span>{c.offerFreeShippingBadge}</span>
                                </span>
                              )}
                            </div>
                          </div>
                          <div dir="ltr" className="shrink-0 text-end">
                            <div className="text-sm font-black tabular-nums">
                              {formatAmount(tier.total)} {currency}
                            </div>
                            {tier.savings > 0 && (
                              <div className="text-[11px] font-semibold opacity-75 tabular-nums">
                                -{formatAmount(tier.savings)} {currency}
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
                    <span>{c.eyewearOneFrameSummaryTitle}</span>
                    {activeBundle.savings > 0 && (
                      <span dir="ltr">
                        {c.eyewearOneFrameSummarySaved}: {formatAmount(activeBundle.savings)} {currency}
                      </span>
                    )}
                  </div>
                  <div className="flex items-baseline justify-between">
                    <span className="text-sm font-bold">{c.eyewearOneFrameSummaryTotal}</span>
                    <span dir="ltr" className="text-xl font-black tabular-nums">
                      {formatAmount(activeBundle.total)} {currency}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleScrollToOrder}
                    className="flex w-full min-h-[48px] touch-manipulation items-center justify-center gap-2 px-5 py-3 text-sm font-extrabold uppercase tracking-wider transition hover:opacity-90"
                    style={ACTIVE_PILL_STYLE}
                  >
                    <span>{c.eyewearOneFrameOrderCta}</span>
                  </button>
                  <p className="text-center text-[11px] font-semibold opacity-70">
                    {c.eyewearOneFrameCodBadge}
                  </p>
                </div>
              )}

              <div className="grid grid-cols-1 gap-2 pt-1 text-xs font-medium opacity-80">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 shrink-0" style={ACCENT_ICON_STYLE} />
                  <span>{c.eyewearOneFrameCraftCue}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Eye className="h-4 w-4 shrink-0" style={ACCENT_ICON_STYLE} />
                  <span>{c.eyewearOneFrameLensCue}</span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 shrink-0" style={ACCENT_ICON_STYLE} />
                  <span>{c.eyewearOneFrameDeliveryCue}</span>
                </div>
              </div>
            </motion.div>
          </div>
        )}

        {products.length > 1 && (
          <div className="mt-10 min-w-0 sm:mt-14 space-y-5">
            <div className="flex min-w-0 flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-black tracking-tight sm:text-xl">
                {c.eyewearOneFrameCatalogTitle}
              </h2>
              {categories.length > 0 && (
                <div className="flex min-w-0 flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveCategory("__all__")}
                    className="min-h-[44px] min-w-[44px] touch-manipulation border px-3.5 py-1.5 text-xs font-bold transition"
                    style={activeCategory === "__all__" ? ACTIVE_PILL_STYLE : INACTIVE_PILL_STYLE}
                  >
                    {c.eyewearOneFrameFilterAll}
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

            <div className="grid min-w-0 grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4 sm:gap-5">
              {filteredCatalog.slice(0, 8).map((item) => {
                const thumb = item.image || item.images?.[0] || null;
                return (
                  <a
                    key={item.id}
                    href={item.href || "#order-section"}
                    className="group flex min-w-0 flex-col overflow-hidden border p-3 transition hover:-translate-y-0.5"
                    style={STAGE_SURFACE_STYLE}
                  >
                    <div
                      className="flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-lg bg-white p-2"
                    >
                      {thumb ? (
                        <img
                          src={thumb}
                          alt={item.name}
                          className="h-full w-full object-contain transition duration-300 group-hover:scale-105"
                          loading="lazy"
                        />
                      ) : (
                        <Layers className="h-8 w-8 opacity-30" />
                      )}
                    </div>
                    <div className="mt-3 flex min-w-0 flex-1 flex-col justify-between gap-1.5">
                      <h3 className="line-clamp-2 text-xs font-bold sm:text-sm">{item.name}</h3>
                      <div className="flex min-w-0 items-baseline justify-between gap-2">
                        <span dir="ltr" className="text-xs font-black sm:text-sm tabular-nums">
                          {formatAmount(item.price)} {currency}
                        </span>
                        <span className="text-[11px] font-semibold opacity-65">
                          {c.eyewearOneFrameViewProduct}
                        </span>
                      </div>
                    </div>
                  </a>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <AnimatePresence>
        {isZoomed && activeImage && (
          <motion.div
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduceMotion ? undefined : { opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
            onClick={() => setIsZoomed(false)}
          >
            <div
              className="relative flex max-h-[90vh] w-full max-w-3xl flex-col items-center justify-center rounded-2xl border bg-white p-4 sm:p-6"
              style={STAGE_FRAME_STYLE}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setIsZoomed(false)}
                aria-label={c.eyewearOneFrameCloseZoomAria}
                className="absolute end-3 top-3 inline-flex min-h-[44px] min-w-[44px] touch-manipulation items-center justify-center border"
                style={INACTIVE_PILL_STYLE}
              >
                <X className="h-5 w-5" />
              </button>
              <img
                src={activeImage}
                alt={fallbackPrimary?.name || ""}
                className="max-h-[75vh] w-full object-contain"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

export default EyewearOneFrameMotion;
