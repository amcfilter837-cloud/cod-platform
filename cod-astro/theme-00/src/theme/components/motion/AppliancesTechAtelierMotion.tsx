import { AnimatePresence, motion, useReducedMotion, type PanInfo } from "framer-motion";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Cpu, Gauge, Plus, ShieldCheck, Sparkles, X, Zap } from "lucide-react";
import { formatAmount } from "@/theme/utils/money";
import type { StoreFrontContent } from "@/theme/content/types";
import { arAppliancesMotion } from "@/theme/content/ar/appliances-motion";

export interface AppliancesTechProduct {
  id: string;
  name: string;
  price: number;
  comparePrice?: number;
  image?: string | null;
  images?: string[];
  variantId?: string | null;
  variantLabel?: string;
  capacities?: string[];
}

export interface AppliancesTechAtelierMotionProps {
  products?: AppliancesTechProduct[];
  content?: StoreFrontContent;
  isRTL?: boolean;
  currency?: string;
  title?: string;
}

type AngleId = "front" | "angles" | "details";
type FinishId = "stainless" | "matte_black";
type HotspotId = "wattage" | "capacity" | "processor" | "efficiency";

const STUDIO_SPRING = {
  type: "spring",
  stiffness: 260,
  damping: 24,
} as const;

const APPLIANCE_CAPACITIES: ReadonlyArray<{ label: string; multiplier: number }> = [
  { label: "6L", multiplier: 1 },
  { label: "8L", multiplier: 1.14 },
];

const TECH_CAPACITIES: ReadonlyArray<{ label: string; multiplier: number }> = [
  { label: "128GB", multiplier: 1 },
  { label: "256GB", multiplier: 1.12 },
  { label: "512GB", multiplier: 1.26 },
];

const ANGLE_ORDER: readonly AngleId[] = ["front", "angles", "details"];

function resolveCapacityOptions(product: AppliancesTechProduct | null): ReadonlyArray<{ label: string; multiplier: number }> {
  if (product?.capacities && product.capacities.length > 0) {
    return product.capacities.slice(0, 4).map((label, idx) => ({
      label,
      multiplier: Number((1 + idx * 0.12).toFixed(2)),
    }));
  }
  const text = (product?.name ?? "").toLowerCase();
  if (/watch|anc|phone|smartphone|laptop|pc|tablet|earbuds|headphone|ساعة|هاتف|حاسوب|لابتوب|سماعات|باور/i.test(text)) {
    return TECH_CAPACITIES;
  }
  return APPLIANCE_CAPACITIES;
}

export const AppliancesTechAtelierMotion: React.FC<AppliancesTechAtelierMotionProps> = ({
  products = [],
  content,
  isRTL = true,
  currency = "DZD",
  title,
}) => {
  const reduceMotion = useReducedMotion();
  const c = content ?? arAppliancesMotion;

  const validProducts = useMemo(
    () => products.filter((p) => Boolean(p && p.id && p.name)),
    [products],
  );

  const [activeIndex, setActiveIndex] = useState(0);
  const [activeAngle, setActiveAngle] = useState<AngleId>("front");
  const [activeHotspot, setActiveHotspot] = useState<HotspotId | null>("wattage");
  const [selectedFinish, setSelectedFinish] = useState<FinishId>("stainless");

  const currentProduct = validProducts[activeIndex] ?? validProducts[0] ?? null;
  const capacityOptions = useMemo(() => resolveCapacityOptions(currentProduct), [currentProduct]);
  const [selectedCapacity, setSelectedCapacity] = useState<string>(capacityOptions[0]?.label ?? "6L");

  useEffect(() => {
    setSelectedCapacity(capacityOptions[0]?.label ?? "6L");
  }, [capacityOptions]);

  const activeCapacityOpt =
    capacityOptions.find((opt) => opt.label === selectedCapacity) ?? capacityOptions[0] ?? { label: "6L", multiplier: 1 };

  const finishes = useMemo(
    () => [
      { id: "stainless" as const, label: c.appliancesFinishStainless, token: "var(--clr-motion-appliances-finish-stainless)" },
      { id: "matte_black" as const, label: c.appliancesFinishMatteBlack, token: "var(--clr-motion-appliances-finish-black)" },
    ],
    [c.appliancesFinishMatteBlack, c.appliancesFinishStainless],
  );

  const activeFinish = finishes.find((f) => f.id === selectedFinish) ?? finishes[0];

  const basePrice = currentProduct?.price ?? 0;
  const computedPrice = Math.round(basePrice * activeCapacityOpt.multiplier);
  const computedCompare = currentProduct?.comparePrice
    ? Math.round(currentProduct.comparePrice * activeCapacityOpt.multiplier)
    : undefined;

  const angleImages = useMemo(() => {
    if (!currentProduct) {
      return { front: "", angles: "", details: "" };
    }
    const primary = currentProduct.images?.[0] || currentProduct.image || "";
    const secondary = currentProduct.images?.[1] || primary;
    const tertiary = currentProduct.images?.[2] || secondary;
    return {
      front: primary,
      angles: secondary,
      details: tertiary,
    };
  }, [currentProduct]);

  const activeImage = angleImages[activeAngle];
  const hasMultipleImages = useMemo(() => {
    if (!currentProduct?.images) return false;
    return new Set(currentProduct.images.filter(Boolean)).size > 1;
  }, [currentProduct]);

  const hotspots = useMemo(
    () => [
      {
        id: "wattage" as const,
        label: c.appliancesSpecWattageLabel,
        value: c.appliancesSpecWattageValue,
        posClass: "top-[18%] start-[14%]",
        icon: Zap,
      },
      {
        id: "capacity" as const,
        label: c.appliancesSpecCapacityLabel,
        value: c.appliancesSpecCapacityValue,
        posClass: "top-[24%] end-[14%]",
        icon: Gauge,
      },
      {
        id: "processor" as const,
        label: c.appliancesSpecProcessorLabel,
        value: c.appliancesSpecProcessorValue,
        posClass: "bottom-[26%] start-[16%]",
        icon: Cpu,
      },
      {
        id: "efficiency" as const,
        label: c.appliancesSpecEfficiencyLabel,
        value: c.appliancesSpecEfficiencyValue,
        posClass: "bottom-[20%] end-[16%]",
        icon: Sparkles,
      },
    ],
    [
      c.appliancesSpecCapacityLabel,
      c.appliancesSpecCapacityValue,
      c.appliancesSpecEfficiencyLabel,
      c.appliancesSpecEfficiencyValue,
      c.appliancesSpecProcessorLabel,
      c.appliancesSpecProcessorValue,
      c.appliancesSpecWattageLabel,
      c.appliancesSpecWattageValue,
    ],
  );

  const selectedPin = hotspots.find((h) => h.id === activeHotspot) ?? null;

  const syncOrderForm = useCallback(
    (scrollToForm: boolean) => {
      if (!currentProduct) return;
      const form =
        document.querySelector<HTMLFormElement>("#order-section form[data-checkout]") ??
        document.querySelector<HTMLFormElement>("form[data-checkout]");

      const composedLabel = `${activeCapacityOpt.label} · ${activeFinish.label}`;

      if (form) {
        const productIdInput = form.querySelector<HTMLInputElement>('input[name="productId"]');
        const productNameInput = form.querySelector<HTMLInputElement>('input[name="productName"]');
        const priceInput = form.querySelector<HTMLInputElement>("#price-input");
        const variantIdInput = form.querySelector<HTMLInputElement>("#variant-id-input");
        const variantLabelInput = form.querySelector<HTMLInputElement>("#variant-label-input");

        if (productIdInput && currentProduct.id) productIdInput.value = currentProduct.id;
        if (productNameInput) productNameInput.value = currentProduct.name;
        if (priceInput && computedPrice > 0) priceInput.value = String(computedPrice);
        if (variantIdInput && currentProduct.variantId) variantIdInput.value = currentProduct.variantId;
        if (variantLabelInput) variantLabelInput.value = composedLabel;

        const preview = form.querySelector<HTMLElement>("[data-selected-color-preview]");
        const previewImg = form.querySelector<HTMLImageElement>("[data-selected-color-img]");
        const previewName = form.querySelector<HTMLElement>("[data-selected-color-name]");
        if (preview && previewName) {
          preview.hidden = false;
          previewName.textContent = composedLabel;
          if (previewImg && angleImages.front) {
            previewImg.src = angleImages.front;
            previewImg.alt = currentProduct.name;
            previewImg.hidden = false;
          }
        }

        const summaryName = form.querySelector<HTMLElement>("#summary-product-name");
        const summaryPrice = form.querySelector<HTMLElement>("#summary-item-price");
        const summaryTotal = form.querySelector<HTMLElement>("#summary-total");
        if (summaryName) summaryName.textContent = [currentProduct.name, composedLabel].join(" · ");
        const formattedTotal = [formatAmount(computedPrice), currency].join(" ");
        if (summaryPrice && computedPrice > 0) summaryPrice.textContent = formattedTotal;
        if (summaryTotal && computedPrice > 0) summaryTotal.textContent = formattedTotal;

        form.dispatchEvent(
          new CustomEvent("wocart:appliances-select", {
            bubbles: true,
            detail: {
              productId: currentProduct.id,
              capacity: activeCapacityOpt.label,
              finish: activeFinish.label,
              totalPrice: computedPrice,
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
          }, 260);
        }
      } else if (scrollToForm) {
        window.location.hash = "#order-section";
      }
    },
    [
      activeCapacityOpt.label,
      activeFinish.label,
      angleImages.front,
      computedPrice,
      currency,
      currentProduct,
      reduceMotion,
    ],
  );

  useEffect(() => {
    syncOrderForm(false);
  }, [syncOrderForm]);

  if (!currentProduct) return null;

  const cycleAngle = (delta: number) => {
    const idx = ANGLE_ORDER.indexOf(activeAngle);
    const next = ANGLE_ORDER[(idx + delta + ANGLE_ORDER.length) % ANGLE_ORDER.length] ?? "front";
    setActiveAngle(next);
  };

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (Math.abs(info.offset.x) > 32 || Math.abs(info.velocity.x) > 200) {
      cycleAngle(info.offset.x < 0 ? 1 : -1);
    }
  };

  const stepProduct = (delta: number) => {
    if (validProducts.length <= 1) return;
    setActiveIndex((prev) => (prev + delta + validProducts.length) % validProducts.length);
    setActiveAngle("front");
    setActiveHotspot("wattage");
  };

  const angleLabels: Record<AngleId, string> = {
    front: c.appliancesAngleFront,
    angles: c.appliancesAngleSide,
    details: c.appliancesAngleDetail,
  };

  return (
    <section
      dir={isRTL ? "rtl" : "ltr"}
      aria-label={title || c.appliancesTitle}
      className="w-full overflow-x-clip py-6 px-3 sm:px-6 lg:py-10"
      style={{
        background: "var(--clr-motion-appliances-bg)",
        color: "var(--clr-motion-appliances-ink)",
      }}
    >
      <div className="mx-auto max-w-6xl">
        {/* Studio Header */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 sm:mb-7">
          <div>
            <div
              className="mb-2 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold tracking-wide"
              style={{
                background: "var(--clr-motion-appliances-surface)",
                borderColor: "var(--clr-motion-appliances-border)",
                color: "var(--clr-motion-appliances-accent)",
              }}
            >
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{c.appliancesStudioBadge}</span>
            </div>
            <h2 className="text-xl font-extrabold tracking-tight sm:text-2xl lg:text-3xl">
              {title || c.appliancesTitle}
            </h2>
          </div>

          {validProducts.length > 1 && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => stepProduct(-1)}
                aria-label={c.appliancesPrevAria}
                className="flex h-10 w-10 items-center justify-center rounded-full border transition-transform active:scale-95"
                style={{
                  background: "var(--clr-motion-appliances-surface)",
                  borderColor: "var(--clr-motion-appliances-border)",
                  color: "var(--clr-motion-appliances-ink)",
                }}
              >
                {isRTL ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
              </button>
              <span
                className="min-w-12 text-center text-xs font-bold tabular-nums"
                style={{ color: "var(--clr-motion-appliances-muted)" }}
              >
                {activeIndex + 1} / {validProducts.length}
              </span>
              <button
                type="button"
                onClick={() => stepProduct(1)}
                aria-label={c.appliancesNextAria}
                className="flex h-10 w-10 items-center justify-center rounded-full border transition-transform active:scale-95"
                style={{
                  background: "var(--clr-motion-appliances-surface)",
                  borderColor: "var(--clr-motion-appliances-border)",
                  color: "var(--clr-motion-appliances-ink)",
                }}
              >
                {isRTL ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
              </button>
            </div>
          )}
        </div>

        {/* Main Precision Studio Grid */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* Left / Pedestal Stage */}
          <div className="lg:col-span-7">
            <div
              className="relative overflow-hidden rounded-3xl border p-4 shadow-sm sm:p-6"
              style={{
                background: "var(--clr-motion-appliances-surface)",
                borderColor: "var(--clr-motion-appliances-border)",
              }}
            >
              {/* Technical Grid Overlay */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-80"
                style={{
                  backgroundImage:
                    "linear-gradient(to right, var(--clr-motion-appliances-grid) 1px, transparent 1px), linear-gradient(to bottom, var(--clr-motion-appliances-grid) 1px, transparent 1px)",
                  backgroundSize: "28px 28px",
                }}
              />

              {/* Top Bar: Angle Switcher + Warranty Pill */}
              <div className="relative z-10 mb-3 flex flex-wrap items-center justify-between gap-2">
                <div
                  className="inline-flex rounded-full border p-0.5"
                  style={{
                    borderColor: "var(--clr-motion-appliances-border)",
                    background: "var(--clr-motion-appliances-soft)",
                  }}
                >
                  {ANGLE_ORDER.map((angle) => {
                    const isSelected = activeAngle === angle;
                    return (
                      <button
                        key={angle}
                        type="button"
                        onClick={() => setActiveAngle(angle)}
                        className="rounded-full px-3 py-1.5 text-xs font-bold transition-colors"
                        style={{
                          background: isSelected ? "var(--clr-motion-appliances-surface)" : "transparent",
                          color: isSelected ? "var(--clr-motion-appliances-accent)" : "var(--clr-motion-appliances-muted)",
                        }}
                      >
                        {angleLabels[angle]}
                      </button>
                    );
                  })}
                </div>

                <span
                  className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold"
                  style={{
                    background: "var(--clr-motion-appliances-accent-soft)",
                    color: "var(--clr-motion-appliances-accent)",
                  }}
                >
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{c.appliancesWarrantyBadge}</span>
                </span>
              </div>

              {/* Floating Device Pedestal */}
              <motion.div
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.14}
                onDragEnd={handleDragEnd}
                className="relative z-10 flex min-h-[270px] cursor-grab items-center justify-center rounded-2xl border p-4 active:cursor-grabbing sm:min-h-[370px]"
                style={{
                  borderColor: "var(--clr-motion-appliances-border)",
                  background: "var(--clr-motion-appliances-bg)",
                  touchAction: "pan-y",
                }}
              >
                {/* Pedestal Floor Glow */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-10 bottom-4 h-10 rounded-full"
                  style={{ background: "var(--clr-motion-appliances-pedestal)" }}
                />

                <AnimatePresence mode="wait">
                  <motion.div
                    key={`${currentProduct.id}-${activeAngle}`}
                    initial={reduceMotion ? false : { opacity: 0, y: 12, scale: 0.96 }}
                    animate={
                      reduceMotion
                        ? { opacity: 1 }
                        : {
                            opacity: 1,
                            y: [0, -6, 0],
                            scale:
                              !hasMultipleImages && activeAngle === "details"
                                ? 1.07
                                : !hasMultipleImages && activeAngle === "angles"
                                  ? 1.02
                                  : 1,
                          }
                    }
                    exit={reduceMotion ? undefined : { opacity: 0, y: -8, scale: 0.96 }}
                    transition={
                      reduceMotion
                        ? { duration: 0.1 }
                        : {
                            ...STUDIO_SPRING,
                            y: {
                              duration: 3.4,
                              repeat: Infinity,
                              ease: "easeInOut",
                            },
                          }
                    }
                    className="relative flex w-full max-w-[300px] items-center justify-center sm:max-w-[340px]"
                    style={{ willChange: "transform, opacity" }}
                  >
                    {activeImage ? (
                      <img
                        src={activeImage}
                        alt={[currentProduct.name, angleLabels[activeAngle]].join(" — ")}
                        className="max-h-[240px] w-full rounded-2xl object-contain drop-shadow-xl sm:max-h-[310px]"
                        draggable={false}
                        loading="eager"
                        fetchPriority="high"
                        decoding="async"
                      />
                    ) : (
                      <div
                        className="flex h-56 w-56 items-center justify-center rounded-2xl border border-dashed text-xs font-semibold"
                        style={{
                          borderColor: "var(--clr-motion-appliances-border)",
                          color: "var(--clr-motion-appliances-muted)",
                        }}
                      >
                        {currentProduct.name}
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>

                {/* Interactive Spec Hotspot Pins (+) */}
                {hotspots.map((pin) => {
                  const isActive = activeHotspot === pin.id;
                  return (
                    <button
                      key={pin.id}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveHotspot((prev) => (prev === pin.id ? null : pin.id));
                      }}
                      aria-label={[c.appliancesPinAria, pin.label].join(": ")}
                      aria-pressed={isActive}
                      className={`absolute z-20 flex h-8 w-8 items-center justify-center rounded-full border shadow-md transition-transform active:scale-90 ${pin.posClass}`}
                      style={{
                        background: isActive ? "var(--clr-motion-appliances-accent)" : "var(--clr-motion-appliances-surface)",
                        borderColor: isActive ? "var(--clr-motion-appliances-accent)" : "var(--clr-motion-appliances-border)",
                        color: isActive ? "var(--clr-motion-appliances-surface)" : "var(--clr-motion-appliances-ink)",
                        boxShadow: isActive ? "0 0 0 6px var(--clr-motion-appliances-pin-ring)" : undefined,
                      }}
                    >
                      {isActive ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                    </button>
                  );
                })}
              </motion.div>

              {/* Editorial Spec Callout Pill */}
              <div className="relative z-10 mt-3 min-h-[54px]">
                <AnimatePresence mode="wait">
                  {selectedPin ? (
                    <motion.div
                      key={selectedPin.id}
                      initial={reduceMotion ? false : { opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={reduceMotion ? undefined : { opacity: 0, y: -4 }}
                      transition={STUDIO_SPRING}
                      className="flex items-center justify-between gap-3 rounded-2xl border px-3.5 py-2.5"
                      style={{
                        background: "var(--clr-motion-appliances-soft)",
                        borderColor: "var(--clr-motion-appliances-accent)",
                      }}
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl"
                          style={{
                            background: "var(--clr-motion-appliances-accent-soft)",
                            color: "var(--clr-motion-appliances-accent)",
                          }}
                        >
                          <selectedPin.icon className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <div>
                          <div
                            className="text-[11px] font-bold"
                            style={{ color: "var(--clr-motion-appliances-accent)" }}
                          >
                            {selectedPin.label}
                          </div>
                          <div className="text-xs font-extrabold sm:text-sm">{selectedPin.value}</div>
                        </div>
                      </div>
                      <span
                        className="hidden text-[11px] font-medium sm:inline"
                        style={{ color: "var(--clr-motion-appliances-muted)" }}
                      >
                        {c.appliancesSwipeHint}
                      </span>
                    </motion.div>
                  ) : (
                    <p
                      className="py-2 text-center text-xs font-medium"
                      style={{ color: "var(--clr-motion-appliances-muted)" }}
                    >
                      {c.appliancesHotspotsTitle} · {c.appliancesSwipeHint}
                    </p>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>

          {/* Right / Capacity, Finish & Trust Control Panel */}
          <div className="lg:col-span-5">
            <div
              className="rounded-3xl border p-5 shadow-sm sm:p-6"
              style={{
                background: "var(--clr-motion-appliances-surface)",
                borderColor: "var(--clr-motion-appliances-border)",
              }}
            >
              <div className="mb-4">
                <h3 className="text-lg font-extrabold leading-snug sm:text-xl">{currentProduct.name}</h3>
                <div className="mt-2 flex flex-wrap items-baseline gap-2.5">
                  <span
                    className="text-2xl font-black tabular-nums"
                    style={{ color: "var(--clr-motion-appliances-accent)" }}
                  >
                    {formatAmount(computedPrice)} {currency}
                  </span>
                  {computedCompare && computedCompare > computedPrice && (
                    <span
                      className="text-sm font-semibold line-through tabular-nums"
                      style={{ color: "var(--clr-motion-appliances-muted)" }}
                    >
                      {formatAmount(computedCompare)} {currency}
                    </span>
                  )}
                </div>
              </div>

              {/* Spec Hotspot Quick Chips */}
              <div className="mb-4">
                <div
                  className="mb-2 text-xs font-bold"
                  style={{ color: "var(--clr-motion-appliances-muted)" }}
                >
                  {c.appliancesHotspotsTitle}
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {hotspots.map((pin) => {
                    const isSelected = activeHotspot === pin.id;
                    return (
                      <button
                        key={pin.id}
                        type="button"
                        onClick={() => setActiveHotspot(pin.id)}
                        className="flex items-center gap-1.5 rounded-xl border px-2.5 py-2 text-start text-[11px] font-bold transition-colors"
                        style={{
                          background: isSelected ? "var(--clr-motion-appliances-accent-soft)" : "var(--clr-motion-appliances-soft)",
                          borderColor: isSelected ? "var(--clr-motion-appliances-accent)" : "var(--clr-motion-appliances-border)",
                          color: isSelected ? "var(--clr-motion-appliances-accent)" : "var(--clr-motion-appliances-ink)",
                        }}
                      >
                        <pin.icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span className="truncate">{pin.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Capacity / Edition Selector */}
              <div className="mb-4">
                <div className="mb-2 flex items-center justify-between text-xs font-bold">
                  <span style={{ color: "var(--clr-motion-appliances-muted)" }}>{c.appliancesCapacityLabel}</span>
                  <span>{activeCapacityOpt.label}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {capacityOptions.map((opt) => {
                    const isSelected = opt.label === activeCapacityOpt.label;
                    return (
                      <button
                        key={opt.label}
                        type="button"
                        onClick={() => setSelectedCapacity(opt.label)}
                        className="min-w-[68px] flex-1 rounded-xl border px-3 py-2 text-xs font-extrabold transition-all active:scale-95"
                        style={{
                          background: isSelected ? "var(--clr-motion-appliances-ink)" : "var(--clr-motion-appliances-soft)",
                          borderColor: isSelected ? "var(--clr-motion-appliances-ink)" : "var(--clr-motion-appliances-border)",
                          color: isSelected ? "var(--clr-motion-appliances-surface)" : "var(--clr-motion-appliances-ink)",
                        }}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Finish Selector */}
              <div className="mb-5">
                <div className="mb-2 flex items-center justify-between text-xs font-bold">
                  <span style={{ color: "var(--clr-motion-appliances-muted)" }}>{c.appliancesFinishLabel}</span>
                  <span>{activeFinish.label}</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {finishes.map((finish) => {
                    const isSelected = finish.id === selectedFinish;
                    return (
                      <button
                        key={finish.id}
                        type="button"
                        onClick={() => setSelectedFinish(finish.id)}
                        className="flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold transition-all active:scale-95"
                        style={{
                          background: isSelected ? "var(--clr-motion-appliances-accent-soft)" : "var(--clr-motion-appliances-soft)",
                          borderColor: isSelected ? "var(--clr-motion-appliances-accent)" : "var(--clr-motion-appliances-border)",
                          color: "var(--clr-motion-appliances-ink)",
                        }}
                      >
                        <span
                          className="h-4 w-4 shrink-0 rounded-full border"
                          style={{
                            ["--finish-dot" as string]: finish.token,
                            background: "var(--finish-dot)",
                            borderColor: "var(--clr-motion-appliances-border)",
                          }}
                        />
                        <span className="truncate">{finish.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Algerian Electronics & Appliance Trust Strip */}
              <div
                className="mb-4 flex items-start gap-2.5 rounded-2xl border p-3 text-xs font-semibold leading-relaxed"
                style={{
                  background: "var(--clr-motion-appliances-trust-bg)",
                  borderColor: "var(--clr-motion-appliances-trust-border)",
                  color: "var(--clr-motion-appliances-trust-ink)",
                }}
              >
                <ShieldCheck
                  className="mt-0.5 h-4 w-4 shrink-0"
                  style={{ color: "var(--clr-motion-appliances-accent)" }}
                  aria-hidden="true"
                />
                <span>{c.appliancesTrustStrip}</span>
              </div>

              {/* Primary CTA */}
              <button
                type="button"
                onClick={() => syncOrderForm(true)}
                className="w-full rounded-2xl px-5 py-3.5 text-sm font-extrabold shadow-md transition-transform active:scale-[0.98]"
                style={{
                  background: "var(--clr-motion-appliances-accent)",
                  color: "var(--clr-motion-appliances-surface)",
                }}
              >
                {c.appliancesOrderCta}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AppliancesTechAtelierMotion;
