import { AnimatePresence, motion, useReducedMotion, type PanInfo } from "framer-motion";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Lock, ShieldCheck, Sparkles } from "lucide-react";
import { formatAmount } from "@/theme/utils/money";
import type { StoreFrontContent } from "@/theme/content/types";
import { arTrousseauMotion } from "@/theme/content/ar/trousseau-motion";

export interface TrousseauProduct {
  id: string;
  name: string;
  price: number;
  comparePrice?: number;
  image?: string | null;
  images?: string[];
  variantId?: string | null;
  variantLabel?: string;
}

export interface TrousseauSilkAtelierMotionProps {
  products?: TrousseauProduct[];
  content?: StoreFrontContent;
  isRTL?: boolean;
  currency?: string;
  title?: string;
}

type SwatchId = "pearl" | "blush" | "velvet" | "crimson";
type FabricId = "satin" | "dentelle" | "coton";
type SizeId = "S" | "M" | "L" | "XL" | "XXL";
type PackQty = 1 | 3 | 5;
type ViewSide = "front" | "back";

const SILK_SPRING = {
  type: "spring",
  stiffness: 240,
  damping: 26,
} as const;

const SIZE_LIST: readonly SizeId[] = ["S", "M", "L", "XL", "XXL"];

const SIZE_MEASUREMENTS: Record<SizeId, string> = {
  S: "84–88 cm · 64–68 cm · 90–94 cm",
  M: "89–93 cm · 69–73 cm · 95–99 cm",
  L: "94–99 cm · 74–79 cm · 100–105 cm",
  XL: "100–106 cm · 80–86 cm · 106–112 cm",
  XXL: "107–114 cm · 87–94 cm · 113–120 cm",
};

const PACK_OPTIONS: ReadonlyArray<{ qty: PackQty; discount: number }> = [
  { qty: 1, discount: 0 },
  { qty: 3, discount: 0.15 },
  { qty: 5, discount: 0.25 },
];

export const TrousseauSilkAtelierMotion: React.FC<TrousseauSilkAtelierMotionProps> = ({
  products = [],
  content,
  isRTL = true,
  currency = "DZD",
  title,
}) => {
  const reduceMotion = useReducedMotion();
  const c = content ?? arTrousseauMotion;

  const validProducts = useMemo(
    () => products.filter((p) => Boolean(p && p.id && p.name)),
    [products],
  );

  const [activeIndex, setActiveIndex] = useState(0);
  const [viewSide, setViewSide] = useState<ViewSide>("front");
  const [selectedColor, setSelectedColor] = useState<SwatchId>("pearl");
  const [selectedFabric, setSelectedFabric] = useState<FabricId>("satin");
  const [selectedSize, setSelectedSize] = useState<SizeId>("M");
  const [selectedPack, setSelectedPack] = useState<PackQty>(3);
  const [curtainKey, setCurtainKey] = useState(0);

  const currentProduct = validProducts[activeIndex] ?? validProducts[0] ?? null;

  const swatches = useMemo(
    () => [
      { id: "pearl" as const, label: c.trousseauColorPearl, token: "var(--clr-motion-trousseau-swatch-pearl)" },
      { id: "blush" as const, label: c.trousseauColorBlush, token: "var(--clr-motion-trousseau-swatch-blush)" },
      { id: "velvet" as const, label: c.trousseauColorVelvet, token: "var(--clr-motion-trousseau-swatch-velvet)" },
      { id: "crimson" as const, label: c.trousseauColorCrimson, token: "var(--clr-motion-trousseau-swatch-crimson)" },
    ],
    [c.trousseauColorBlush, c.trousseauColorCrimson, c.trousseauColorPearl, c.trousseauColorVelvet],
  );

  const fabrics = useMemo(
    () => [
      { id: "satin" as const, label: c.trousseauFabricSatin },
      { id: "dentelle" as const, label: c.trousseauFabricDentelle },
      { id: "coton" as const, label: c.trousseauFabricCoton },
    ],
    [c.trousseauFabricCoton, c.trousseauFabricDentelle, c.trousseauFabricSatin],
  );

  const activeSwatch = swatches.find((s) => s.id === selectedColor) ?? swatches[0];
  const activeFabric = fabrics.find((f) => f.id === selectedFabric) ?? fabrics[0];
  const activePackOption = PACK_OPTIONS.find((p) => p.qty === selectedPack) ?? PACK_OPTIONS[0];

  const unitPrice = currentProduct?.price ?? 0;
  const rawTotal = unitPrice * selectedPack;
  const discountedTotal = Math.round(rawTotal * (1 - activePackOption.discount));
  const savingsAmount = Math.max(0, rawTotal - discountedTotal);

  const frontImage = useMemo(() => {
    if (!currentProduct) return "";
    return currentProduct.images?.[0] || currentProduct.image || "";
  }, [currentProduct]);

  const backImage = useMemo(() => {
    if (!currentProduct) return "";
    return currentProduct.images?.[1] || currentProduct.images?.[0] || currentProduct.image || "";
  }, [currentProduct]);

  const activeImage = viewSide === "front" ? frontImage : backImage;

  const packLabel = useCallback(
    (qty: PackQty) => {
      if (qty === 1) return c.trousseauPack1;
      if (qty === 3) return c.trousseauPack3;
      return c.trousseauPack5;
    },
    [c.trousseauPack1, c.trousseauPack3, c.trousseauPack5],
  );

  const syncOrderForm = useCallback(
    (scrollToForm: boolean) => {
      if (!currentProduct) return;
      const form =
        document.querySelector<HTMLFormElement>("#order-section form[data-checkout]") ??
        document.querySelector<HTMLFormElement>("form[data-checkout]");

      const composedLabel = `${activeSwatch.label} · ${activeFabric.label} · ${selectedSize} · ${packLabel(selectedPack)}`;

      if (form) {
        const productIdInput = form.querySelector<HTMLInputElement>('input[name="productId"]');
        const productNameInput = form.querySelector<HTMLInputElement>('input[name="productName"]');
        const priceInput = form.querySelector<HTMLInputElement>("#price-input");
        const variantIdInput = form.querySelector<HTMLInputElement>("#variant-id-input");
        const variantLabelInput = form.querySelector<HTMLInputElement>("#variant-label-input");

        if (productIdInput && currentProduct.id) productIdInput.value = currentProduct.id;
        if (productNameInput) productNameInput.value = currentProduct.name;
        if (priceInput && discountedTotal > 0) priceInput.value = String(discountedTotal);
        if (variantIdInput && currentProduct.variantId) variantIdInput.value = currentProduct.variantId;
        if (variantLabelInput) variantLabelInput.value = composedLabel;

        const preview = form.querySelector<HTMLElement>("[data-selected-color-preview]");
        const previewImg = form.querySelector<HTMLImageElement>("[data-selected-color-img]");
        const previewName = form.querySelector<HTMLElement>("[data-selected-color-name]");
        if (preview && previewName) {
          preview.hidden = false;
          previewName.textContent = composedLabel;
          if (previewImg && frontImage) {
            previewImg.src = frontImage;
            previewImg.alt = currentProduct.name;
            previewImg.hidden = false;
          }
        }

        const summaryQty = form.querySelector<HTMLElement>("#summary-qty-label");
        const summaryName = form.querySelector<HTMLElement>("#summary-product-name");
        const summaryPrice = form.querySelector<HTMLElement>("#summary-item-price");
        const summaryTotal = form.querySelector<HTMLElement>("#summary-total");
        if (summaryQty) summaryQty.textContent = String(selectedPack) + " ×";
        if (summaryName) summaryName.textContent = currentProduct.name;
        const formattedTotal = [formatAmount(discountedTotal), currency].join(" ");
        if (summaryPrice && discountedTotal > 0) summaryPrice.textContent = formattedTotal;
        if (summaryTotal && discountedTotal > 0) summaryTotal.textContent = formattedTotal;

        form.dispatchEvent(
          new CustomEvent("wocart:trousseau-select", {
            bubbles: true,
            detail: {
              productId: currentProduct.id,
              swatchLabel: activeSwatch.label,
              fabric: activeFabric.label,
              size: selectedSize,
              packQty: selectedPack,
              totalPrice: discountedTotal,
              savings: savingsAmount,
              variantLabel: composedLabel,
            },
          }),
        );

        if (scrollToForm) {
          const target = document.getElementById("order-section") ?? form;
          target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
          window.setTimeout(() => {
            const nameInput = document.getElementById("f-name") as HTMLInputElement | null;
            nameInput?.focus({ preventScroll: true });
          }, 280);
        }
      } else if (scrollToForm) {
        window.location.hash = "#order-section";
      }
    },
    [
      activeFabric.label,
      activeSwatch.label,
      currency,
      currentProduct,
      discountedTotal,
      frontImage,
      packLabel,
      reduceMotion,
      savingsAmount,
      selectedPack,
      selectedSize,
    ],
  );

  useEffect(() => {
    syncOrderForm(false);
  }, [syncOrderForm]);

  if (!currentProduct) return null;

  const handleSelectColor = (id: SwatchId) => {
    setSelectedColor(id);
    setCurtainKey((k) => k + 1);
  };

  const handleSelectFabric = (id: FabricId) => {
    setSelectedFabric(id);
    setCurtainKey((k) => k + 1);
  };

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (Math.abs(info.offset.x) > 36 || Math.abs(info.velocity.x) > 220) {
      setViewSide((prev) => (prev === "front" ? "back" : "front"));
    }
  };

  const stepProduct = (delta: number) => {
    if (validProducts.length <= 1) return;
    setActiveIndex((prev) => (prev + delta + validProducts.length) % validProducts.length);
    setViewSide("front");
    setCurtainKey((k) => k + 1);
  };

  return (
    <section
      dir={isRTL ? "rtl" : "ltr"}
      aria-label={title || c.trousseauTitle}
      className="w-full overflow-x-clip py-6 px-3 sm:px-6 lg:py-10"
      style={{
        background: "var(--clr-motion-trousseau-bg)",
        color: "var(--clr-motion-trousseau-ink)",
        ["--trousseau-active-swatch" as string]: activeSwatch.token,
      }}
    >
      <div className="mx-auto max-w-6xl">
        {/* Atelier Header */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <span
              className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold"
              style={{
                background: "var(--clr-motion-trousseau-surface)",
                borderColor: "var(--clr-motion-trousseau-border)",
                color: "var(--clr-motion-trousseau-accent)",
              }}
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{c.trousseauStudioBadge}</span>
            </span>
            <h2 className="text-xl font-bold tracking-tight sm:text-2xl lg:text-3xl">
              {title || currentProduct.name || c.trousseauTitle}
            </h2>
          </div>

          {validProducts.length > 1 && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => stepProduct(isRTL ? 1 : -1)}
                aria-label={c.trousseauPrevAria}
                className="flex h-10 w-10 items-center justify-center rounded-full border transition-transform active:scale-95"
                style={{
                  background: "var(--clr-motion-trousseau-surface)",
                  borderColor: "var(--clr-motion-trousseau-border)",
                  color: "var(--clr-motion-trousseau-ink)",
                }}
              >
                {isRTL ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
              </button>
              <span
                className="text-xs font-semibold tabular-nums"
                style={{ color: "var(--clr-motion-trousseau-muted)" }}
              >
                {activeIndex + 1} / {validProducts.length}
              </span>
              <button
                type="button"
                onClick={() => stepProduct(isRTL ? -1 : 1)}
                aria-label={c.trousseauNextAria}
                className="flex h-10 w-10 items-center justify-center rounded-full border transition-transform active:scale-95"
                style={{
                  background: "var(--clr-motion-trousseau-surface)",
                  borderColor: "var(--clr-motion-trousseau-border)",
                  color: "var(--clr-motion-trousseau-ink)",
                }}
              >
                {isRTL ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
              </button>
            </div>
          )}
        </div>

        {/* Main Studio Grid */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* Left/Start: Satin-Padded Hanger & Editorial Silk Stage */}
          <div className="lg:col-span-6">
            <div
              className="relative overflow-hidden rounded-3xl border p-4 sm:p-6 shadow-sm"
              style={{
                background: "var(--clr-motion-trousseau-surface)",
                borderColor: "var(--clr-motion-trousseau-border)",
              }}
            >
              {/* Satin-padded Hanger Silhouette */}
              <div className="mb-2 flex flex-col items-center justify-center" aria-hidden="true">
                <svg
                  viewBox="0 0 220 44"
                  className="h-9 w-44 sm:h-10 sm:w-48"
                  fill="none"
                >
                  <path
                    d="M110 2C106 2 103 5 103 9C103 12 106 14 110 16V20"
                    stroke="var(--clr-motion-trousseau-gold)"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                  <path
                    d="M110 20C76 20 34 31 18 37C14 38.5 15.5 42 20 42H200C204.5 42 206 38.5 202 37C186 31 144 20 110 20Z"
                    fill="var(--clr-motion-trousseau-soft)"
                    stroke="var(--clr-motion-trousseau-gold)"
                    strokeWidth="1.6"
                  />
                </svg>
              </div>

              {/* Front / Back View Pills */}
              <div className="mb-3 flex items-center justify-between gap-2">
                <div className="inline-flex rounded-full border p-0.5" style={{ borderColor: "var(--clr-motion-trousseau-border)", background: "var(--clr-motion-trousseau-soft)" }}>
                  <button
                    type="button"
                    onClick={() => setViewSide("front")}
                    className="rounded-full px-3 py-1 text-xs font-semibold transition-all"
                    style={{
                      background: viewSide === "front" ? "var(--clr-motion-trousseau-surface)" : "transparent",
                      color: viewSide === "front" ? "var(--clr-motion-trousseau-accent)" : "var(--clr-motion-trousseau-muted)",
                    }}
                  >
                    {c.trousseauFrontView}
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewSide("back")}
                    className="rounded-full px-3 py-1 text-xs font-semibold transition-all"
                    style={{
                      background: viewSide === "back" ? "var(--clr-motion-trousseau-surface)" : "transparent",
                      color: viewSide === "back" ? "var(--clr-motion-trousseau-accent)" : "var(--clr-motion-trousseau-muted)",
                    }}
                  >
                    {c.trousseauBackView}
                  </button>
                </div>

                <span
                  className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold"
                  style={{
                    background: "var(--clr-motion-trousseau-accent-soft)",
                    color: "var(--clr-motion-trousseau-accent)",
                  }}
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full border"
                    style={{
                      background: "var(--trousseau-active-swatch)",
                      borderColor: "var(--clr-motion-trousseau-border)",
                    }}
                  />
                  <span>{activeSwatch.label}</span>
                </span>
              </div>

              {/* Swipeable Garment Look Card + Vertical Curtain Sweep */}
              <motion.div
                drag={reduceMotion ? false : "x"}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.18}
                onDragEnd={handleDragEnd}
                onClick={() => setViewSide((prev) => (prev === "front" ? "back" : "front"))}
                className="relative aspect-[4/5] w-full cursor-grab overflow-hidden rounded-2xl border active:cursor-grabbing select-none"
                style={{
                  background: "var(--clr-motion-trousseau-soft)",
                  borderColor: "var(--clr-motion-trousseau-border)",
                }}
                whileTap={reduceMotion ? undefined : { scale: 0.99 }}
              >
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`${currentProduct.id}-${viewSide}`}
                    initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 10, scale: 0.985 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={reduceMotion ? { opacity: 1 } : { opacity: 0, y: -10, scale: 0.985 }}
                    transition={reduceMotion ? { duration: 0 } : SILK_SPRING}
                    className="relative h-full w-full"
                  >
                    {activeImage ? (
                      <img
                        src={activeImage}
                        alt={currentProduct.name}
                        className={`h-full w-full object-cover transition-transform duration-500 ${
                          viewSide === "back" && (!currentProduct.images || currentProduct.images.length < 2)
                            ? "scale-105"
                            : ""
                        }`}
                        draggable={false}
                        loading="eager"
                        fetchPriority="high"
                        decoding="async"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-sm font-medium" style={{ color: "var(--clr-motion-trousseau-muted)" }}>
                        {currentProduct.name}
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>

                {/* Top-to-Bottom Vertical Curtain Color-Sweep */}
                {!reduceMotion && (
                  <motion.div
                    key={`curtain-${curtainKey}`}
                    initial={{ scaleY: 0, opacity: 0.55 }}
                    animate={{ scaleY: [0, 1, 0], opacity: [0.55, 0.35, 0] }}
                    transition={{ duration: 0.65, ease: "easeInOut" }}
                    className="pointer-events-none absolute inset-0"
                    style={{
                      transformOrigin: "top",
                      background: "var(--trousseau-active-swatch)",
                    }}
                  />
                )}

                {/* Bottom Studio Caption */}
                <div
                  className="pointer-events-none absolute inset-x-3 bottom-3 flex items-center justify-between rounded-xl border px-3 py-2 text-xs font-medium backdrop-blur-sm"
                  style={{
                    background: "var(--clr-motion-trousseau-surface)",
                    borderColor: "var(--clr-motion-trousseau-border)",
                    color: "var(--clr-motion-trousseau-muted)",
                  }}
                >
                  <span>{c.trousseauSwipeHint}</span>
                  <span className="font-bold" style={{ color: "var(--clr-motion-trousseau-accent)" }}>
                    {activeFabric.label}
                  </span>
                </div>
              </motion.div>
            </div>
          </div>

          {/* Right/End: Interactive Swatches, Sizes, Packs & Discreet COD */}
          <div className="space-y-5 lg:col-span-6">
            <div
              className="rounded-3xl border p-4 sm:p-6 shadow-sm space-y-5"
              style={{
                background: "var(--clr-motion-trousseau-surface)",
                borderColor: "var(--clr-motion-trousseau-border)",
              }}
            >
              {/* Product Title & Dynamic Price */}
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b pb-4" style={{ borderColor: "var(--clr-motion-trousseau-border)" }}>
                <div>
                  <h3 className="text-lg font-bold sm:text-xl">{currentProduct.name}</h3>
                  <p className="text-xs font-medium" style={{ color: "var(--clr-motion-trousseau-muted)" }}>
                    {activeSwatch.label} · {activeFabric.label} · {selectedSize}
                  </p>
                </div>
                <div className="text-end">
                  <div className="text-2xl font-extrabold tabular-nums" style={{ color: "var(--clr-motion-trousseau-accent)" }}>
                    {formatAmount(discountedTotal)} {currency}
                  </div>
                  {savingsAmount > 0 && (
                    <div className="text-xs font-semibold" style={{ color: "var(--clr-motion-trousseau-gold)" }}>
                      {c.trousseauSavingsLabel}: {formatAmount(savingsAmount)} {currency}
                    </div>
                  )}
                </div>
              </div>

              {/* Color Swatches */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span>{c.trousseauColorLabel}</span>
                  <span style={{ color: "var(--clr-motion-trousseau-accent)" }}>{activeSwatch.label}</span>
                </div>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {swatches.map((swatch) => {
                    const isSelected = swatch.id === selectedColor;
                    return (
                      <button
                        key={swatch.id}
                        type="button"
                        onClick={() => handleSelectColor(swatch.id)}
                        className="flex items-center gap-2 rounded-xl border px-2.5 py-2 text-xs font-semibold transition-all"
                        style={{
                          background: isSelected ? "var(--clr-motion-trousseau-accent-soft)" : "var(--clr-motion-trousseau-soft)",
                          borderColor: isSelected ? "var(--clr-motion-trousseau-accent)" : "var(--clr-motion-trousseau-border)",
                          color: "var(--clr-motion-trousseau-ink)",
                        }}
                      >
                        <span
                          className="h-4 w-4 shrink-0 rounded-full border"
                          style={{
                            ["--swatch-dot" as string]: swatch.token,
                            background: "var(--swatch-dot)",
                            borderColor: "var(--clr-motion-trousseau-border)",
                          }}
                        />
                        <span className="truncate">{swatch.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Fabric Pills */}
              <div className="space-y-2">
                <div className="text-xs font-semibold">{c.trousseauFabricLabel}</div>
                <div className="flex flex-wrap gap-2">
                  {fabrics.map((fabric) => {
                    const isSelected = fabric.id === selectedFabric;
                    return (
                      <button
                        key={fabric.id}
                        type="button"
                        onClick={() => handleSelectFabric(fabric.id)}
                        className="rounded-full border px-4 py-1.5 text-xs font-semibold transition-all"
                        style={{
                          background: isSelected ? "var(--clr-motion-trousseau-accent)" : "var(--clr-motion-trousseau-soft)",
                          borderColor: isSelected ? "var(--clr-motion-trousseau-accent)" : "var(--clr-motion-trousseau-border)",
                          color: isSelected ? "var(--clr-motion-trousseau-surface)" : "var(--clr-motion-trousseau-ink)",
                        }}
                      >
                        {fabric.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Size Selector & Live Measurements */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
                  <span>{c.trousseauSizeLabel}</span>
                  <span style={{ color: "var(--clr-motion-trousseau-muted)" }}>
                    {c.trousseauMeasurementsLabel}: <strong style={{ color: "var(--clr-motion-trousseau-ink)" }}>{SIZE_MEASUREMENTS[selectedSize]}</strong>
                  </span>
                </div>
                <div className="grid grid-cols-5 gap-2">
                  {SIZE_LIST.map((size) => {
                    const isSelected = size === selectedSize;
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setSelectedSize(size)}
                        className="rounded-xl border py-2 text-xs font-bold transition-all"
                        style={{
                          background: isSelected ? "var(--clr-motion-trousseau-ink)" : "var(--clr-motion-trousseau-soft)",
                          borderColor: isSelected ? "var(--clr-motion-trousseau-ink)" : "var(--clr-motion-trousseau-border)",
                          color: isSelected ? "var(--clr-motion-trousseau-surface)" : "var(--clr-motion-trousseau-ink)",
                        }}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Trousseau Pack Selector */}
              <div className="space-y-2">
                <div className="text-xs font-semibold">{c.trousseauPackLabel}</div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {PACK_OPTIONS.map((option) => {
                    const isSelected = option.qty === selectedPack;
                    const packPrice = Math.round(unitPrice * option.qty * (1 - option.discount));
                    return (
                      <button
                        key={option.qty}
                        type="button"
                        onClick={() => setSelectedPack(option.qty)}
                        className="flex flex-col items-start justify-between rounded-2xl border p-3 text-start transition-all"
                        style={{
                          background: isSelected ? "var(--clr-motion-trousseau-accent-soft)" : "var(--clr-motion-trousseau-soft)",
                          borderColor: isSelected ? "var(--clr-motion-trousseau-accent)" : "var(--clr-motion-trousseau-border)",
                        }}
                      >
                        <span className="text-xs font-bold" style={{ color: "var(--clr-motion-trousseau-ink)" }}>
                          {packLabel(option.qty)}
                        </span>
                        <span className="mt-1 text-sm font-extrabold tabular-nums" style={{ color: "var(--clr-motion-trousseau-accent)" }}>
                          {formatAmount(packPrice)} {currency}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Discreet Algerian COD Trust Banner */}
              <div
                className="flex items-start gap-2.5 rounded-2xl border p-3 text-xs font-semibold leading-relaxed"
                style={{
                  background: "var(--clr-motion-trousseau-trust-bg)",
                  borderColor: "var(--clr-motion-trousseau-trust-border)",
                  color: "var(--clr-motion-trousseau-ink)",
                }}
              >
                <Lock className="mt-0.5 h-4 w-4 shrink-0" style={{ color: "var(--clr-motion-trousseau-accent)" }} aria-hidden="true" />
                <span>{c.trousseauDiscreetCodBadge}</span>
              </div>

              {/* Order CTA */}
              <button
                type="button"
                onClick={() => syncOrderForm(true)}
                className="flex w-full items-center justify-center gap-2 rounded-2xl px-5 py-3.5 text-sm font-bold shadow-sm transition-transform active:scale-[0.99]"
                style={{
                  background: "var(--clr-motion-trousseau-accent)",
                  color: "var(--clr-motion-trousseau-surface)",
                }}
              >
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <span>{c.trousseauOrderCta}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default TrousseauSilkAtelierMotion;
