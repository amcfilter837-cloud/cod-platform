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
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
  X,
} from "lucide-react";
import { formatCurrency } from "@/theme/utils/money";
import { resolveColorHex } from "@/theme/utils/showcase-mode";
import type { StoreFrontContent } from "@/theme/content/types";
import type { NarsAtelierMotionMode, QuantityBundlesConfig, ScarcityOfferConfig } from "@/theme/types";
import { arNarsAtelierMotion } from "@/theme/content/ar/nars-atelier-motion";
import { arOffers } from "@/theme/content/ar/offers";
import { arOrderForm } from "@/theme/content/ar/order-form";

export interface NarsAtelierVariantItem {
  id: string;
  name: string;
  options: Record<string, string>;
  price: number;
  comparePrice?: number | null;
  inventory: number;
  image?: string | null;
}

export interface NarsAtelierVariantOptionGroup {
  name: string;
  values: Array<{
    value: string;
    hexColor?: string | null;
  }>;
}

export interface NarsAtelierOfferTier {
  id: string;
  quantity: number;
  discountPercent?: number;
  price?: number;
  label?: string;
  freeShipping?: boolean;
}

export interface NarsAtelierPrimaryProduct {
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
  variantOptions?: NarsAtelierVariantOptionGroup[];
  variants?: NarsAtelierVariantItem[];
  offers?: NarsAtelierOfferTier[];
}

export interface NarsAtelierCatalogItem {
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

export interface NarsAtelierMotionProps {
  product?: NarsAtelierPrimaryProduct | null;
  products?: NarsAtelierCatalogItem[];
  content?: StoreFrontContent;
  isRTL?: boolean;
  currency?: string;
  storeName?: string;
  nicheKey?: string;
  motionMode?: NarsAtelierMotionMode;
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
  { id: "nars-1", quantity: 1, discountPercent: 0 },
  { id: "nars-2", quantity: 2, discountPercent: 10 },
  { id: "nars-3", quantity: 3, discountPercent: 20 },
] as const;

const ATELIER_SPRING = {
  type: "spring",
  stiffness: 320,
  damping: 30,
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

const ATELIER_SURFACE_STYLE: React.CSSProperties = {
  background: "var(--theme-stage-surface, var(--niche-surface, var(--clr-surface)))",
  borderColor: "var(--theme-stage-border, var(--niche-border, var(--clr-border)))",
  borderRadius: "var(--theme-stage-radius, var(--niche-radius, var(--radius-panel)))",
  boxShadow: "none",
  color: "var(--theme-stage-ink, var(--niche-ink, var(--clr-ink)))",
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

export const NarsAtelierMotion: React.FC<NarsAtelierMotionProps> = ({
  product = null,
  products = [],
  content,
  isRTL = true,
  currency = "DZD",
  storeName = "",
  nicheKey,
  motionMode = "cine-storyboard",
  quantityBundles = null,
  scarcityOffer = null,
}) => {
  const reduceMotion = Boolean(useReducedMotion());
  const c = useMemo(
    () => ({ ...arOffers, ...arOrderForm, ...arNarsAtelierMotion, ...content }),
    [content],
  );

  const fallbackPrimary = useMemo<NarsAtelierPrimaryProduct | null>(() => {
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
  const [variantImageOverride, setVariantImageOverride] = useState<string | null>(null);
  const [isZoomed, setIsZoomed] = useState(false);
  const [activeMode, setActiveMode] = useState<NarsAtelierMotionMode>(motionMode);
  const [isStoryboardPlaying, setIsStoryboardPlaying] = useState(true);
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});
  const [selectedBundleIdx, setSelectedBundleIdx] = useState(0);
  const [activeCategory, setActiveCategory] = useState<string>("__all__");

  const safeImageIdx = images.length > 0 ? activeImageIdx % images.length : 0;
  const activeImage = variantImageOverride ?? images[safeImageIdx] ?? null;
  const activeCamera: CineCameraPreset = CINE_CAMERA_SEQUENCE[safeImageIdx % CINE_CAMERA_SEQUENCE.length] ?? "zoom";
  const isCineStoryboard = activeMode === "cine-storyboard";

  useEffect(() => {
    setActiveMode(motionMode);
  }, [motionMode]);

  useEffect(() => {
    if (!isCineStoryboard || !isStoryboardPlaying || reduceMotion || isZoomed || images.length <= 1) return;
    const interval = window.setInterval(() => {
      setVariantImageOverride(null);
      setActiveImageIdx((prev) => (prev + 1) % images.length);
    }, 3400);
    return () => window.clearInterval(interval);
  }, [isCineStoryboard, isStoryboardPlaying, reduceMotion, isZoomed, images.length]);

  const cameraLabels: Record<CineCameraPreset, string> = useMemo(
    () => ({
      zoom: c.narsAtelierCineCameraZoom,
      orbit: c.narsAtelierCineCameraOrbit,
      pan: c.narsAtelierCineCameraPan,
    }),
    [c.narsAtelierCineCameraZoom, c.narsAtelierCineCameraOrbit, c.narsAtelierCineCameraPan],
  );

  const angleLabels = useMemo(
    () => [
      c.narsAtelierAngleFront,
      c.narsAtelierAngleSwatch,
      c.narsAtelierAngleTexture,
      c.narsAtelierAngleDetail,
    ],
    [
      c.narsAtelierAngleFront,
      c.narsAtelierAngleSwatch,
      c.narsAtelierAngleTexture,
      c.narsAtelierAngleDetail,
    ],
  );

  const optionGroups = useMemo<NarsAtelierVariantOptionGroup[]>(() => {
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
  const activeComparePrice = matchedVariant?.comparePrice ?? fallbackPrimary?.comparePrice;

  useEffect(() => {
    const vImg = matchedVariant?.image;
    if (!vImg) return;
    const idx = images.indexOf(vImg);
    if (idx >= 0) {
      setActiveImageIdx(idx);
      setVariantImageOverride(null);
    } else {
      setVariantImageOverride(vImg);
    }
  }, [matchedVariant?.image, images]);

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
          label: "1×",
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
        const total = typeof o.price === "number" && o.price > 0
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
  const initialCountdown = scarcityEnabled && typeof scarcityOffer?.countdownMinutes === "number" && scarcityOffer.countdownMinutes > 0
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
        setVariantImageOverride(null);
        setActiveImageIdx((prev) => (prev - 1 + images.length) % images.length);
      } else if (e.key === "ArrowRight" && images.length > 1) {
        setVariantImageOverride(null);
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
  };

  const handleSelectBundle = (idx: number, qty: number) => {
    setSelectedBundleIdx(idx);
    syncOrderFormQuantity(qty);
  };

  const handleOrderScroll = () => {
    const el = document.getElementById("order-section");
    if (el) {
      el.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    }
  };

  const formatTimer = (secs: number) => {
    const m = String(Math.floor(secs / 60)).padStart(2, "0");
    const s = String(secs % 60).padStart(2, "0");
    return `${m}:${s}`;
  };

  const hasBundlesToShow = !(quantityBundles && !quantityBundles.enabled) && bundleTiers.length > 1;

  return (
    <section
      dir={isRTL ? "rtl" : "ltr"}
      data-nars-atelier-stage
      data-niche={nicheKey}
      className="w-full overflow-x-clip py-4 sm:py-10 font-sans"
      style={{
        background: "var(--theme-stage-bg, var(--niche-bg, var(--clr-bg)))",
        color: "var(--theme-stage-ink, var(--niche-ink, var(--clr-ink)))",
      }}
    >
      <div className="mx-auto w-full max-w-6xl overflow-x-clip px-3.5 sm:px-6 space-y-6 sm:space-y-10">
        {fallbackPrimary && (
          <div className="grid grid-cols-1 gap-5 sm:gap-8 lg:grid-cols-12 lg:gap-12 items-start">
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={ATELIER_SPRING}
              className="lg:col-span-7 min-w-0 flex flex-col gap-3"
            >
              <div
                data-motion-mode={activeMode}
                className="relative aspect-[4/4.3] sm:aspect-[3/4] max-h-[54vh] sm:max-h-[72vh] w-full overflow-hidden border"
                style={
                  isCineStoryboard
                    ? {
                        background: "var(--theme-stage-bg, var(--clr-bg))",
                        borderColor: "var(--theme-stage-border, var(--clr-border))",
                        borderRadius: "var(--theme-stage-radius, var(--radius-panel))",
                        boxShadow: "none",
                        perspective: "900px",
                      }
                    : {
                        background: "var(--theme-stage-spotlight, var(--clr-plate))",
                        borderColor: "var(--theme-stage-border, var(--clr-border))",
                        borderRadius: "var(--theme-stage-radius, var(--radius-panel))",
                        boxShadow: "none",
                      }
                }
              >
                {isCineStoryboard && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-8 bottom-3 h-2.5 border-b-2 opacity-20"
                    style={{
                      borderColor: "var(--theme-stage-ink, var(--clr-ink))",
                      background: "var(--theme-stage-spotlight, var(--clr-plate))",
                      borderRadius: "var(--theme-stage-radius, var(--radius-panel))",
                    }}
                  />
                )}
                {activeImage && (
                  <AnimatePresence mode="wait" initial={false}>
                    {isCineStoryboard ? (
                      <motion.img
                        key={`cine-${activeImage}-${activeCamera}`}
                        src={activeImage}
                        alt={fallbackPrimary.name}
                        {...getCineMotionProps(activeCamera, reduceMotion, isRTL)}
                        className="relative z-10 h-full w-full object-contain p-4 sm:p-8"
                      />
                    ) : (
                      <motion.img
                        key={activeImage}
                        src={activeImage}
                        alt={fallbackPrimary.name}
                        initial={reduceMotion ? false : { opacity: 0, scale: 0.985 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={reduceMotion ? undefined : { opacity: 0, scale: 0.985 }}
                        transition={ATELIER_SPRING}
                        className="h-full w-full object-cover"
                      />
                    )}
                  </AnimatePresence>
                )}

                <button
                  type="button"
                  onClick={() => setIsZoomed(true)}
                  aria-label={c.narsAtelierZoomAria}
                  className="absolute bottom-3 end-3 z-20 inline-flex min-h-[44px] min-w-[44px] h-11 w-11 touch-manipulation items-center justify-center rounded-full border transition-transform hover:scale-105"
                  style={{
                    background: "var(--theme-stage-bg, var(--clr-bg))",
                    borderColor: "var(--theme-stage-border, var(--clr-border))",
                    color: "var(--theme-stage-ink, var(--clr-ink))",
                  }}
                >
                  <Maximize2 className="h-4 w-4" aria-hidden="true" />
                </button>

                {images.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setIsStoryboardPlaying(false);
                        setVariantImageOverride(null);
                        setActiveImageIdx((prev) => (prev - 1 + images.length) % images.length);
                      }}
                      aria-label={c.narsAtelierPrevAngleAria}
                      className="absolute top-1/2 start-3 z-20 -translate-y-1/2 inline-flex min-h-[44px] min-w-[44px] h-11 w-11 touch-manipulation items-center justify-center rounded-full border transition-opacity hover:opacity-80"
                      style={{
                        background: "var(--theme-stage-bg, var(--clr-bg))",
                        borderColor: "var(--theme-stage-border, var(--clr-border))",
                        color: "var(--theme-stage-ink, var(--clr-ink))",
                      }}
                    >
                      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsStoryboardPlaying(false);
                        setVariantImageOverride(null);
                        setActiveImageIdx((prev) => (prev + 1) % images.length);
                      }}
                      aria-label={c.narsAtelierNextAngleAria}
                      className="absolute top-1/2 end-3 z-20 -translate-y-1/2 inline-flex min-h-[44px] min-w-[44px] h-11 w-11 touch-manipulation items-center justify-center rounded-full border transition-opacity hover:opacity-80"
                      style={{
                        background: "var(--theme-stage-bg, var(--clr-bg))",
                        borderColor: "var(--theme-stage-border, var(--clr-border))",
                        color: "var(--theme-stage-ink, var(--clr-ink))",
                      }}
                    >
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-pressed={isCineStoryboard ? "true" : "false"}
                    onClick={() => setActiveMode("cine-storyboard")}
                    className="inline-flex min-h-[44px] min-w-[44px] touch-manipulation items-center gap-1.5 border px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider transition-colors"
                    style={
                      isCineStoryboard
                        ? {
                            borderRadius: "var(--theme-stage-radius, var(--radius-panel))",
                            background: "var(--theme-stage-accent, var(--clr-primary))",
                            color: "var(--niche-accent-fg, var(--clr-on-primary))",
                            borderColor: "var(--theme-stage-accent, var(--clr-primary))",
                          }
                        : {
                            borderRadius: "var(--theme-stage-radius, var(--radius-panel))",
                            background: "var(--theme-stage-surface, var(--clr-surface))",
                            color: "var(--niche-muted, var(--clr-muted))",
                            borderColor: "var(--theme-stage-border, var(--clr-border))",
                          }
                    }
                  >
                    <Film className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{c.narsAtelierModeCine}</span>
                  </button>
                  <button
                    type="button"
                    aria-pressed={!isCineStoryboard ? "true" : "false"}
                    onClick={() => setActiveMode("editorial")}
                    className="inline-flex min-h-[44px] min-w-[44px] touch-manipulation items-center gap-1.5 border px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider transition-colors"
                    style={
                      !isCineStoryboard
                        ? {
                            borderRadius: "var(--theme-stage-radius, var(--radius-panel))",
                            background: "var(--theme-stage-accent, var(--clr-primary))",
                            color: "var(--niche-accent-fg, var(--clr-on-primary))",
                            borderColor: "var(--theme-stage-accent, var(--clr-primary))",
                          }
                        : {
                            borderRadius: "var(--theme-stage-radius, var(--radius-panel))",
                            background: "var(--theme-stage-surface, var(--clr-surface))",
                            color: "var(--niche-muted, var(--clr-muted))",
                            borderColor: "var(--theme-stage-border, var(--clr-border))",
                          }
                    }
                  >
                    <span>{c.narsAtelierModeEditorial}</span>
                  </button>
                </div>

                {isCineStoryboard && (
                  <div className="flex items-center gap-2">
                    <span
                      className="inline-flex items-center gap-1.5 border px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider"
                      style={{
                        borderRadius: "var(--theme-stage-radius, var(--radius-panel))",
                        borderColor: "var(--theme-stage-border, var(--clr-border))",
                        background: "var(--theme-stage-surface, var(--clr-surface))",
                        color: "var(--niche-muted, var(--clr-muted))",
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
                        aria-label={isStoryboardPlaying ? c.narsAtelierCinePauseAria : c.narsAtelierCinePlayAria}
                        className="inline-flex min-h-[44px] min-w-[44px] h-11 w-11 touch-manipulation items-center justify-center border transition-colors"
                        style={{
                          borderRadius: "var(--theme-stage-radius, var(--radius-panel))",
                          borderColor: "var(--theme-stage-border, var(--clr-border))",
                          background: "var(--theme-stage-bg, var(--clr-bg))",
                          color: "var(--theme-stage-ink, var(--clr-ink))",
                        }}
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

              {images.length > 1 && (
                <div className="flex w-full max-w-full items-center gap-2 overflow-x-auto overflow-y-hidden py-1 overscroll-x-contain">
                  {images.slice(0, 8).map((img, idx) => {
                    const isSelected = idx === safeImageIdx;
                    const label = angleLabels[idx] ?? `${idx + 1}`;
                    return (
                      <button
                        key={`switcher-${idx}`}
                        type="button"
                        onClick={() => {
                          setIsStoryboardPlaying(false);
                          setVariantImageOverride(null);
                          setActiveImageIdx(idx);
                        }}
                        aria-label={label}
                        className="group flex min-h-[44px] min-w-[44px] shrink-0 touch-manipulation items-center gap-2 border p-1 pe-2.5 transition-colors"
                        style={
                          isSelected
                            ? {
                                borderRadius: "var(--theme-stage-radius, var(--radius-panel))",
                                borderColor: "var(--theme-stage-accent, var(--clr-primary))",
                                background: "var(--theme-stage-surface, var(--clr-surface))",
                              }
                            : {
                                borderRadius: "var(--theme-stage-radius, var(--radius-panel))",
                                borderColor: "var(--theme-stage-border, var(--clr-border))",
                                background: "var(--theme-stage-bg, var(--clr-bg))",
                              }
                        }
                      >
                        <img
                          src={img}
                          alt={fallbackPrimary.name}
                          className={`h-11 w-11 ${isCineStoryboard ? "object-contain p-0.5" : "object-cover"}`}
                          style={{ borderRadius: "var(--theme-stage-radius, var(--radius-panel))" }}
                          loading="lazy"
                        />
                        <span
                          className="text-[11px] font-semibold uppercase tracking-wider"
                          style={
                            isSelected
                              ? { color: "var(--theme-stage-ink, var(--clr-ink))" }
                              : { color: "var(--niche-muted, var(--clr-muted))" }
                          }
                        >
                          {label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </motion.div>

            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ ...ATELIER_SPRING, delay: reduceMotion ? 0 : 0.05 }}
              className="lg:col-span-5 min-w-0 flex flex-col gap-5 sm:gap-6 border p-4 sm:p-8"
              style={ATELIER_SURFACE_STYLE}
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em]"
                    style={{ color: "var(--niche-muted, var(--clr-muted))" }}
                  >
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{storeName || c.narsAtelierEyebrow}</span>
                  </span>
                  {fallbackPrimary.reviewStats && fallbackPrimary.reviewStats.reviewCount > 0 && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold">
                      <Star className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                      <span dir="ltr">{fallbackPrimary.reviewStats.avgRating.toFixed(1)}</span>
                      <span style={{ color: "var(--niche-muted, var(--clr-muted))" }} dir="ltr">
                        ({fallbackPrimary.reviewStats.reviewCount})
                      </span>
                    </span>
                  )}
                </div>

                <h1 className="text-2xl sm:text-3xl font-semibold leading-tight tracking-tight">
                  {fallbackPrimary.name}
                </h1>

                <div className="flex flex-wrap items-baseline gap-3">
                  <span className="text-2xl font-bold tracking-tight" dir="ltr">
                    {formatCurrency(unitPrice, currency)}
                  </span>
                  {typeof activeComparePrice === "number" && activeComparePrice > unitPrice && (
                    <span
                      className="text-sm line-through"
                      style={{ color: "var(--niche-muted, var(--clr-muted))" }}
                      dir="ltr"
                    >
                      {formatCurrency(activeComparePrice, currency)}
                    </span>
                  )}
                </div>

                {scarcityEnabled && (
                  <div
                    className="border p-3"
                    style={{
                      background: "var(--theme-stage-bg, var(--clr-bg))",
                      borderColor: "var(--theme-stage-border, var(--clr-border))",
                      borderRadius: "var(--theme-stage-radius, var(--radius-panel))",
                    }}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                      <span className="inline-flex items-center gap-1.5">
                        <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{scarcityOffer?.label?.trim() || c.lpScarcityDefaultLabel}</span>
                      </span>
                      {countdownLeft > 0 && (
                        <span className="font-mono font-bold" dir="ltr">
                          {formatTimer(countdownLeft)}
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {fallbackPrimary.description && (
                  <p
                    className="text-sm leading-relaxed line-clamp-3"
                    style={{ color: "var(--niche-muted, var(--clr-muted))" }}
                  >
                    {fallbackPrimary.description}
                  </p>
                )}
              </div>

              {optionGroups.length > 0 && (
                <div className="space-y-4 border-t pt-5" style={{ borderColor: "var(--theme-stage-border, var(--clr-border))" }}>
                  {optionGroups.map((group) => {
                    const isColor = /color|colour|couleur|لون|اللون|shade|teinte|درجة/i.test(group.name);
                    const activeVal = effectiveOptions[group.name];
                    return (
                      <div key={group.name} className="space-y-2.5">
                        <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider">
                          <span style={{ color: "var(--niche-muted, var(--clr-muted))" }}>{group.name}</span>
                          <span>{activeVal}</span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {group.values.map((val) => {
                            const isSelected = val.value === activeVal;
                            const swatchHex = isColor ? resolveColorHex(val.value, val.hexColor ?? "var(--clr-primary)") : null;
                            return (
                              <button
                                key={val.value}
                                type="button"
                                aria-pressed={isSelected ? "true" : "false"}
                                onClick={() => handleSelectOption(group.name, val.value)}
                                className="inline-flex min-h-[44px] min-w-[44px] touch-manipulation items-center justify-center gap-2 border px-3.5 py-2 text-xs font-semibold transition-colors"
                                style={
                                  isSelected
                                    ? {
                                        borderRadius: "var(--theme-stage-radius, var(--radius-panel))",
                                        background: "var(--theme-stage-accent, var(--clr-primary))",
                                        color: "var(--niche-accent-fg, var(--clr-on-primary))",
                                        borderColor: "var(--theme-stage-accent, var(--clr-primary))",
                                      }
                                    : {
                                        borderRadius: "var(--theme-stage-radius, var(--radius-panel))",
                                        background: "var(--theme-stage-bg, var(--clr-bg))",
                                        color: "var(--theme-stage-ink, var(--clr-ink))",
                                        borderColor: "var(--theme-stage-border, var(--clr-border))",
                                      }
                                }
                              >
                                {swatchHex && (
                                  <span
                                    className="h-3.5 w-3.5 rounded-full border"
                                    style={{
                                      ["--swatch-clr" as string]: swatchHex,
                                      background: "var(--swatch-clr)",
                                      borderColor: "var(--theme-stage-border, var(--clr-border))",
                                    }}
                                    aria-hidden="true"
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

              {hasBundlesToShow && (
                <div className="space-y-2.5 border-t pt-5" style={{ borderColor: "var(--theme-stage-border, var(--clr-border))" }}>
                  <div
                    className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider"
                    style={{ color: "var(--niche-muted, var(--clr-muted))" }}
                  >
                    <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{c.narsAtelierBundleTitle}</span>
                  </div>
                  <div className="space-y-2">
                    {bundleTiers.map((tier, idx) => {
                      const isSelected = idx === selectedBundleIdx;
                      return (
                        <button
                          key={tier.id}
                          type="button"
                          onClick={() => handleSelectBundle(idx, tier.quantity)}
                          className="flex min-h-[44px] w-full touch-manipulation items-center justify-between border px-3.5 py-2.5 text-start transition-colors"
                          style={
                            isSelected
                              ? {
                                  borderRadius: "var(--theme-stage-radius, var(--radius-panel))",
                                  borderColor: "var(--theme-stage-accent, var(--clr-primary))",
                                  background: "var(--theme-stage-bg, var(--clr-bg))",
                                }
                              : {
                                  borderRadius: "var(--theme-stage-radius, var(--radius-panel))",
                                  borderColor: "var(--theme-stage-border, var(--clr-border))",
                                  background: "var(--theme-stage-surface, var(--clr-surface))",
                                }
                          }
                        >
                          <div className="flex items-center gap-2.5">
                            <span
                              className="inline-flex h-4 w-4 items-center justify-center rounded-full border"
                              style={{
                                borderColor: isSelected
                                  ? "var(--theme-stage-accent, var(--clr-primary))"
                                  : "var(--theme-stage-border, var(--clr-border))",
                                background: isSelected ? "var(--theme-stage-accent, var(--clr-primary))" : "transparent",
                                color: "var(--niche-accent-fg, var(--clr-on-primary))",
                              }}
                            >
                              {isSelected && <Check className="h-2.5 w-2.5" aria-hidden="true" />}
                            </span>
                            <span className="text-xs font-bold">{tier.label}</span>
                            {tier.badge && (
                              <span
                                className="px-1.5 py-0.5 text-[11px] font-bold"
                                style={{
                                  borderRadius: "var(--theme-stage-radius, var(--radius-panel))",
                                  background: "var(--theme-stage-accent, var(--clr-primary))",
                                  color: "var(--niche-accent-fg, var(--clr-on-primary))",
                                }}
                              >
                                {tier.badge}
                              </span>
                            )}
                          </div>
                          <span className="text-xs font-extrabold" dir="ltr">
                            {formatCurrency(tier.total, currency)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {activeTier && (
                <div
                  className="space-y-3 border p-4"
                  style={{
                    borderRadius: "var(--theme-stage-radius, var(--radius-panel))",
                    background: "var(--theme-stage-bg, var(--clr-bg))",
                    borderColor: "var(--theme-stage-border, var(--clr-border))",
                  }}
                >
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span style={{ color: "var(--niche-muted, var(--clr-muted))" }}>{c.narsAtelierSummaryTitle}</span>
                    <span>{Object.values(effectiveOptions).filter(Boolean).join(" · ") || activeTier.label}</span>
                  </div>
                  <div className="flex items-baseline justify-between">
                    <span className="text-xs font-semibold">{c.narsAtelierSummaryTotal}</span>
                    <span className="text-lg font-extrabold" dir="ltr">
                      {formatCurrency(activeTier.total, currency)}
                    </span>
                  </div>
                  {activeTier.savings > 0 && (
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span style={{ color: "var(--niche-muted, var(--clr-muted))" }}>{c.narsAtelierSummarySaved}</span>
                      <span dir="ltr">-{formatCurrency(activeTier.savings, currency)}</span>
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={handleOrderScroll}
                    className="flex min-h-12 w-full touch-manipulation items-center justify-center gap-2 px-5 py-3 text-xs sm:text-sm font-semibold uppercase tracking-wider transition-opacity hover:opacity-90"
                    style={{
                      borderRadius: "var(--theme-stage-radius, var(--radius-panel))",
                      background: "var(--theme-stage-accent, var(--clr-primary))",
                      color: "var(--niche-accent-fg, var(--clr-on-primary))",
                    }}
                  >
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    <span>{c.narsAtelierOrderCta}</span>
                  </button>
                </div>
              )}

              <ul className="space-y-1.5 border-t pt-4 text-xs" style={{ borderColor: "var(--theme-stage-border, var(--clr-border))", color: "var(--niche-muted, var(--clr-muted))" }}>
                <li className="flex items-center gap-2">
                  <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{c.narsAtelierFormulaCue}</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{c.narsAtelierFinishCue}</span>
                </li>
                <li className="flex items-center gap-2">
                  <Truck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{c.narsAtelierDeliveryCue}</span>
                </li>
              </ul>

              <div
                className="flex items-center gap-2 text-xs font-medium"
                style={{ color: "var(--niche-muted, var(--clr-muted))" }}
              >
                <Truck className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{c.narsAtelierCodBadge}</span>
              </div>
            </motion.div>
          </div>
        )}

        {products.length > 0 && (
          <div className="space-y-5 border-t pt-8" style={{ borderColor: "var(--theme-stage-border, var(--clr-border))" }}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-base sm:text-lg font-semibold uppercase tracking-wider">
                {c.narsAtelierCatalogTitle}
              </h2>
              {categories.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setActiveCategory("__all__")}
                    className="min-h-[44px] min-w-[44px] touch-manipulation border px-3 py-1.5 text-xs font-semibold uppercase tracking-wider transition-colors"
                    style={
                      activeCategory === "__all__"
                        ? {
                            borderRadius: "var(--theme-stage-radius, var(--radius-panel))",
                            background: "var(--theme-stage-accent, var(--clr-primary))",
                            color: "var(--niche-accent-fg, var(--clr-on-primary))",
                            borderColor: "var(--theme-stage-accent, var(--clr-primary))",
                          }
                        : {
                            borderRadius: "var(--theme-stage-radius, var(--radius-panel))",
                            background: "var(--theme-stage-surface, var(--clr-surface))",
                            color: "var(--niche-muted, var(--clr-muted))",
                            borderColor: "var(--theme-stage-border, var(--clr-border))",
                          }
                    }
                  >
                    {c.narsAtelierFilterAll}
                  </button>
                  {categories.map((cat) => {
                    const isSelected = activeCategory === cat.slug;
                    return (
                      <button
                        key={cat.slug}
                        type="button"
                        onClick={() => setActiveCategory(cat.slug)}
                        className="min-h-[44px] min-w-[44px] touch-manipulation border px-3 py-1.5 text-xs font-semibold uppercase tracking-wider transition-colors"
                        style={
                          isSelected
                            ? {
                                borderRadius: "var(--theme-stage-radius, var(--radius-panel))",
                                background: "var(--theme-stage-accent, var(--clr-primary))",
                                color: "var(--niche-accent-fg, var(--clr-on-primary))",
                                borderColor: "var(--theme-stage-accent, var(--clr-primary))",
                              }
                            : {
                                borderRadius: "var(--theme-stage-radius, var(--radius-panel))",
                                background: "var(--theme-stage-surface, var(--clr-surface))",
                                color: "var(--niche-muted, var(--clr-muted))",
                                borderColor: "var(--theme-stage-border, var(--clr-border))",
                              }
                        }
                      >
                        {cat.label}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {filteredCatalog.slice(0, 8).map((item) => {
                const thumb = item.image || item.images?.[0] || null;
                return (
                  <a
                    key={item.id}
                    href={item.href || "#"}
                    className="group flex flex-col overflow-hidden border p-3 transition-transform hover:-translate-y-0.5"
                    style={ATELIER_SURFACE_STYLE}
                  >
                    <div
                      className="aspect-[3/4] w-full overflow-hidden border"
                      style={{
                        borderRadius: "var(--theme-stage-radius, var(--radius-panel))",
                        background: "var(--theme-stage-spotlight, var(--clr-plate))",
                        borderColor: "var(--theme-stage-border, var(--clr-border))",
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
                    <div className="flex flex-1 flex-col justify-between gap-2 pt-3">
                      <span className="line-clamp-2 text-xs font-semibold">{item.name}</span>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-extrabold" dir="ltr">
                          {formatCurrency(item.price, currency)}
                        </span>
                        <span
                          className="text-[11px] font-semibold uppercase tracking-wider"
                          style={{ color: "var(--niche-muted, var(--clr-muted))" }}
                        >
                          {c.narsAtelierViewProduct}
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
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-md"
            style={{ background: "color-mix(in oklab, var(--clr-ink) 80%, transparent)" }}
            onClick={() => setIsZoomed(false)}
          >
            <button
              type="button"
              onClick={() => setIsZoomed(false)}
              aria-label={c.staircaseCloseQuickShop}
              className="absolute top-4 end-4 inline-flex min-h-[44px] min-w-[44px] h-11 w-11 touch-manipulation items-center justify-center rounded-full border"
              style={{
                background: "var(--theme-stage-bg, var(--clr-bg))",
                borderColor: "var(--theme-stage-border, var(--clr-border))",
                color: "var(--theme-stage-ink, var(--clr-ink))",
              }}
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
            <img
              src={activeImage}
              alt={fallbackPrimary?.name || ""}
              className="max-h-[85vh] max-w-full object-contain"
              style={{ borderRadius: "var(--theme-stage-radius, var(--radius-panel))" }}
              onClick={(e) => e.stopPropagation()}
            />
            {images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setVariantImageOverride(null);
                    setActiveImageIdx((prev) => (prev - 1 + images.length) % images.length);
                  }}
                  aria-label={c.narsAtelierPrevAngleAria}
                  className="absolute top-1/2 start-4 -translate-y-1/2 inline-flex min-h-[44px] min-w-[44px] h-11 w-11 touch-manipulation items-center justify-center rounded-full border"
                  style={{
                    background: "var(--theme-stage-bg, var(--clr-bg))",
                    borderColor: "var(--theme-stage-border, var(--clr-border))",
                    color: "var(--theme-stage-ink, var(--clr-ink))",
                  }}
                >
                  <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setVariantImageOverride(null);
                    setActiveImageIdx((prev) => (prev + 1) % images.length);
                  }}
                  aria-label={c.narsAtelierNextAngleAria}
                  className="absolute top-1/2 end-4 -translate-y-1/2 inline-flex min-h-[44px] min-w-[44px] h-11 w-11 touch-manipulation items-center justify-center rounded-full border"
                  style={{
                    background: "var(--theme-stage-bg, var(--clr-bg))",
                    borderColor: "var(--theme-stage-border, var(--clr-border))",
                    color: "var(--theme-stage-ink, var(--clr-ink))",
                  }}
                >
                  <ChevronRight className="h-5 w-5" aria-hidden="true" />
                </button>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

export default NarsAtelierMotion;
