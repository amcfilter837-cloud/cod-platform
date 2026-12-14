import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import React, { useEffect, useMemo, useState } from "react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Flame,
  Heart,
  Layers,
  Maximize2,
  RefreshCw,
  Ruler,
  Search,
  ShieldCheck,
  Shirt,
  ShoppingBag,
  Sparkles,
  Star,
  Truck,
  X,
} from "lucide-react";
import { formatAmount } from "@/theme/utils/money";
import { resolveColorHex } from "@/theme/utils/showcase-mode";
import type { StoreFrontContent } from "@/theme/content/types";
import type { QuantityBundlesConfig, ScarcityOfferConfig } from "@/theme/types";
import { arMaisonBentoMotion } from "@/theme/content/ar/maison-bento-motion";
import { arOffers } from "@/theme/content/ar/offers";
import { arOrderForm } from "@/theme/content/ar/order-form";
import {
  MAISON_SPRING,
  MAISON_VIEWPORT,
  createMaisonAngleVariants,
} from "./maison-bento.motion";

export interface MaisonBentoVariantItem {
  id: string;
  name: string;
  options: Record<string, string>;
  price: number;
  inventory: number;
  image?: string | null;
}

export interface MaisonBentoVariantOptionGroup {
  name: string;
  values: Array<{
    value: string;
    hexColor?: string | null;
  }>;
}

export interface MaisonBentoOfferTier {
  id: string;
  quantity: number;
  discountPercent?: number;
  price?: number;
  label?: string;
  freeShipping?: boolean;
}

export interface MaisonBentoPrimaryProduct {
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
  variantOptions?: MaisonBentoVariantOptionGroup[];
  variants?: MaisonBentoVariantItem[];
  offers?: MaisonBentoOfferTier[];
}

export interface MaisonBentoCatalogItem {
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

export interface MaisonBentoMotionProps {
  product?: MaisonBentoPrimaryProduct | null;
  products?: MaisonBentoCatalogItem[];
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
  { id: "bento-1", quantity: 1, discountPercent: 0 },
  { id: "bento-2", quantity: 2, discountPercent: 10 },
  { id: "bento-3", quantity: 3, discountPercent: 20 },
] as const;

const BENTO_SPRING = {
  type: "spring",
  stiffness: 260,
  damping: 26,
} as const;

const BENTO_CARD_STYLE: React.CSSProperties = {
  background: "var(--theme-stage-surface, var(--niche-surface, var(--clr-surface)))",
  borderColor: "var(--theme-stage-border, var(--niche-border, var(--clr-border)))",
  borderRadius: "var(--theme-stage-radius, var(--niche-radius, var(--radius-panel)))",
  boxShadow: "var(--theme-stage-shadow, var(--shadow-sm))",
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

export const MaisonBentoMotion: React.FC<MaisonBentoMotionProps> = ({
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
    () => ({ ...arOffers, ...arOrderForm, ...arMaisonBentoMotion, ...content }),
    [content],
  );

  const fallbackPrimary = useMemo<MaisonBentoPrimaryProduct | null>(() => {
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
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});
  const [selectedBundleIdx, setSelectedBundleIdx] = useState(0);
  const [activeCategory, setActiveCategory] = useState<string>("__all__");
  const [searchQuery, setSearchQuery] = useState("");
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const raw = window.localStorage.getItem("maison_bento_favorites");
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === "string") : [];
    } catch {
      return [];
    }
  });

  const angleVariants = useMemo(
    () => createMaisonAngleVariants(reduceMotion),
    [reduceMotion],
  );

  const safeImageIdx = images.length > 0 ? activeImageIdx % images.length : 0;
  const activeImage = images[safeImageIdx] ?? null;

  const angleLabels = useMemo(
    () => [
      c.maisonBentoAngleFront,
      c.maisonBentoAngleBack,
      c.maisonBentoAngleSide,
      c.maisonBentoAngleOnModel,
      c.maisonBentoAngleDetail,
    ],
    [
      c.maisonBentoAngleFront,
      c.maisonBentoAngleBack,
      c.maisonBentoAngleSide,
      c.maisonBentoAngleOnModel,
      c.maisonBentoAngleDetail,
    ],
  );

  const optionGroups = useMemo<MaisonBentoVariantOptionGroup[]>(() => {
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
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      const matchesCat =
        activeCategory === "__all__" ||
        (p.categorySlug?.trim() || p.categoryName?.trim()) === activeCategory;
      const matchesSearch = !q || p.name.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [products, activeCategory, searchQuery]);

  const toggleFavorite = (id: string) => {
    setFavoriteIds((prev) => {
      const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      if (typeof window !== "undefined") {
        try {
          window.localStorage.setItem("maison_bento_favorites", JSON.stringify(next));
        } catch {
          // ignore storage quota errors
        }
      }
      return next;
    });
  };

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
      data-template="maison-bento"
      data-maison-bento-stage
      className="w-full max-w-full overflow-x-clip py-6 sm:py-8 font-sans touch-manipulation"
      style={{
        background: "var(--theme-stage-bg, var(--niche-bg, var(--clr-bg)))",
        color: "var(--theme-stage-ink, var(--niche-ink, var(--clr-ink)))",
      }}
    >
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 space-y-6">
        {fallbackPrimary && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
            {/* Left Bento Column: Product Info & Highlights */}
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={BENTO_SPRING}
              className="md:col-span-4 min-w-0 flex flex-col justify-between gap-4 border p-5 sm:p-6"
              style={BENTO_CARD_STYLE}
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold tracking-wide"
                    style={{
                      borderColor: "var(--theme-stage-border, var(--clr-border))",
                      color: "var(--niche-muted, var(--clr-muted))",
                    }}
                  >
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{storeName || c.maisonBentoEyebrow}</span>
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

                <h1 className="text-xl sm:text-2xl font-bold leading-snug tracking-tight">
                  {fallbackPrimary.name}
                </h1>

                <div className="flex flex-wrap items-baseline gap-2.5">
                  <span className="text-2xl font-extrabold tracking-tight" dir="ltr">
                    {formatAmount(unitPrice, currency)}
                  </span>
                  {typeof fallbackPrimary.comparePrice === "number" && fallbackPrimary.comparePrice > unitPrice && (
                    <span
                      className="text-sm line-through"
                      style={{ color: "var(--niche-muted, var(--clr-muted))" }}
                      dir="ltr"
                    >
                      {formatAmount(fallbackPrimary.comparePrice, currency)}
                    </span>
                  )}
                </div>

                {scarcityEnabled && (
                  <div
                    className="rounded-xl border p-3 space-y-1.5"
                    style={{
                      background: "var(--theme-stage-bg, var(--clr-plate))",
                      borderColor: "var(--theme-stage-border, var(--clr-border))",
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
                    className="text-sm leading-relaxed line-clamp-4"
                    style={{ color: "var(--niche-muted, var(--clr-text))" }}
                  >
                    {fallbackPrimary.description}
                  </p>
                )}

                <ul className="space-y-1.5 pt-1 text-xs" style={{ color: "var(--niche-muted, var(--clr-muted))" }}>
                  <li className="flex items-center gap-2">
                    <Ruler className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{c.maisonBentoFitCue}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Shirt className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{c.maisonBentoFabricCue}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <RefreshCw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{c.maisonBentoExchangeCue}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{c.maisonBentoFitFeedbackLabel}</span>
                  </li>
                </ul>
              </div>

              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => fallbackPrimary && toggleFavorite(fallbackPrimary.id)}
                  aria-label={c.maisonBentoFavoritesLabel}
                  className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold"
                  style={{
                    borderColor: "var(--theme-stage-border, var(--clr-border))",
                  }}
                >
                  <Heart
                    className={`h-3.5 w-3.5 ${
                      fallbackPrimary && favoriteIds.includes(fallbackPrimary.id) ? "fill-current" : ""
                    }`}
                    aria-hidden="true"
                  />
                  <span>{c.maisonBentoFavoritesLabel}</span>
                  {favoriteIds.length > 0 && <span dir="ltr">({favoriteIds.length})</span>}
                </button>
                <button
                  type="button"
                  onClick={handleOrderScroll}
                  className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold"
                  style={{
                    borderColor: "var(--theme-stage-border, var(--clr-border))",
                  }}
                >
                  <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{c.maisonBentoCartLabel}</span>
                </button>
              </div>

              <div
                className="flex items-center gap-2 border-t pt-3 text-xs font-medium"
                style={{
                  borderColor: "var(--theme-stage-border, var(--clr-border))",
                  color: "var(--niche-muted, var(--clr-muted))",
                }}
              >
                <Truck className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{c.maisonBentoCodBadge}</span>
              </div>
            </motion.div>

            {/* Center Bento Column: Multi-Angle Product Viewer / Stage */}
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={MAISON_VIEWPORT}
              transition={{ ...MAISON_SPRING, delay: reduceMotion ? 0 : 0.05 }}
              className="md:col-span-4 flex flex-col justify-between gap-3 border p-4 sm:p-5"
              style={BENTO_CARD_STYLE}
            >
              {images.length > 1 && (
                <div className="flex flex-wrap items-center justify-center gap-1.5">
                  {images.slice(0, 5).map((_, idx) => {
                    const isSelected = idx === safeImageIdx;
                    const label = angleLabels[idx] ?? `${idx + 1}`;
                    return (
                      <button
                        key={`angle-${idx}`}
                        type="button"
                        onClick={() => setActiveImageIdx(idx)}
                        className="rounded-full border px-3 py-1 text-xs font-semibold transition-colors"
                        style={
                          isSelected
                            ? {
                                background: "var(--theme-stage-accent, var(--clr-primary))",
                                color: "var(--niche-accent-fg, var(--clr-on-primary))",
                                borderColor: "var(--theme-stage-accent, var(--clr-primary))",
                              }
                            : {
                                background: "var(--theme-stage-surface, var(--clr-surface))",
                                color: "var(--niche-muted, var(--clr-muted))",
                                borderColor: "var(--theme-stage-border, var(--clr-border))",
                              }
                        }
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              )}

              <div
                className="relative aspect-[4/5] w-full overflow-hidden rounded-xl border"
                style={{
                  background: "var(--theme-stage-spotlight, var(--clr-plate))",
                  borderColor: "var(--theme-stage-border, var(--clr-border))",
                }}
              >
                {activeImage && (
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.img
                      key={activeImage}
                      src={activeImage}
                      alt={fallbackPrimary.name}
                      variants={angleVariants}
                      initial="initial"
                      animate="animate"
                      exit="exit"
                      className="maison-mannequin-image"
                    />
                  </AnimatePresence>
                )}

                <button
                  type="button"
                  onClick={() => setIsZoomed(true)}
                  aria-label={c.maisonBentoZoomAria}
                  className="absolute bottom-3 end-3 inline-flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-sm transition-transform hover:scale-105"
                  style={{
                    background: "var(--theme-stage-surface, var(--clr-surface))",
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
                      onClick={() => setActiveImageIdx((prev) => (prev - 1 + images.length) % images.length)}
                      aria-label={c.maisonBentoPrevAngleAria}
                      className="absolute top-1/2 start-2.5 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur-sm"
                      style={{
                        background: "var(--theme-stage-surface, var(--clr-surface))",
                        borderColor: "var(--theme-stage-border, var(--clr-border))",
                        color: "var(--theme-stage-ink, var(--clr-ink))",
                      }}
                    >
                      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveImageIdx((prev) => (prev + 1) % images.length)}
                      aria-label={c.maisonBentoNextAngleAria}
                      className="absolute top-1/2 end-2.5 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur-sm"
                      style={{
                        background: "var(--theme-stage-surface, var(--clr-surface))",
                        borderColor: "var(--theme-stage-border, var(--clr-border))",
                        color: "var(--theme-stage-ink, var(--clr-ink))",
                      }}
                    >
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </>
                )}
              </div>

              {images.length > 1 && (
                <div className="flex items-center justify-center gap-2 overflow-x-auto py-1">
                  {images.slice(0, 6).map((img, idx) => (
                    <button
                      key={`thumb-${idx}`}
                      type="button"
                      onClick={() => setActiveImageIdx(idx)}
                      aria-label={angleLabels[idx] ?? angleLabels[0]}
                      className="h-12 w-12 shrink-0 overflow-hidden rounded-lg border transition-all"
                      style={{
                        borderColor:
                          idx === safeImageIdx
                            ? "var(--theme-stage-accent, var(--clr-primary))"
                            : "var(--theme-stage-border, var(--clr-border))",
                        opacity: idx === safeImageIdx ? 1 : 0.65,
                      }}
                    >
                      <img src={img} alt={fallbackPrimary.name} className="h-full w-full object-cover" loading="lazy" />
                    </button>
                  ))}
                </div>
              )}
            </motion.div>

            {/* Right Bento Column: Variants, Quantity Bundles & Live Summary */}
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ ...BENTO_SPRING, delay: reduceMotion ? 0 : 0.1 }}
              className="md:col-span-4 min-w-0 flex flex-col justify-between gap-4 border p-5 sm:p-6"
              style={BENTO_CARD_STYLE}
            >
              <div className="space-y-4">
                {optionGroups.map((group) => {
                  const isColor = /color|colour|couleur|لون|اللون|shade|teinte/i.test(group.name);
                  const isSize = /size|taille|مقاس|pointure|age|سن/i.test(group.name);
                  const activeVal = effectiveOptions[group.name];
                  return (
                    <div key={group.name} className="space-y-2">
                      <div className="flex items-center justify-between text-xs font-semibold">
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
                              className={`inline-flex min-h-9 items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all ${isSize ? "min-w-[2.5rem] justify-center" : ""}`}
                              style={
                                isSelected
                                  ? {
                                      background: "var(--theme-stage-accent, var(--clr-primary))",
                                      color: "var(--niche-accent-fg, var(--clr-on-primary))",
                                      borderColor: "var(--theme-stage-accent, var(--clr-primary))",
                                    }
                                  : {
                                      background: "var(--theme-stage-bg, var(--clr-plate))",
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

                {hasBundlesToShow && (
                  <div className="space-y-2">
                    <div className="flex items-center gap-1.5 text-xs font-semibold" style={{ color: "var(--niche-muted, var(--clr-muted))" }}>
                      <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{c.maisonBentoBundleTitle}</span>
                    </div>
                    <div className="space-y-2">
                      {bundleTiers.map((tier, idx) => {
                        const isSelected = idx === selectedBundleIdx;
                        return (
                          <button
                            key={tier.id}
                            type="button"
                            onClick={() => handleSelectBundle(idx, tier.quantity)}
                            className="flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-start transition-all"
                            style={
                              isSelected
                                ? {
                                    borderColor: "var(--theme-stage-accent, var(--clr-primary))",
                                    background: "var(--theme-stage-bg, var(--clr-plate))",
                                  }
                                : {
                                    borderColor: "var(--theme-stage-border, var(--clr-border))",
                                    background: "var(--theme-stage-surface, var(--clr-surface))",
                                  }
                            }
                          >
                            <div className="flex items-center gap-2">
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
                                  className="rounded-md px-1.5 py-0.5 text-[11px] font-bold"
                                  style={{
                                    background: "var(--theme-stage-accent, var(--clr-primary))",
                                    color: "var(--niche-accent-fg, var(--clr-on-primary))",
                                  }}
                                >
                                  {tier.badge}
                                </span>
                              )}
                            </div>
                            <span className="text-xs font-extrabold" dir="ltr">
                              {formatAmount(tier.total, currency)}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {activeTier && (
                <div
                  className="space-y-3 rounded-xl border p-3.5"
                  style={{
                    background: "var(--theme-stage-bg, var(--clr-plate))",
                    borderColor: "var(--theme-stage-border, var(--clr-border))",
                  }}
                >
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span style={{ color: "var(--niche-muted, var(--clr-muted))" }}>{c.maisonBentoSummaryTitle}</span>
                    <span>{Object.values(effectiveOptions).filter(Boolean).join(" · ") || activeTier.label}</span>
                  </div>
                  <div className="flex items-baseline justify-between">
                    <span className="text-xs font-semibold">{c.maisonBentoSummaryTotal}</span>
                    <span className="text-lg font-extrabold" dir="ltr">
                      {formatAmount(activeTier.total, currency)}
                    </span>
                  </div>
                  {activeTier.savings > 0 && (
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span style={{ color: "var(--niche-muted, var(--clr-muted))" }}>{c.maisonBentoSummarySaved}</span>
                      <span dir="ltr">-{formatAmount(activeTier.savings, currency)}</span>
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={handleOrderScroll}
                    className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition-opacity hover:opacity-90"
                    style={{
                      background: "var(--theme-stage-accent, var(--clr-primary))",
                      color: "var(--niche-accent-fg, var(--clr-on-primary))",
                    }}
                  >
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    <span>{c.maisonBentoOrderCta}</span>
                  </button>
                </div>
              )}
            </motion.div>
          </div>
        )}

        {/* Instant Category Filter + Bento Catalog Grid */}
        {products.length > 0 && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-base sm:text-lg font-bold tracking-tight">
                {c.maisonBentoCatalogTitle}
              </h2>
              <div className="relative flex-1 min-w-[180px] max-w-xs">
                <Search
                  className="pointer-events-none absolute top-1/2 -translate-y-1/2 start-3 h-3.5 w-3.5 opacity-60"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={c.maisonBentoSearchPlaceholder}
                  aria-label={c.maisonBentoSearchPlaceholder}
                  className="w-full rounded-full border py-1.5 ps-8 pe-3 text-xs outline-none"
                  style={{
                    background: "var(--theme-stage-surface, var(--clr-surface))",
                    borderColor: "var(--theme-stage-border, var(--clr-border))",
                    color: "var(--theme-stage-ink, var(--clr-ink))",
                  }}
                />
              </div>
              {categories.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setActiveCategory("__all__")}
                    className="rounded-full border px-3 py-1 text-xs font-semibold transition-colors"
                    style={
                      activeCategory === "__all__"
                        ? {
                            background: "var(--theme-stage-accent, var(--clr-primary))",
                            color: "var(--niche-accent-fg, var(--clr-on-primary))",
                            borderColor: "var(--theme-stage-accent, var(--clr-primary))",
                          }
                        : {
                            background: "var(--theme-stage-surface, var(--clr-surface))",
                            color: "var(--niche-muted, var(--clr-muted))",
                            borderColor: "var(--theme-stage-border, var(--clr-border))",
                          }
                    }
                  >
                    {c.maisonBentoFilterAll}
                  </button>
                  {categories.map((cat) => {
                    const isSelected = activeCategory === cat.slug;
                    return (
                      <button
                        key={cat.slug}
                        type="button"
                        onClick={() => setActiveCategory(cat.slug)}
                        className="rounded-full border px-3 py-1 text-xs font-semibold transition-colors"
                        style={
                          isSelected
                            ? {
                                background: "var(--theme-stage-accent, var(--clr-primary))",
                                color: "var(--niche-accent-fg, var(--clr-on-primary))",
                                borderColor: "var(--theme-stage-accent, var(--clr-primary))",
                              }
                            : {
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

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {filteredCatalog.slice(0, 8).map((item) => {
                const thumb = item.image || item.images?.[0] || null;
                return (
                  <a
                    key={item.id}
                    href={item.href || "#"}
                    className="group flex flex-col overflow-hidden border p-2.5 transition-transform hover:-translate-y-0.5"
                    style={BENTO_CARD_STYLE}
                  >
                    <div
                      className="aspect-[4/5] w-full overflow-hidden rounded-xl border"
                      style={{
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
                    <div className="flex flex-1 flex-col justify-between gap-1.5 pt-2.5 px-1">
                      <span className="line-clamp-2 text-xs font-semibold">{item.name}</span>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-extrabold" dir="ltr">
                          {formatAmount(item.price, currency)}
                        </span>
                        <span
                          className="text-[11px] font-semibold"
                          style={{ color: "var(--niche-muted, var(--clr-muted))" }}
                        >
                          {c.maisonBentoViewProduct}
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

      {/* Zoom Lightbox */}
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
              className="absolute top-4 end-4 inline-flex h-10 w-10 items-center justify-center rounded-full border"
              style={{
                background: "var(--theme-stage-surface, var(--clr-surface))",
                borderColor: "var(--theme-stage-border, var(--clr-border))",
                color: "var(--theme-stage-ink, var(--clr-ink))",
              }}
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
            <img
              src={activeImage}
              alt={fallbackPrimary?.name || ""}
              className="max-h-[85vh] max-w-full rounded-2xl object-contain"
              onClick={(e) => e.stopPropagation()}
            />
            {images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveImageIdx((prev) => (prev - 1 + images.length) % images.length);
                  }}
                  aria-label={c.maisonBentoPrevAngleAria}
                  className="absolute top-1/2 start-4 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center rounded-full border"
                  style={{
                    background: "var(--theme-stage-surface, var(--clr-surface))",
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
                    setActiveImageIdx((prev) => (prev + 1) % images.length);
                  }}
                  aria-label={c.maisonBentoNextAngleAria}
                  className="absolute top-1/2 end-4 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center rounded-full border"
                  style={{
                    background: "var(--theme-stage-surface, var(--clr-surface))",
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

export default MaisonBentoMotion;
