import React, { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Heart, Search, ShoppingBag, Sparkles, X, Plus, Minus } from "lucide-react";
import type { StoreFrontContent } from "@/theme/content/types";
import type { QuantityBundlesConfig, ScarcityOfferConfig } from "@/theme/types";
import { arOffers } from "@/theme/content/ar/offers";
import { arOrderForm } from "@/theme/content/ar/order-form";
import { arCosmosFootwearMotion } from "@/theme/content/ar/cosmos-footwear-motion";
import {
  COSMOS_TRANSITION,
  COSMOS_VIEWPORT,
  createCosmosCardVariants,
} from "./cosmos-footwear.motion";

export interface CosmosFootwearVariantItem {
  id: string;
  name: string;
  options: Record<string, string>;
  price?: number | null;
  comparePrice?: number | null;
  inventory?: number | null;
  image?: string | null;
}

export interface CosmosFootwearVariantOptionGroup {
  name: string;
  values: Array<{
    value: string;
    hexColor?: string | null;
  }>;
}

export interface CosmosFootwearOfferTier {
  id: string;
  quantity: number;
  price: number;
  label?: string | null;
  badge?: string | null;
}

export interface CosmosFootwearPrimaryProduct {
  id: string;
  name: string;
  price: number;
  comparePrice?: number | null;
  images: string[];
  inventory?: number | null;
  variantOptions?: CosmosFootwearVariantOptionGroup[];
  variants?: CosmosFootwearVariantItem[];
  offers?: CosmosFootwearOfferTier[];
}

export interface CosmosFootwearCatalogItem {
  id: string;
  name: string;
  price: number;
  comparePrice?: number | null;
  image: string;
  href?: string;
  categoryName?: string | null;
  categorySlug?: string | null;
}

export interface CosmosFootwearMotionProps {
  product?: CosmosFootwearPrimaryProduct | null;
  products?: CosmosFootwearCatalogItem[];
  content?: Partial<StoreFrontContent>;
  isRTL?: boolean;
  currency?: string;
  storeName?: string;
  homeHref?: string;
  catalogHref?: string;
  quantityBundles?: QuantityBundlesConfig | null;
  scarcityOffer?: ScarcityOfferConfig | null;
}

type MegaCategoryKey =
  | "all"
  | "men"
  | "women"
  | "kids"
  | "sneakers"
  | "boots"
  | "classic-shoes"
  | "sandals"
  | "new-arrivals"
  | "sale";

type SortMode = "newest" | "price-asc" | "price-desc";

function formatAmount(amount: number, currency: string): string {
  const formatted = new Intl.NumberFormat("fr-DZ").format(Math.max(0, Math.round(amount)));
  return currency ? `${formatted} ${currency}` : formatted;
}

export const CosmosFootwearMotion: React.FC<CosmosFootwearMotionProps> = ({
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
  const stageVariants = useMemo(() => createCosmosCardVariants(reduceMotion), [reduceMotion]);

  const c = useMemo(
    () => ({ ...arOffers, ...arOrderForm, ...arCosmosFootwearMotion, ...content }),
    [content],
  );

  const primary = useMemo<CosmosFootwearPrimaryProduct | null>(() => {
    if (product) return product;
    const first = products[0];
    if (!first) return null;
    return {
      id: first.id,
      name: first.name,
      price: first.price,
      comparePrice: first.comparePrice ?? null,
      images: first.image ? [first.image] : [],
    };
  }, [product, products]);

  const [activeCategory, setActiveCategory] = useState<MegaCategoryKey>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortMode, setSortMode] = useState<SortMode>("newest");
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [bagOpen, setBagOpen] = useState(false);
  const [bagItems, setBagItems] = useState<
    Array<{ id: string; name: string; size: string; shade: string; qty: number; unitPrice: number }>
  >([]);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("cosmos_footwear_favorites");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setFavorites(parsed.filter((v): v is string => typeof v === "string"));
      }
    } catch {
      // ignore storage failures
    }
  }, []);

  const toggleFavorite = useCallback((id: string) => {
    setFavorites((prev) => {
      const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      try {
        window.localStorage.setItem("cosmos_footwear_favorites", JSON.stringify(next));
      } catch {
        // ignore storage failures
      }
      return next;
    });
  }, []);

  const sizeOptions = useMemo<string[]>(() => {
    const group = primary?.variantOptions?.find((g) => /size|pointure|مقاس/i.test(g.name));
    return group?.values.map((v) => v.value) ?? [];
  }, [primary]);

  const colorOptions = useMemo<Array<{ value: string; hexColor?: string | null }>>(() => {
    const group = primary?.variantOptions?.find((g) => /color|couleur|لون/i.test(g.name));
    return group?.values ?? [];
  }, [primary]);

  const [selectedSize, setSelectedSize] = useState<string>(() => sizeOptions[0] ?? "");
  const [selectedColor, setSelectedColor] = useState<string>(() => colorOptions[0]?.value ?? "");
  const [selectedQty, setSelectedQty] = useState<number>(1);

  useEffect(() => {
    if (sizeOptions.length > 0 && !sizeOptions.includes(selectedSize)) {
      setSelectedSize(sizeOptions[0]!);
    }
  }, [sizeOptions, selectedSize]);

  useEffect(() => {
    if (colorOptions.length > 0 && !colorOptions.some((col) => col.value === selectedColor)) {
      setSelectedColor(colorOptions[0]!.value);
    }
  }, [colorOptions, selectedColor]);

  const activeVariant = useMemo(() => {
    if (!primary?.variants?.length) return null;
    return (
      primary.variants.find((v) => {
        const opts = Object.values(v.options);
        const matchesSize = !selectedSize || opts.includes(selectedSize);
        const matchesColor = !selectedColor || opts.includes(selectedColor);
        return matchesSize && matchesColor;
      }) ?? primary.variants[0]
    );
  }, [primary, selectedColor, selectedSize]);

  const unitPrice = activeVariant?.price ?? primary?.price ?? 0;
  const comparePrice = activeVariant?.comparePrice ?? primary?.comparePrice ?? null;
  const stockCount = activeVariant?.inventory ?? primary?.inventory ?? null;
  const isInStock = stockCount === null || stockCount > 0;

  const images = useMemo(() => {
    const list = [...(primary?.images ?? [])];
    if (activeVariant?.image && !list.includes(activeVariant.image)) {
      list.unshift(activeVariant.image);
    }
    return list;
  }, [activeVariant?.image, primary?.images]);

  const currentImage = images[activeImageIdx] ?? images[0] ?? "";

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
          id: `cf_tier_${i}`,
          quantity: t.qty,
          price: Math.max(0, tierPrice),
          label: t.label ?? undefined,
        };
      });
    }
    return [];
  }, [primary?.offers, quantityBundles, unitPrice]);

  const megaMenuItems: Array<{ key: MegaCategoryKey; label: string }> = [
    { key: "all", label: c.cfAllCategoriesLabel },
    { key: "men", label: c.cfMenuMen },
    { key: "women", label: c.cfMenuWomen },
    { key: "kids", label: c.cfMenuKids },
    { key: "sneakers", label: c.cfMenuSneakers },
    { key: "boots", label: c.cfMenuBoots },
    { key: "classic-shoes", label: c.cfMenuClassicShoes },
    { key: "sandals", label: c.cfMenuSandals },
    { key: "new-arrivals", label: c.cfMenuNewArrivals },
    { key: "sale", label: c.cfMenuSale },
  ];

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((item) => {
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        (item.categoryName ?? "").toLowerCase().includes(q);
      if (!matchesQuery) return false;
      if (activeCategory === "all") return true;
      if (activeCategory === "sale") {
        return typeof item.comparePrice === "number" && item.comparePrice > item.price;
      }
      const catText = `${item.categorySlug ?? ""} ${item.categoryName ?? ""} ${item.name}`.toLowerCase();
      return catText.includes(activeCategory.replace(/-/g, " ")) || catText.includes(activeCategory);
    });

    if (sortMode === "price-asc") return [...list].sort((a, b) => a.price - b.price);
    if (sortMode === "price-desc") return [...list].sort((a, b) => b.price - a.price);
    return list;
  }, [activeCategory, products, searchQuery, sortMode]);

  const totalBagCount = bagItems.reduce((acc, item) => acc + item.qty, 0);
  const totalBagAmount = bagItems.reduce((acc, item) => acc + item.qty * item.unitPrice, 0);

  const handleAddToBag = useCallback(() => {
    if (!primary || !isInStock) return;
    setBagItems((prev) => {
      const idx = prev.findIndex(
        (entry) =>
          entry.id === primary.id &&
          entry.size === selectedSize &&
          entry.shade === selectedColor,
      );
      if (idx >= 0) {
        return prev.map((entry, i) =>
          i === idx ? { ...entry, qty: entry.qty + selectedQty } : entry,
        );
      }
      return [
        ...prev,
        {
          id: primary.id,
          name: primary.name,
          size: selectedSize,
          shade: selectedColor,
          qty: selectedQty,
          unitPrice,
        },
      ];
    });
    setBagOpen(true);
    window.dispatchEvent(
      new CustomEvent("wocart:add-to-bag", {
        detail: {
          productId: primary.id,
          size: selectedSize,
          shade: selectedColor,
          quantity: selectedQty,
        },
      }),
    );
  }, [isInStock, primary, selectedColor, selectedQty, selectedSize, unitPrice]);

  return (
    <section
      dir={isRTL ? "rtl" : "ltr"}
      data-template="cosmos-footwear"
      data-cosmos-footwear-stage="true"
      className="w-full max-w-full overflow-x-clip font-sans touch-manipulation"
      style={{
        background: "var(--cosmos-bg-canvas)",
        color: "var(--cosmos-ink-primary)",
      }}
    >
      {/* Promotional Announcement Bar */}
      <div
        className="w-full px-4 py-2 text-center text-xs font-semibold tracking-wide"
        style={{
          background: "var(--cosmos-accent-primary)",
          color: "var(--cosmos-accent-fg)",
        }}
      >
        {c.cfAnnouncementText}
      </div>

      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 py-5 sm:py-7 space-y-6">
        {/* Top Navigation: Store Identity, Search, Favorites, Bag */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4" style={{ borderColor: "var(--cosmos-border-hairline)" }}>
          <a
            href={homeHref}
            className="text-lg sm:text-xl font-black tracking-tight truncate"
            style={{ color: "var(--cosmos-ink-primary)" }}
          >
            {storeName}
          </a>

          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <div className="relative min-w-[180px] sm:min-w-[220px]">
              <Search
                className="pointer-events-none absolute top-1/2 -translate-y-1/2 start-3 h-3.5 w-3.5 opacity-60"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={c.cfSearchPlaceholder}
                aria-label={c.cfSearchPlaceholder}
                className="w-full rounded-full border py-1.5 ps-8 pe-3 text-xs outline-none"
                style={{
                  background: "var(--cosmos-surface-card)",
                  borderColor: "var(--cosmos-border-hairline)",
                  color: "var(--cosmos-ink-primary)",
                }}
              />
            </div>

            <button
              type="button"
              onClick={() => primary && toggleFavorite(primary.id)}
              aria-label={c.cfFavoritesLabel}
              className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold"
              style={{
                background: "var(--cosmos-surface-card)",
                borderColor: "var(--cosmos-border-hairline)",
              }}
            >
              <Heart
                className={`h-3.5 w-3.5 ${primary && favorites.includes(primary.id) ? "fill-current" : ""}`}
                aria-hidden="true"
              />
              <span dir="ltr">{favorites.length}</span>
            </button>

            <button
              type="button"
              onClick={() => setBagOpen(true)}
              aria-label={c.cfBagLabel}
              className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold"
              style={{
                background: "var(--cosmos-accent-primary)",
                color: "var(--cosmos-accent-fg)",
              }}
            >
              <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{c.cfBagLabel}</span>
              <span dir="ltr">({totalBagCount})</span>
            </button>
          </div>
        </div>

        {/* Mega-Menu Category Pills & Sort */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5 min-w-0">
            {megaMenuItems.map((cat) => {
              const active = activeCategory === cat.key;
              return (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => setActiveCategory(cat.key)}
                  aria-pressed={active}
                  data-cf-pill="true"
                  data-cf-active={active ? "true" : "false"}
                  className="rounded-full border px-3 py-1 text-xs font-semibold transition-colors"
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          <select
            value={sortMode}
            onChange={(e) => setSortMode(e.target.value as SortMode)}
            aria-label={c.cfSortNewest}
            className="rounded-full border px-3 py-1.5 text-xs font-semibold outline-none"
            style={{
              background: "var(--cosmos-surface-card)",
              borderColor: "var(--cosmos-border-hairline)",
              color: "var(--cosmos-ink-primary)",
            }}
          >
            <option value="newest">{c.cfSortNewest}</option>
            <option value="price-asc">{c.cfSortPriceAsc}</option>
            <option value="price-desc">{c.cfSortPriceDesc}</option>
          </select>
        </div>

        {/* Primary Footwear Showcase (Store Product Details) */}
        {primary && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
            {/* Gallery Stage */}
            <div className="lg:col-span-7 min-w-0 space-y-3">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentImage || primary.id}
                  variants={stageVariants}
                  initial="initial"
                  whileInView="animate"
                  exit="exit"
                  viewport={COSMOS_VIEWPORT}
                  className="flex aspect-[4/3] w-full items-center justify-center overflow-hidden border p-4"
                  style={{
                    background: "var(--cosmos-surface-card)",
                    borderColor: "var(--cosmos-border-hairline)",
                    borderRadius: "var(--cosmos-radius-card)",
                    minHeight: "var(--cosmos-stage-min-h)",
                  }}
                >
                  {currentImage && (
                    <img
                      src={currentImage}
                      alt={primary.name}
                      className="cosmos-product-image"
                      loading="eager"
                    />
                  )}
                </motion.div>
              </AnimatePresence>

              {images.length > 1 && (
                <div className="flex flex-wrap items-center gap-2">
                  {images.map((img, idx) => {
                    const selected = idx === activeImageIdx;
                    return (
                      <button
                        key={`${img}-${idx}`}
                        type="button"
                        onClick={() => setActiveImageIdx(idx)}
                        aria-pressed={selected}
                        className="h-16 w-16 overflow-hidden rounded-xl border p-1"
                        style={{
                          background: "var(--cosmos-surface-card)",
                          borderColor: selected
                            ? "var(--cosmos-accent-primary)"
                            : "var(--cosmos-border-hairline)",
                        }}
                      >
                        <img
                          src={img}
                          alt={primary.name}
                          className="cosmos-product-image"
                          loading="lazy"
                        />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Product Controls: Price, Stock, Colors, EU Sizes, Bundles, Add to Bag */}
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={COSMOS_VIEWPORT}
              transition={COSMOS_TRANSITION}
              className="lg:col-span-5 min-w-0 border p-5 sm:p-6 space-y-5"
              style={{
                background: "var(--cosmos-surface-card)",
                borderColor: "var(--cosmos-border-hairline)",
                borderRadius: "var(--cosmos-radius-card)",
              }}
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className="inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold"
                    style={{
                      borderColor: "var(--cosmos-border-hairline)",
                      color: "var(--cosmos-ink-secondary)",
                    }}
                  >
                    <Sparkles className="h-3 w-3" aria-hidden="true" />
                    <span>{isInStock ? c.cfInStockLabel : c.cfOutOfStockLabel}</span>
                  </span>
                  {scarcityOffer?.enabled && (
                    <span
                      className="text-xs font-bold"
                      style={{ color: "var(--cosmos-accent-secondary)" }}
                    >
                      {c.cfScarcityBadge}
                    </span>
                  )}
                </div>

                <h1 className="text-2xl sm:text-3xl font-black tracking-tight leading-tight">
                  {primary.name}
                </h1>

                <div className="flex flex-wrap items-baseline gap-2.5">
                  <span className="text-2xl font-extrabold" dir="ltr">
                    {formatAmount(unitPrice, currency)}
                  </span>
                  {typeof comparePrice === "number" && comparePrice > unitPrice && (
                    <span
                      className="text-sm line-through"
                      style={{ color: "var(--cosmos-ink-secondary)" }}
                      dir="ltr"
                    >
                      {formatAmount(comparePrice, currency)}
                    </span>
                  )}
                </div>
              </div>

              {colorOptions.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span>{c.cfColorLabel}</span>
                    <span>{selectedColor}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {colorOptions.map((opt) => {
                      const active = opt.value === selectedColor;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setSelectedColor(opt.value)}
                          aria-pressed={active}
                          data-cf-pill="true"
                          data-cf-active={active ? "true" : "false"}
                          className="rounded-full border px-3 py-1 text-xs font-semibold"
                        >
                          {opt.value}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {sizeOptions.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span>{c.cfSizeLabel}</span>
                    <span dir="ltr">{selectedSize}</span>
                  </div>
                  <div className="grid grid-cols-4 sm:grid-cols-5 gap-2">
                    {sizeOptions.map((sz) => {
                      const active = sz === selectedSize;
                      return (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => setSelectedSize(sz)}
                          aria-pressed={active}
                          data-cf-pill="true"
                          data-cf-active={active ? "true" : "false"}
                          className="rounded-xl border py-2 text-xs font-bold"
                        >
                          {sz}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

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
                          borderColor: active
                            ? "var(--cosmos-accent-primary)"
                            : "var(--cosmos-border-hairline)",
                        }}
                      >
                        <span>{tier.label || `x${tier.quantity}`}</span>
                        <span dir="ltr">{formatAmount(tier.price, currency)}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  disabled={!isInStock}
                  onClick={handleAddToBag}
                  className="flex-1 min-w-[180px] rounded-full py-3 px-5 text-xs font-black uppercase tracking-wider disabled:opacity-50"
                  style={{
                    background: "var(--cosmos-accent-primary)",
                    color: "var(--cosmos-accent-fg)",
                  }}
                >
                  {isInStock ? c.cfAddToBagLabel : c.cfOutOfStockLabel}
                </button>
                <a
                  href={catalogHref}
                  className="rounded-full border px-4 py-3 text-xs font-bold"
                  style={{ borderColor: "var(--cosmos-border-hairline)" }}
                >
                  {c.cfAllCategoriesLabel}
                </a>
              </div>
            </motion.div>
          </div>
        )}

        {/* Store Footwear Collection Grid */}
        <div className="space-y-4">
          {filteredProducts.length === 0 ? (
            <div
              className="rounded-2xl border p-8 text-center text-sm"
              style={{
                background: "var(--cosmos-surface-card)",
                borderColor: "var(--cosmos-border-hairline)",
                color: "var(--cosmos-ink-secondary)",
              }}
            >
              {c.cfEmptyCatalogLabel}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {filteredProducts.map((item) => (
                <div
                  key={item.id}
                  className="group flex flex-col overflow-hidden border p-2.5"
                  style={{
                    background: "var(--cosmos-surface-card)",
                    borderColor: "var(--cosmos-border-hairline)",
                    borderRadius: "var(--cosmos-radius-card)",
                  }}
                >
                  <div
                    className="relative aspect-[4/5] w-full overflow-hidden rounded-xl border"
                    style={{
                      background: "var(--cosmos-surface-subtle)",
                      borderColor: "var(--cosmos-border-hairline)",
                    }}
                  >
                    {item.image && (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="cosmos-product-image"
                        loading="lazy"
                      />
                    )}
                  </div>
                  <div className="flex flex-1 flex-col justify-between gap-2 pt-2.5 px-1">
                    <a
                      href={item.href ?? "#"}
                      className="line-clamp-2 text-xs font-bold"
                      style={{ color: "var(--cosmos-ink-primary)" }}
                    >
                      {item.name}
                    </a>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold" dir="ltr">
                        {formatAmount(item.price, currency)}
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleFavorite(item.id)}
                        aria-label={c.cfFavoritesLabel}
                        className="p-1"
                      >
                        <Heart
                          className={`h-3.5 w-3.5 ${favorites.includes(item.id) ? "fill-current" : ""}`}
                          aria-hidden="true"
                        />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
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
              transition={COSMOS_TRANSITION}
              onClick={(e) => e.stopPropagation()}
              className="flex h-full w-full max-w-md flex-col justify-between p-5 shadow-2xl"
              style={{
                background: "var(--cosmos-surface-card)",
                color: "var(--cosmos-ink-primary)",
              }}
            >
              <div
                className="flex items-center justify-between border-b pb-4"
                style={{ borderColor: "var(--cosmos-border-hairline)" }}
              >
                <h2 className="text-base font-black">{c.cfBagLabel}</h2>
                <button
                  type="button"
                  onClick={() => setBagOpen(false)}
                  aria-label={c.cfCloseBagLabel}
                  className="rounded-full border p-1.5"
                  style={{ borderColor: "var(--cosmos-border-hairline)" }}
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto py-4 space-y-3">
                {bagItems.length === 0 ? (
                  <p className="text-sm opacity-70">{c.cfBagEmptyLabel}</p>
                ) : (
                  bagItems.map((item, idx) => (
                    <div
                      key={`${item.id}-${item.size}-${item.shade}-${idx}`}
                      className="flex items-center justify-between gap-3 rounded-xl border p-3"
                      style={{ borderColor: "var(--cosmos-border-hairline)" }}
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold truncate">{item.name}</p>
                        <p className="text-xs opacity-75" dir="ltr">
                          {item.shade} {item.size} — {formatAmount(item.unitPrice * item.qty, currency)}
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
                          style={{ borderColor: "var(--cosmos-border-hairline)" }}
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
                          style={{ borderColor: "var(--cosmos-border-hairline)" }}
                        >
                          <Plus className="h-3 w-3" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div
                className="border-t pt-4 space-y-3"
                style={{ borderColor: "var(--cosmos-border-hairline)" }}
              >
                <div className="flex items-center justify-between text-sm font-bold">
                  <span>{c.totalLabel ?? c.cfBagLabel}</span>
                  <span dir="ltr">{formatAmount(totalBagAmount, currency)}</span>
                </div>
                <a
                  href="#cod-order-form"
                  onClick={() => setBagOpen(false)}
                  className="block w-full rounded-full py-3 text-center text-xs font-black uppercase tracking-wider"
                  style={{
                    background: "var(--cosmos-accent-primary)",
                    color: "var(--cosmos-accent-fg)",
                  }}
                >
                  {c.cfAddToBagLabel}
                </a>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

export default CosmosFootwearMotion;
