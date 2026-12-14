import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import React, { useEffect, useMemo, useState } from "react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Film,
  Flame,
  Layers,
  Maximize2,
  Pause,
  Play,
  RefreshCw,
  Ruler,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
  X,
} from "lucide-react";
import { formatAmount } from "@/theme/utils/money";
import { resolveColorHex } from "@/theme/utils/showcase-mode";
import type { StoreFrontContent } from "@/theme/content/types";
import type { QuantityBundlesConfig, ScarcityOfferConfig, Streetwear3dMotionMode } from "@/theme/types";
import { arStreetwear3dMotion } from "@/theme/content/ar/streetwear-3d-motion";
import { arOffers } from "@/theme/content/ar/offers";
import { arOrderForm } from "@/theme/content/ar/order-form";

export interface Streetwear3dVariantItem {
  id: string;
  name: string;
  options: Record<string, string>;
  price: number;
  comparePrice?: number | null;
  inventory: number;
  image?: string | null;
}

export interface Streetwear3dVariantOptionGroup {
  name: string;
  values: Array<{
    value: string;
    hexColor?: string | null;
  }>;
}

export interface Streetwear3dOfferTier {
  id: string;
  quantity: number;
  discountPercent?: number;
  price?: number;
  label?: string;
  freeShipping?: boolean;
}

export interface Streetwear3dPrimaryProduct {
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
  variantOptions?: Streetwear3dVariantOptionGroup[];
  variants?: Streetwear3dVariantItem[];
  offers?: Streetwear3dOfferTier[];
}

export interface Streetwear3dCatalogItem {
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

export interface Streetwear3dMotionProps {
  product?: Streetwear3dPrimaryProduct | null;
  products?: Streetwear3dCatalogItem[];
  content?: StoreFrontContent;
  isRTL?: boolean;
  currency?: string;
  storeName?: string;
  motionMode?: Streetwear3dMotionMode;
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
  { id: "sw3d-1", quantity: 1, discountPercent: 0 },
  { id: "sw3d-2", quantity: 2, discountPercent: 10 },
  { id: "sw3d-3", quantity: 3, discountPercent: 20 },
] as const;

const STREETWEAR_SPRING = {
  type: "spring",
  stiffness: 280,
  damping: 26,
} as const;

type CineCameraPreset = "zoom" | "orbit" | "pan";
const CINE_CAMERA_SEQUENCE: readonly CineCameraPreset[] = ["zoom", "orbit", "pan"];

function getCineMotionProps(camera: CineCameraPreset, reduceMotion: boolean, isRTL: boolean) {
  if (reduceMotion) {
    return {
      initial: false as const,
      animate: { opacity: 1 },
      exit: undefined,
      transition: { duration: 0 },
    };
  }
  if (camera === "orbit") {
    const dir = isRTL ? -1 : 1;
    return {
      initial: { opacity: 0, rotateY: -6 * dir, scale: 0.98 },
      animate: { opacity: 1, rotateY: [-4 * dir, 2 * dir, 0], y: [4, -2, 0], scale: 1 },
      exit: { opacity: 0, rotateY: 6 * dir },
      transition: { duration: 1.5, ease: "easeOut" as const },
    };
  }
  if (camera === "pan") {
    const dir = isRTL ? -1 : 1;
    return {
      initial: { opacity: 0, x: 14 * dir },
      animate: { opacity: 1, x: [10 * dir, -4 * dir, 0] },
      exit: { opacity: 0, x: -14 * dir },
      transition: { duration: 1.35, ease: "easeOut" as const },
    };
  }
  return {
    initial: { opacity: 0, scale: 0.96 },
    animate: { opacity: 1, scale: [0.98, 1.03, 1] },
    exit: { opacity: 0, scale: 0.98 },
    transition: { duration: 1.4, ease: "easeOut" as const },
  };
}

const STAGE_SURFACE_STYLE: React.CSSProperties = {
  background: "var(--theme-stage-surface, var(--niche-surface, var(--clr-surface)))",
  borderColor: "var(--theme-stage-border, var(--niche-border, var(--clr-border)))",
  borderRadius: "var(--theme-stage-radius, var(--niche-radius, var(--radius-panel)))",
  boxShadow: "var(--theme-stage-shadow, var(--shadow-sm))",
  color: "var(--theme-stage-ink, var(--niche-ink, var(--clr-ink)))",
};

const ACTIVE_PILL_STYLE: React.CSSProperties = {
  background: "var(--theme-stage-accent, var(--niche-accent))",
  color: "var(--niche-accent-fg, var(--clr-bg))",
  borderColor: "var(--theme-stage-accent, var(--niche-accent))",
  borderRadius: "var(--radius-pill)",
};

const INACTIVE_PILL_STYLE: React.CSSProperties = {
  background: "var(--theme-stage-surface, var(--clr-surface))",
  color: "var(--theme-stage-ink, var(--clr-ink))",
  borderColor: "var(--theme-stage-border, var(--clr-border))",
  borderRadius: "var(--radius-pill)",
};

const ACTIVE_CIRCLE_STYLE: React.CSSProperties = {
  background: "var(--theme-stage-accent, var(--niche-accent))",
  color: "var(--niche-accent-fg, var(--clr-bg))",
  borderColor: "var(--theme-stage-accent, var(--niche-accent))",
};

const INACTIVE_CIRCLE_STYLE: React.CSSProperties = {
  background: "var(--theme-stage-surface, var(--clr-surface))",
  color: "var(--theme-stage-ink, var(--clr-ink))",
  borderColor: "var(--theme-stage-border, var(--clr-border))",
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

export const Streetwear3dMotion: React.FC<Streetwear3dMotionProps> = ({
  product = null,
  products = [],
  content,
  isRTL = true,
  currency = "DZD",
  storeName = "",
  motionMode = "cine-storyboard",
  quantityBundles = null,
  scarcityOffer = null,
}) => {
  const reduceMotion = Boolean(useReducedMotion());
  const c = useMemo(
    () => ({ ...arOffers, ...arOrderForm, ...arStreetwear3dMotion, ...content }),
    [content],
  );

  const fallbackPrimary = useMemo<Streetwear3dPrimaryProduct | null>(() => {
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
  const [isZoomed, setIsZoomed] = useState(false);
  const [activeMode, setActiveMode] = useState<Streetwear3dMotionMode>(motionMode);
  const [isStoryboardPlaying, setIsStoryboardPlaying] = useState(true);
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});
  const [selectedBundleIdx, setSelectedBundleIdx] = useState(0);
  const [activeCategory, setActiveCategory] = useState<string>("__all__");

  const safeImageIdx = images.length > 0 ? activeImageIdx % images.length : 0;
  const activeImage = images[safeImageIdx] ?? null;
  const activeCamera: CineCameraPreset = CINE_CAMERA_SEQUENCE[safeImageIdx % CINE_CAMERA_SEQUENCE.length] ?? "zoom";
  const isCineStoryboard = activeMode === "cine-storyboard";
  const prevImageIdx = images.length > 1 ? (safeImageIdx - 1 + images.length) % images.length : null;
  const nextImageIdx = images.length > 1 ? (safeImageIdx + 1) % images.length : null;
  const prevImage = prevImageIdx !== null ? images[prevImageIdx] ?? null : null;
  const nextImage = nextImageIdx !== null ? images[nextImageIdx] ?? null : null;

  useEffect(() => {
    setActiveMode(motionMode);
  }, [motionMode]);

  useEffect(() => {
    if (!isCineStoryboard || !isStoryboardPlaying || reduceMotion || isZoomed || images.length <= 1) return;
    const interval = window.setInterval(() => {
      setActiveImageIdx((prev) => (prev + 1) % images.length);
    }, 3400);
    return () => window.clearInterval(interval);
  }, [isCineStoryboard, isStoryboardPlaying, reduceMotion, isZoomed, images.length]);

  const cameraLabels: Record<CineCameraPreset, string> = useMemo(
    () => ({
      zoom: c.streetwear3dCineCameraZoom,
      orbit: c.streetwear3dCineCameraOrbit,
      pan: c.streetwear3dCineCameraPan,
    }),
    [c.streetwear3dCineCameraZoom, c.streetwear3dCineCameraOrbit, c.streetwear3dCineCameraPan],
  );

  const angleLabels = useMemo(
    () => [
      c.streetwear3dAngleFront,
      c.streetwear3dAngleBack,
      c.streetwear3dAngleModel,
      c.streetwear3dAngleDetails,
    ],
    [
      c.streetwear3dAngleFront,
      c.streetwear3dAngleBack,
      c.streetwear3dAngleModel,
      c.streetwear3dAngleDetails,
    ],
  );

  const optionGroups = useMemo<Streetwear3dVariantOptionGroup[]>(() => {
    if (!fallbackPrimary) return [];
    if (fallbackPrimary.variantOptions && fallbackPrimary.variantOptions.length > 0) {
      return fallbackPrimary.variantOptions.filter((g) => g.values.length > 0);
    }
    const variants = fallbackPrimary.variants ?? [];
    if (variants.length === 0) return [];
    const map = new Map<string, string[]>();
    for (const v of variants) {
      for (const [k, val] of Object.entries(v.options ?? {})) {
        if (!val) continue;
        const list = map.get(k) ?? [];
        if (!list.includes(val)) list.push(val);
        map.set(k, list);
      }
    }
    return Array.from(map.entries()).map(([name, values]) => ({
      name,
      values: values.map((value) => ({ value, hexColor: null })),
    }));
  }, [fallbackPrimary]);

  const effectiveOptions = useMemo(() => {
    const resolved: Record<string, string> = {};
    for (const group of optionGroups) {
      resolved[group.name] = selectedOptions[group.name] ?? group.values[0]?.value ?? "";
    }
    return resolved;
  }, [optionGroups, selectedOptions]);

  const matchedVariant = useMemo(() => {
    const variants = fallbackPrimary?.variants ?? [];
    if (variants.length === 0) return null;
    return (
      variants.find((v) =>
        optionGroups.every((g) => v.options?.[g.name] === effectiveOptions[g.name]),
      ) ?? variants[0] ?? null
    );
  }, [fallbackPrimary?.variants, optionGroups, effectiveOptions]);

  const unitPrice = matchedVariant?.price ?? fallbackPrimary?.price ?? 0;

  const bundleTiers = useMemo<ComputedBundleTier[]>(() => {
    if (!fallbackPrimary) return [];
    if (quantityBundles && !quantityBundles.enabled) {
      return [
        {
          id: "single",
          quantity: 1,
          total: unitPrice,
          rawTotal: unitPrice,
          savings: 0,
          label: `1×`,
          badge: null,
          freeShipping: false,
        },
      ];
    }
    if (quantityBundles?.enabled && quantityBundles.tiers && quantityBundles.tiers.length > 0) {
      return quantityBundles.tiers.map((t, idx) => {
        const qty = Math.max(1, t.qty);
        const rawTotal = unitPrice * qty;
        const val = Math.max(0, t.discountValue ?? 0);
        let total = rawTotal;
        let badgeText = t.badge?.trim() || null;
        if (t.discountType === "percent") {
          const pct = Math.min(90, val);
          total = Math.round(rawTotal * (1 - pct / 100));
          if (!badgeText && pct > 0) badgeText = `-${pct}%`;
        } else if (t.discountType === "fixed") {
          total = Math.max(0, rawTotal - val);
        } else if (t.discountType === "price" && val > 0) {
          total = val;
        }
        return {
          id: `custom-${idx}-${qty}`,
          quantity: qty,
          total,
          rawTotal,
          savings: Math.max(0, rawTotal - total),
          label: t.label?.trim() || `${qty}×`,
          badge: badgeText,
          freeShipping: Boolean(t.freeShipping),
        };
      });
    }
    if (fallbackPrimary.offers && fallbackPrimary.offers.length > 0) {
      return fallbackPrimary.offers.map((o, idx) => {
        const qty = Math.max(1, o.quantity);
        const rawTotal = unitPrice * qty;
        const total =
          typeof o.price === "number" && o.price > 0
            ? o.price * qty
            : Math.round(rawTotal * (1 - (o.discountPercent ?? 0) / 100));
        return {
          id: o.id || `offer-${idx}`,
          quantity: qty,
          total,
          rawTotal,
          savings: Math.max(0, rawTotal - total),
          label: o.label?.trim() || `${qty}×`,
          badge: o.freeShipping ? c.offerFreeShippingBadge : null,
          freeShipping: Boolean(o.freeShipping),
        };
      });
    }
    return DEFAULT_BUNDLES.map((b) => {
      const rawTotal = unitPrice * b.quantity;
      const total = Math.round(rawTotal * (1 - b.discountPercent / 100));
      return {
        id: b.id,
        quantity: b.quantity,
        total,
        rawTotal,
        savings: Math.max(0, rawTotal - total),
        label: `${b.quantity}×`,
        badge: b.discountPercent > 0 ? `-${b.discountPercent}%` : null,
        freeShipping: b.quantity >= 2,
      };
    });
  }, [fallbackPrimary, quantityBundles, unitPrice, c.offerFreeShippingBadge]);

  const activeTier = bundleTiers[selectedBundleIdx % Math.max(1, bundleTiers.length)] ?? bundleTiers[0] ?? null;

  const scarcityEnabled = scarcityOffer?.enabled === true;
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
        setActiveImageIdx((prev) => (prev - 1 + images.length) % images.length);
      } else if (e.key === "ArrowRight" && images.length > 1) {
        setActiveImageIdx((prev) => (prev + 1) % images.length);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isZoomed, images.length]);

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

  const renderPrice = (amount: number) => (
    <span dir="ltr" className="inline-flex items-baseline gap-1 font-extrabold tabular-nums">
      <span>{formatAmount(amount)}</span>
      <span className="text-[0.72em] font-semibold opacity-80">{currency}</span>
    </span>
  );

  if (!fallbackPrimary && products.length === 0) {
    return null;
  }

  return (
    <section
      dir={isRTL ? "rtl" : "ltr"}
      aria-label={fallbackPrimary?.name ?? storeName}
      className="w-full overflow-x-clip py-3.5 sm:py-8"
      style={{
        background: "var(--theme-stage-bg, var(--niche-bg, var(--clr-bg)))",
        color: "var(--theme-stage-ink, var(--niche-ink, var(--clr-ink)))",
      }}
    >
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-3 sm:gap-6 sm:px-5">
        {fallbackPrimary && (
          <div className="grid grid-cols-1 gap-4 sm:gap-5 lg:grid-cols-12 lg:items-start">
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={STREETWEAR_SPRING}
              style={STAGE_SURFACE_STYLE}
              className="relative flex flex-col gap-3 overflow-hidden overflow-x-clip border p-3 sm:gap-4 sm:p-5 lg:col-span-7"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className="inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-black uppercase tracking-[0.18em]"
                  style={{
                    background: "var(--theme-stage-accent, var(--niche-accent, var(--clr-primary)))",
                    color: "var(--niche-accent-fg, var(--clr-bg))",
                    borderRadius: "var(--theme-stage-radius, var(--radius-pill))",
                  }}
                >
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{c.streetwear3dEyebrow}</span>
                </span>

                {fallbackPrimary.reviewStats && fallbackPrimary.reviewStats.reviewCount > 0 && (
                  <div
                    className="inline-flex items-center gap-1.5 border px-2.5 py-1 text-xs font-semibold"
                    style={{
                      borderColor: "var(--theme-stage-border, var(--clr-border))",
                      borderRadius: "var(--radius-pill)",
                    }}
                  >
                    <Star className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                    <span dir="ltr">{fallbackPrimary.reviewStats.avgRating.toFixed(1)}</span>
                    <span className="opacity-70" dir="ltr">
                      ({fallbackPrimary.reviewStats.reviewCount})
                    </span>
                  </div>
                )}
              </div>

              <div
                data-motion-mode={activeMode}
                className="relative flex min-h-[240px] items-center justify-center overflow-hidden overflow-x-clip border p-2.5 sm:min-h-[400px] sm:p-5"
                style={{
                  background: "var(--theme-stage-spotlight, var(--theme-stage-surface))",
                  borderColor: "var(--theme-stage-border, var(--clr-border))",
                  borderRadius: "var(--theme-stage-radius, var(--radius-panel))",
                  perspective: isCineStoryboard ? "900px" : "1200px",
                }}
              >
                {isCineStoryboard && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-8 bottom-3 h-2.5 border-b-2 opacity-20"
                    style={{
                      borderColor: "var(--theme-stage-ink, var(--clr-ink))",
                      background: "var(--theme-stage-surface, var(--clr-surface))",
                      borderRadius: "var(--theme-stage-radius, var(--radius-panel))",
                    }}
                  />
                )}

                {!isCineStoryboard && prevImage && prevImageIdx !== null && (
                  <motion.button
                    type="button"
                    onClick={() => {
                      setIsStoryboardPlaying(false);
                      setActiveImageIdx(prevImageIdx);
                    }}
                    aria-label={c.streetwear3dPrevAngleAria}
                    animate={{ rotateY: isRTL ? -16 : 16, scale: 0.86 }}
                    whileHover={reduceMotion ? undefined : { scale: 0.9, opacity: 0.85 }}
                    className="hidden sm:block absolute left-3 top-1/2 z-10 min-h-[44px] min-w-[44px] w-24 -translate-y-1/2 overflow-hidden border opacity-60 transition-opacity hover:opacity-90 md:w-28"
                    style={{
                      borderColor: "var(--theme-stage-border, var(--clr-border))",
                      borderRadius: "var(--theme-stage-radius, var(--radius-card))",
                      aspectRatio: "3 / 4",
                    }}
                  >
                    <img
                      src={prevImage}
                      alt={fallbackPrimary.name}
                      className="h-full w-full object-cover"
                      loading="lazy"
                    />
                  </motion.button>
                )}

                <AnimatePresence mode="wait" initial={false}>
                  {activeImage ? (
                    isCineStoryboard ? (
                      <motion.div
                        key={`cine-${activeImage}-${safeImageIdx}-${activeCamera}`}
                        {...getCineMotionProps(activeCamera, reduceMotion, isRTL)}
                        className="relative z-20 flex h-[220px] max-h-[240px] w-full max-w-[190px] items-center justify-center overflow-hidden sm:h-auto sm:max-h-[420px] sm:max-w-[340px]"
                        style={{
                          borderRadius: "var(--theme-stage-radius, var(--radius-card))",
                          aspectRatio: "3 / 4",
                        }}
                      >
                        <img
                          src={activeImage}
                          alt={fallbackPrimary.name}
                          className="h-full w-full object-contain drop-shadow-2xl"
                        />
                      </motion.div>
                    ) : (
                      <motion.div
                        key={`${activeImage}-${safeImageIdx}`}
                        initial={reduceMotion ? false : { opacity: 0, scale: 0.94, rotateY: isRTL ? -8 : 8 }}
                        animate={{ opacity: 1, scale: 1, rotateY: 0 }}
                        exit={reduceMotion ? undefined : { opacity: 0, scale: 0.95, rotateY: isRTL ? 8 : -8 }}
                        transition={STREETWEAR_SPRING}
                        className="relative z-20 flex h-[220px] max-h-[240px] w-full max-w-[190px] items-center justify-center overflow-hidden sm:h-auto sm:max-h-[420px] sm:max-w-[340px]"
                        style={{
                          borderRadius: "var(--theme-stage-radius, var(--radius-card))",
                          aspectRatio: "3 / 4",
                        }}
                      >
                        <img
                          src={activeImage}
                          alt={fallbackPrimary.name}
                          className="h-full w-full object-contain drop-shadow-2xl"
                        />
                      </motion.div>
                    )
                  ) : null}
                </AnimatePresence>

                {!isCineStoryboard && nextImage && nextImageIdx !== null && (
                  <motion.button
                    type="button"
                    onClick={() => {
                      setIsStoryboardPlaying(false);
                      setActiveImageIdx(nextImageIdx);
                    }}
                    aria-label={c.streetwear3dNextAngleAria}
                    animate={{ rotateY: isRTL ? 16 : -16, scale: 0.86 }}
                    whileHover={reduceMotion ? undefined : { scale: 0.9, opacity: 0.85 }}
                    className="hidden sm:block absolute right-3 top-1/2 z-10 min-h-[44px] min-w-[44px] w-24 -translate-y-1/2 overflow-hidden border opacity-60 transition-opacity hover:opacity-90 md:w-28"
                    style={{
                      borderColor: "var(--theme-stage-border, var(--clr-border))",
                      borderRadius: "var(--theme-stage-radius, var(--radius-card))",
                      aspectRatio: "3 / 4",
                    }}
                  >
                    <img
                      src={nextImage}
                      alt={fallbackPrimary.name}
                      className="h-full w-full object-cover"
                      loading="lazy"
                    />
                  </motion.button>
                )}

                {activeImage && (
                  <button
                    type="button"
                    onClick={() => setIsZoomed(true)}
                    aria-label={c.streetwear3dZoomAria}
                    className="absolute bottom-2.5 end-2.5 z-30 inline-flex h-11 w-11 min-h-[44px] min-w-[44px] touch-manipulation items-center justify-center border backdrop-blur-md transition-transform active:scale-95 sm:bottom-3 sm:end-3"
                    style={{
                      background: "var(--theme-stage-surface, var(--clr-surface))",
                      borderColor: "var(--theme-stage-border, var(--clr-border))",
                      borderRadius: "var(--radius-pill)",
                      color: "var(--theme-stage-ink, var(--clr-ink))",
                    }}
                  >
                    <Maximize2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}

                {images.length > 1 && (
                  <div className="absolute bottom-2.5 start-2.5 z-30 flex items-center gap-1.5 sm:bottom-3 sm:start-3">
                    <button
                      type="button"
                      onClick={() => {
                        setIsStoryboardPlaying(false);
                        setActiveImageIdx((prev) => (prev - 1 + images.length) % images.length);
                      }}
                      aria-label={c.streetwear3dPrevAngleAria}
                      className="inline-flex h-11 w-11 min-h-[44px] min-w-[44px] touch-manipulation items-center justify-center border backdrop-blur-md transition-transform active:scale-95"
                      style={{
                        background: "var(--theme-stage-surface, var(--clr-surface))",
                        borderColor: "var(--theme-stage-border, var(--clr-border))",
                        borderRadius: "var(--radius-pill)",
                      }}
                    >
                      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsStoryboardPlaying(false);
                        setActiveImageIdx((prev) => (prev + 1) % images.length);
                      }}
                      aria-label={c.streetwear3dNextAngleAria}
                      className="inline-flex h-11 w-11 min-h-[44px] min-w-[44px] touch-manipulation items-center justify-center border backdrop-blur-md transition-transform active:scale-95"
                      style={{
                        background: "var(--theme-stage-surface, var(--clr-surface))",
                        borderColor: "var(--theme-stage-border, var(--clr-border))",
                        borderRadius: "var(--radius-pill)",
                      }}
                    >
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-pressed={isCineStoryboard ? "true" : "false"}
                    onClick={() => setActiveMode("cine-storyboard")}
                    className="inline-flex min-h-[44px] min-w-[44px] touch-manipulation items-center gap-1.5 border px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider transition-colors"
                    style={isCineStoryboard ? ACTIVE_PILL_STYLE : INACTIVE_PILL_STYLE}
                  >
                    <Film className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{c.streetwear3dModeCine}</span>
                  </button>
                  <button
                    type="button"
                    aria-pressed={!isCineStoryboard ? "true" : "false"}
                    onClick={() => setActiveMode("3d-stage")}
                    className="inline-flex min-h-[44px] min-w-[44px] touch-manipulation items-center gap-1.5 border px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider transition-colors"
                    style={!isCineStoryboard ? ACTIVE_PILL_STYLE : INACTIVE_PILL_STYLE}
                  >
                    <span>{c.streetwear3dModeStage}</span>
                  </button>
                </div>

                {isCineStoryboard && (
                  <div className="flex items-center gap-2">
                    <span
                      className="inline-flex items-center gap-1.5 border px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider"
                      style={{
                        borderRadius: "var(--radius-pill)",
                        borderColor: "var(--theme-stage-border, var(--clr-border))",
                        background: "var(--theme-stage-surface, var(--clr-surface))",
                        color: "var(--theme-stage-ink, var(--clr-ink))",
                      }}
                    >
                      <span>{cameraLabels[activeCamera]}</span>
                      {images.length > 1 && (
                        <span dir="ltr">
                          {safeImageIdx + 1}/{images.length}
                        </span>
                      )}
                    </span>
                    {images.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setIsStoryboardPlaying((prev) => !prev)}
                        aria-label={isStoryboardPlaying ? c.streetwear3dCinePauseAria : c.streetwear3dCinePlayAria}
                        className="inline-flex h-11 w-11 min-h-[44px] min-w-[44px] touch-manipulation items-center justify-center border transition-colors"
                        style={INACTIVE_PILL_STYLE}
                      >
                        {isStoryboardPlaying ? (
                          <Pause className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <Play className="h-4 w-4" aria-hidden="true" />
                        )}
                      </button>
                    )}
                  </div>
                )}
              </div>

              {images.length > 0 && (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {images.slice(0, 6).map((imgUrl, idx) => {
                      const isCurrent = idx === safeImageIdx;
                      const label = angleLabels[idx] ?? `${idx + 1}`;
                      return (
                        <button
                          key={`${imgUrl}-${idx}`}
                          type="button"
                          onClick={() => {
                            setIsStoryboardPlaying(false);
                            setActiveImageIdx(idx);
                          }}
                          className="inline-flex min-h-[44px] min-w-[44px] touch-manipulation items-center justify-center gap-1.5 border px-3.5 py-2 text-xs font-bold uppercase tracking-wider transition-all"
                          style={isCurrent ? ACTIVE_PILL_STYLE : INACTIVE_PILL_STYLE}
                        >
                          <span>{label}</span>
                        </button>
                      );
                    })}
                  </div>
                  <span className="text-xs font-semibold opacity-70" dir="ltr">
                    {safeImageIdx + 1} / {images.length}
                  </span>
                </div>
              )}
            </motion.div>

            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ ...STREETWEAR_SPRING, delay: 0.05 }}
              style={STAGE_SURFACE_STYLE}
              className="flex flex-col gap-4 border p-4 sm:p-5 lg:col-span-5"
            >
              <div className="flex flex-col gap-2">
                <h2 className="text-xl font-black uppercase tracking-tight sm:text-2xl">
                  {fallbackPrimary.name}
                </h2>
                <div className="flex flex-wrap items-baseline gap-3">
                  <span
                    className="text-2xl font-black sm:text-3xl"
                    style={{ color: "var(--theme-stage-accent, var(--niche-accent))" }}
                  >
                    {renderPrice(unitPrice)}
                  </span>
                  {fallbackPrimary.comparePrice && fallbackPrimary.comparePrice > unitPrice && (
                    <span className="text-sm line-through opacity-55" dir="ltr">
                      {formatAmount(fallbackPrimary.comparePrice)} {currency}
                    </span>
                  )}
                </div>
              </div>

              {scarcityEnabled && (
                <div
                  className="flex flex-wrap items-center justify-between gap-2 border px-3 py-2 text-xs font-bold"
                  style={{
                    borderColor: "var(--theme-stage-accent, var(--niche-accent))",
                    borderRadius: "var(--theme-stage-radius, var(--radius-card))",
                  }}
                >
                  <span className="inline-flex items-center gap-1.5">
                    <Flame
                      className="h-4 w-4"
                      style={{ color: "var(--theme-stage-accent, var(--niche-accent))" }}
                      aria-hidden="true"
                    />
                    <span>{scarcityOffer?.label || c.streetwear3dCodBadge}</span>
                  </span>
                  {countdownLeft > 0 && (
                    <span
                      dir="ltr"
                      className="px-2 py-0.5 font-mono text-xs font-black"
                      style={{
                        background: "var(--theme-stage-accent, var(--niche-accent))",
                        color: "var(--niche-accent-fg, var(--clr-bg))",
                        borderRadius: "var(--radius-pill)",
                      }}
                    >
                      {formatCountdown(countdownLeft)}
                    </span>
                  )}
                </div>
              )}

              {optionGroups.length > 0 && (
                <div className="flex flex-col gap-3">
                  {optionGroups.map((group) => {
                    const isColorGroup = /color|colour|couleur|لون|اللون/i.test(group.name);
                    const activeVal = effectiveOptions[group.name];
                    return (
                      <div key={group.name} className="flex flex-col gap-1.5">
                        <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider">
                          <span className="opacity-75">{group.name}</span>
                          <span>{activeVal}</span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {group.values.map((val) => {
                            const selected = activeVal === val.value;
                            const swatchHex = isColorGroup
                              ? val.hexColor || resolveColorHex(val.value, "var(--clr-primary)")
                              : null;
                            return (
                              <button
                                key={val.value}
                                type="button"
                                onClick={() => handleSelectOption(group.name, val.value)}
                                className="inline-flex min-h-[44px] min-w-[44px] touch-manipulation items-center justify-center gap-2 border px-3.5 py-2 text-xs font-bold transition-all"
                                style={selected ? ACTIVE_PILL_STYLE : INACTIVE_PILL_STYLE}
                              >
                                {swatchHex && (
                                  <span
                                    className="h-3.5 w-3.5 shrink-0 rounded-full border"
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

              {bundleTiers.length > 0 && (
                <div className="flex flex-col gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider opacity-80">
                    <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{c.streetwear3dBundleTitle}</span>
                  </span>
                  <div className="grid grid-cols-1 gap-2">
                    {bundleTiers.map((tier, idx) => {
                      const isSelected = activeTier?.id === tier.id;
                      return (
                        <button
                          key={tier.id}
                          type="button"
                          onClick={() => handleSelectBundle(idx, tier.quantity)}
                          className="flex min-h-[52px] touch-manipulation items-center justify-between gap-2 border px-3 py-2.5 text-start transition-all"
                          style={{
                            borderColor: isSelected
                              ? "var(--theme-stage-accent, var(--niche-accent))"
                              : "var(--theme-stage-border, var(--clr-border))",
                            borderRadius: "var(--theme-stage-radius, var(--radius-card))",
                            background: isSelected ? "var(--theme-stage-spotlight)" : "transparent",
                          }}
                        >
                          <div className="flex items-center gap-2">
                            <span
                              className="inline-flex h-5 w-5 items-center justify-center rounded-full border text-[11px] font-black"
                              style={isSelected ? ACTIVE_CIRCLE_STYLE : INACTIVE_CIRCLE_STYLE}
                            >
                              {isSelected ? <Check className="h-3 w-3" aria-hidden="true" /> : tier.quantity}
                            </span>
                            <span className="text-sm font-bold">{tier.label}</span>
                            {tier.badge && (
                              <span
                                className="px-2 py-0.5 text-[10px] font-black uppercase"
                                style={{
                                  background: "var(--theme-stage-accent, var(--niche-accent))",
                                  color: "var(--niche-accent-fg, var(--clr-bg))",
                                  borderRadius: "var(--radius-pill)",
                                }}
                              >
                                {tier.badge}
                              </span>
                            )}
                          </div>
                          <div className="flex flex-col items-end">
                            <span className="text-sm font-black">{renderPrice(tier.total)}</span>
                            {tier.savings > 0 && (
                              <span className="text-[11px] font-semibold opacity-75">
                                {c.streetwear3dSummarySaved}: {renderPrice(tier.savings)}
                              </span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {activeTier && (
                <div
                  className="flex items-center justify-between border px-3.5 py-2.5"
                  style={{
                    borderColor: "var(--theme-stage-border, var(--clr-border))",
                    borderRadius: "var(--theme-stage-radius, var(--radius-card))",
                  }}
                >
                  <div className="flex flex-col">
                    <span className="text-[11px] font-bold uppercase tracking-wider opacity-70">
                      {c.streetwear3dSummaryTitle}
                    </span>
                    <span className="text-xs font-bold uppercase tracking-wider opacity-90">
                      {c.streetwear3dSummaryTotal}
                    </span>
                  </div>
                  <span
                    className="text-lg font-black"
                    style={{ color: "var(--theme-stage-accent, var(--niche-accent))" }}
                  >
                    {renderPrice(activeTier.total)}
                  </span>
                </div>
              )}

              <button
                type="button"
                onClick={handleScrollToOrder}
                className="flex min-h-[48px] w-full touch-manipulation items-center justify-center gap-2 px-5 py-3.5 text-sm font-black uppercase tracking-wider transition-transform active:scale-[0.99]"
                style={{
                  background: "var(--theme-stage-accent, var(--niche-accent))",
                  color: "var(--niche-accent-fg, var(--clr-bg))",
                  borderRadius: "var(--theme-stage-radius, var(--radius-button))",
                }}
              >
                <Truck className="h-4 w-4" aria-hidden="true" />
                <span>{c.streetwear3dOrderCta}</span>
              </button>

              <div className="grid grid-cols-1 gap-2 pt-1 text-xs opacity-85 sm:grid-cols-3">
                <div className="flex items-center gap-1.5">
                  <Ruler className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{c.streetwear3dFitCue}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{c.streetwear3dFabricCue}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <RefreshCw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{c.streetwear3dExchangeCue}</span>
                </div>
              </div>
            </motion.div>
          </div>
        )}

        {products.length > 1 && (
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={STREETWEAR_SPRING}
            style={STAGE_SURFACE_STYLE}
            className="flex flex-col gap-4 border p-4 sm:p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-base font-black uppercase tracking-wider sm:text-lg">
                {c.streetwear3dCatalogTitle}
              </h3>
              {categories.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setActiveCategory("__all__")}
                    className="inline-flex min-h-[44px] min-w-[44px] touch-manipulation items-center justify-center border px-3.5 py-2 text-xs font-bold uppercase"
                    style={{
                      background:
                        activeCategory === "__all__"
                          ? "var(--theme-stage-accent, var(--niche-accent))"
                          : "transparent",
                      color:
                        activeCategory === "__all__"
                          ? "var(--niche-accent-fg, var(--clr-bg))"
                          : "var(--theme-stage-ink, var(--clr-ink))",
                      borderColor:
                        activeCategory === "__all__"
                          ? "var(--theme-stage-accent, var(--niche-accent))"
                          : "var(--theme-stage-border, var(--clr-border))",
                      borderRadius: "var(--radius-pill)",
                    }}
                  >
                    {c.streetwear3dFilterAll}
                  </button>
                  {categories.map((cat) => (
                    <button
                      key={cat.slug}
                      type="button"
                      onClick={() => setActiveCategory(cat.slug)}
                      className="inline-flex min-h-[44px] min-w-[44px] touch-manipulation items-center justify-center border px-3.5 py-2 text-xs font-bold uppercase"
                      style={{
                        background:
                          activeCategory === cat.slug
                            ? "var(--theme-stage-accent, var(--niche-accent))"
                            : "transparent",
                        color:
                          activeCategory === cat.slug
                            ? "var(--niche-accent-fg, var(--clr-bg))"
                            : "var(--theme-stage-ink, var(--clr-ink))",
                        borderColor:
                          activeCategory === cat.slug
                            ? "var(--theme-stage-accent, var(--niche-accent))"
                            : "var(--theme-stage-border, var(--clr-border))",
                        borderRadius: "var(--radius-pill)",
                      }}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {filteredCatalog.slice(0, 8).map((item) => {
                const thumb = item.image || item.images?.[0] || null;
                return (
                  <a
                    key={item.id}
                    href={item.href ?? "#"}
                    className="group flex flex-col gap-2 overflow-hidden border p-2.5 transition-transform hover:-translate-y-1"
                    style={{
                      borderColor: "var(--theme-stage-border, var(--clr-border))",
                      borderRadius: "var(--theme-stage-radius, var(--radius-card))",
                    }}
                  >
                    <div
                      className="relative w-full overflow-hidden"
                      style={{
                        aspectRatio: "3 / 4",
                        borderRadius: "var(--theme-stage-radius, var(--radius-card))",
                        background: "var(--theme-stage-spotlight)",
                      }}
                    >
                      {thumb && (
                        <img
                          src={thumb}
                          alt={item.name}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                          loading="lazy"
                        />
                      )}
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="line-clamp-1 text-xs font-bold sm:text-sm">{item.name}</span>
                      <div className="flex items-center justify-between gap-1 text-xs font-black">
                        <span style={{ color: "var(--theme-stage-accent, var(--niche-accent))" }}>
                          {renderPrice(item.price)}
                        </span>
                        <span className="opacity-70">{c.streetwear3dViewProduct}</span>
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
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduceMotion ? undefined : { opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-md"
            style={{ background: "var(--theme-stage-bg, var(--clr-bg))" }}
            onClick={() => setIsZoomed(false)}
          >
            <button
              type="button"
              onClick={() => setIsZoomed(false)}
              aria-label={c.streetwear3dZoomAria}
              className="absolute end-4 top-4 inline-flex h-11 w-11 items-center justify-center border"
              style={{
                background: "var(--theme-stage-surface, var(--clr-surface))",
                borderColor: "var(--theme-stage-border, var(--clr-border))",
                borderRadius: "var(--radius-pill)",
              }}
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
            <img
              src={activeImage}
              alt={fallbackPrimary?.name ?? ""}
              className="max-h-[85vh] max-w-[92vw] object-contain"
              onClick={(e) => e.stopPropagation()}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

export default Streetwear3dMotion;
