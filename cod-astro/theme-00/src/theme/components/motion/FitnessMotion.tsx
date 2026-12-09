import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  ChevronLeft,
  ChevronRight,
  Dumbbell,
  Flame,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";
import { formatAmount } from "@/theme/utils/money";
import type { StoreFrontContent } from "@/theme/content/types";
import { arFitnessMotion } from "@/theme/content/ar/fitness-motion";

export interface FitnessMotionProduct {
  id: string;
  name: string;
  price: number;
  comparePrice?: number;
  image?: string | null;
  images?: string[];
  variantId?: string | null;
  href?: string;
  capacities?: string[];
  flavors?: string[];
}

export interface FitnessMotionProps {
  products?: FitnessMotionProduct[];
  content?: StoreFrontContent;
  isRTL?: boolean;
  currency?: string;
  title?: string;
}

type GoalId = "mass" | "energy" | "recovery";

const ATHLETIC_SPRING = {
  type: "spring",
  stiffness: 360,
  damping: 28,
  mass: 0.8,
} as const;

const VIEWPORT_ONCE = {
  once: true,
  amount: "some",
} as const;

const ORDER_FORM_SELECTOR = '#order-section form[data-checkout], form[data-checkout]';

function findOrderForm(): HTMLFormElement | null {
  if (typeof document === "undefined") return null;
  return document.querySelector<HTMLFormElement>(ORDER_FORM_SELECTOR);
}

const DEFAULT_PACK_OPTIONS: ReadonlyArray<{ label: string; multiplier: number }> = [
  { label: "1kg", multiplier: 1 },
  { label: "2kg", multiplier: 1.75 },
  { label: "60 Servings", multiplier: 1.35 },
];

function resolvePackOptions(
  product: FitnessMotionProduct | null,
): ReadonlyArray<{ label: string; multiplier: number }> {
  if (product?.capacities && product.capacities.length > 0) {
    return product.capacities.slice(0, 4).map((label, idx) => ({
      label,
      multiplier: Number((1 + idx * 0.28).toFixed(2)),
    }));
  }
  return DEFAULT_PACK_OPTIONS;
}

export const FitnessMotion: React.FC<FitnessMotionProps> = ({
  products = [],
  content,
  isRTL = true,
  currency = "DZD",
  title,
}) => {
  const reduceMotion = Boolean(useReducedMotion());
  const c = content ?? arFitnessMotion;

  const validProducts = useMemo(
    () => products.filter((p) => Boolean(p && p.id && p.name)),
    [products],
  );

  const [activeIndex, setActiveIndex] = useState(0);
  const [activeGoal, setActiveGoal] = useState<GoalId>("mass");

  const currentProduct = validProducts[activeIndex] ?? validProducts[0] ?? null;
  const packOptions = useMemo(() => resolvePackOptions(currentProduct), [currentProduct]);
  const [selectedPack, setSelectedPack] = useState<string>(packOptions[0]?.label ?? "1kg");

  const flavorOptions = useMemo(() => {
    if (currentProduct?.flavors && currentProduct.flavors.length > 0) {
      return currentProduct.flavors.slice(0, 4);
    }
    return [
      c.fitnessFlavorChocolate,
      c.fitnessFlavorVanilla,
      c.fitnessFlavorBerry,
      c.fitnessFlavorUnflavored,
    ];
  }, [
    c.fitnessFlavorBerry,
    c.fitnessFlavorChocolate,
    c.fitnessFlavorUnflavored,
    c.fitnessFlavorVanilla,
    currentProduct,
  ]);

  const [selectedFlavor, setSelectedFlavor] = useState<string>(flavorOptions[0] ?? "");

  useEffect(() => {
    setSelectedPack(packOptions[0]?.label ?? "1kg");
  }, [packOptions]);

  useEffect(() => {
    setSelectedFlavor(flavorOptions[0] ?? "");
  }, [flavorOptions]);

  const activePack =
    packOptions.find((opt) => opt.label === selectedPack) ??
    packOptions[0] ??
    DEFAULT_PACK_OPTIONS[0];

  const basePrice = currentProduct?.price ?? 0;
  const computedPrice = Math.round(basePrice * activePack.multiplier);
  const computedCompare = currentProduct?.comparePrice
    ? Math.round(currentProduct.comparePrice * activePack.multiplier)
    : undefined;
  const savingsAmount =
    computedCompare && computedCompare > computedPrice
      ? computedCompare - computedPrice
      : 0;

  const productImages = useMemo(() => {
    if (!currentProduct) return [];
    return [
      ...(currentProduct.images ?? []),
      ...(currentProduct.image ? [currentProduct.image] : []),
    ].filter((img, idx, arr): img is string => Boolean(img) && arr.indexOf(img) === idx);
  }, [currentProduct]);

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  useEffect(() => {
    setActiveImageIdx(0);
  }, [currentProduct?.id]);

  const activeImage = productImages[activeImageIdx] ?? productImages[0] ?? "";

  const goals = useMemo(
    () => [
      {
        id: "mass" as const,
        label: c.fitnessGoalMass,
        icon: Dumbbell,
        metricLabel: c.fitnessMetricProteinLabel,
        metricValue: c.fitnessMetricProteinValue,
      },
      {
        id: "energy" as const,
        label: c.fitnessGoalEnergy,
        icon: Zap,
        metricLabel: c.fitnessMetricPurityLabel,
        metricValue: c.fitnessMetricPurityValue,
      },
      {
        id: "recovery" as const,
        label: c.fitnessGoalRecovery,
        icon: Flame,
        metricLabel: c.fitnessMetricAbsorptionLabel,
        metricValue: c.fitnessMetricAbsorptionValue,
      },
    ],
    [
      c.fitnessGoalEnergy,
      c.fitnessGoalMass,
      c.fitnessGoalRecovery,
      c.fitnessMetricAbsorptionLabel,
      c.fitnessMetricAbsorptionValue,
      c.fitnessMetricProteinLabel,
      c.fitnessMetricProteinValue,
      c.fitnessMetricPurityLabel,
      c.fitnessMetricPurityValue,
    ],
  );

  const activeGoalData = goals.find((g) => g.id === activeGoal) ?? goals[0];

  const syncOrderForm = useCallback(
    (scrollToForm: boolean) => {
      if (!currentProduct) return;
      const form =
        document.querySelector<HTMLFormElement>("#order-section form[data-checkout]") ??
        document.querySelector<HTMLFormElement>("form[data-checkout]");

      const composedLabel = [activePack.label, selectedFlavor, activeGoalData.label]
        .filter(Boolean)
        .join(" · ");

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
          if (previewImg && activeImage) {
            previewImg.src = activeImage;
            previewImg.alt = currentProduct.name;
            previewImg.hidden = false;
          }
        }

        const summaryName = form.querySelector<HTMLElement>("#summary-product-name");
        const summaryPrice = form.querySelector<HTMLElement>("#summary-item-price");
        const summaryTotal = form.querySelector<HTMLElement>("#summary-total");
        if (summaryName) summaryName.textContent = currentProduct.name;
        const formattedTotal = [formatAmount(computedPrice), currency].join(" ");
        if (summaryPrice && computedPrice > 0) summaryPrice.textContent = formattedTotal;
        if (summaryTotal && computedPrice > 0) summaryTotal.textContent = formattedTotal;

        form.dispatchEvent(
          new CustomEvent("wocart:fitness-select", {
            bubbles: true,
            detail: {
              productId: currentProduct.id,
              goal: activeGoalData.id,
              pack: activePack.label,
              flavor: selectedFlavor,
              price: computedPrice,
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
          }, 240);
        }
      } else if (scrollToForm) {
        if (currentProduct.href) {
          window.location.href = currentProduct.href;
        } else {
          window.location.hash = "#order-section";
        }
      }
    },
    [
      activeGoalData.id,
      activeGoalData.label,
      activeImage,
      activePack.label,
      computedPrice,
      currency,
      currentProduct,
      reduceMotion,
      selectedFlavor,
    ],
  );

  useEffect(() => {
    syncOrderForm(false);
  }, [syncOrderForm]);

  if (!currentProduct) return null;

  const stepProduct = (delta: number) => {
    if (validProducts.length <= 1) return;
    setActiveIndex((prev) => (prev + delta + validProducts.length) % validProducts.length);
  };

  const hasOrderFormOnPage = Boolean(findOrderForm());

  return (
    <motion.section
      dir={isRTL ? "rtl" : "ltr"}
      aria-label={title || c.fitnessTitle}
      initial={reduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT_ONCE}
      transition={reduceMotion ? { duration: 0 } : ATHLETIC_SPRING}
      className="w-full overflow-x-clip py-6 px-3 sm:px-6 lg:py-10"
      style={{
        background: "var(--clr-motion-fitness-bg)",
        color: "var(--clr-motion-fitness-ink)",
      }}
    >
      <div className="mx-auto max-w-6xl">
        {/* Top Athletic Header */}
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1.5">
            <span
              className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-bold tracking-wide uppercase"
              style={{
                background: "var(--clr-motion-fitness-accent-soft)",
                borderColor: "var(--clr-motion-fitness-accent)",
                color: "var(--clr-motion-fitness-accent)",
              }}
            >
              <Activity className="h-3.5 w-3.5" aria-hidden="true" />
              {c.fitnessBadge}
            </span>
            <h2
              className="text-2xl font-extrabold tracking-tight sm:text-3xl"
              style={{ color: "var(--clr-motion-fitness-ink)" }}
            >
              {title || c.fitnessTitle}
            </h2>
            <p
              className="max-w-2xl text-sm sm:text-base"
              style={{ color: "var(--clr-motion-fitness-muted)" }}
            >
              {c.fitnessSubtitle}
            </p>
          </div>

          {validProducts.length > 1 && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => stepProduct(-1)}
                aria-label={c.fitnessPrevAria}
                className="flex h-10 w-10 items-center justify-center rounded-md border transition-transform active:scale-95"
                style={{
                  background: "var(--clr-motion-fitness-surface)",
                  borderColor: "var(--clr-motion-fitness-border)",
                  color: "var(--clr-motion-fitness-ink)",
                }}
              >
                {isRTL ? <ChevronRight className="h-5 w-5" /> : <ChevronLeft className="h-5 w-5" />}
              </button>
              <span
                dir="ltr"
                className="min-w-[3.2rem] text-center text-xs font-bold tabular-nums"
                style={{ color: "var(--clr-motion-fitness-muted)" }}
              >
                {activeIndex + 1} / {validProducts.length}
              </span>
              <button
                type="button"
                onClick={() => stepProduct(1)}
                aria-label={c.fitnessNextAria}
                className="flex h-10 w-10 items-center justify-center rounded-md border transition-transform active:scale-95"
                style={{
                  background: "var(--clr-motion-fitness-surface)",
                  borderColor: "var(--clr-motion-fitness-border)",
                  color: "var(--clr-motion-fitness-ink)",
                }}
              >
                {isRTL ? <ChevronLeft className="h-5 w-5" /> : <ChevronRight className="h-5 w-5" />}
              </button>
            </div>
          )}
        </div>

        {/* Main Athletic Stage Grid */}
        <div
          className="grid grid-cols-1 gap-6 rounded-xl border p-4 sm:p-6 lg:grid-cols-12 lg:gap-8"
          style={{
            background: "var(--clr-motion-fitness-surface)",
            borderColor: "var(--clr-motion-fitness-border)",
          }}
        >
          {/* Visual Performance Stage (Single-photo resilient) */}
          <div className="lg:col-span-6">
            <div
              className="relative flex aspect-[4/5] w-full items-center justify-center overflow-hidden rounded-lg border"
              style={{
                background: "var(--clr-motion-fitness-surface-alt)",
                borderColor: "var(--clr-motion-fitness-border)",
              }}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{ background: "var(--clr-motion-fitness-glow)" }}
              />
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${currentProduct.id}-${activeImageIdx}`}
                  initial={reduceMotion ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={reduceMotion ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.98 }}
                  transition={reduceMotion ? { duration: 0 } : ATHLETIC_SPRING}
                  className="relative z-10 flex h-full w-full items-center justify-center p-4"
                >
                  {activeImage ? (
                    <img
                      src={activeImage}
                      alt={currentProduct.name}
                      className="max-h-full max-w-full rounded-md object-contain"
                      loading="eager"
                    />
                  ) : (
                    <Dumbbell
                      className="h-20 w-20 opacity-40"
                      style={{ color: "var(--clr-motion-fitness-accent)" }}
                      aria-hidden="true"
                    />
                  )}
                </motion.div>
              </AnimatePresence>

              {/* Performance Metric Badge */}
              <div
                className="absolute bottom-3 start-3 z-20 flex items-center gap-2 rounded-md border px-3 py-1.5 backdrop-blur-sm"
                style={{
                  background: "var(--clr-motion-fitness-surface)",
                  borderColor: "var(--clr-motion-fitness-border)",
                }}
              >
                <activeGoalData.icon
                  className="h-4 w-4 shrink-0"
                  style={{ color: "var(--clr-motion-fitness-accent)" }}
                  aria-hidden="true"
                />
                <div className="text-xs leading-tight">
                  <span
                    className="block font-semibold"
                    style={{ color: "var(--clr-motion-fitness-muted)" }}
                  >
                    {activeGoalData.metricLabel}
                  </span>
                  <span
                    className="block font-bold"
                    style={{ color: "var(--clr-motion-fitness-ink)" }}
                  >
                    {activeGoalData.metricValue}
                  </span>
                </div>
              </div>
            </div>

            {productImages.length > 1 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {productImages.slice(0, 5).map((imgUrl, idx) => {
                  const isActive = idx === activeImageIdx;
                  return (
                    <button
                      key={`${imgUrl}-${idx}`}
                      type="button"
                      onClick={() => setActiveImageIdx(idx)}
                      className="h-14 w-14 overflow-hidden rounded-md border p-1 transition-transform active:scale-95"
                      style={{
                        background: "var(--clr-motion-fitness-surface-alt)",
                        borderColor: isActive
                          ? "var(--clr-motion-fitness-accent)"
                          : "var(--clr-motion-fitness-border)",
                      }}
                    >
                      <img
                        src={imgUrl}
                        alt=""
                        className="h-full w-full object-contain"
                        loading="lazy"
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Control Panel */}
          <div className="flex flex-col justify-between gap-5 lg:col-span-6">
            <div className="space-y-5">
              {/* Product Title & DZD Price */}
              <div className="space-y-2">
                <h3
                  className="text-xl font-extrabold leading-snug sm:text-2xl"
                  style={{ color: "var(--clr-motion-fitness-ink)" }}
                >
                  {currentProduct.name}
                </h3>

                <div className="flex flex-wrap items-baseline gap-3">
                  <span
                    dir="ltr"
                    className="text-2xl font-black tracking-tight tabular-nums sm:text-3xl"
                    style={{ color: "var(--clr-motion-fitness-accent)" }}
                  >
                    {formatAmount(computedPrice)} {currency}
                  </span>
                  {computedCompare && computedCompare > computedPrice && (
                    <span
                      dir="ltr"
                      className="text-sm font-semibold line-through tabular-nums"
                      style={{ color: "var(--clr-motion-fitness-muted)" }}
                    >
                      {formatAmount(computedCompare)} {currency}
                    </span>
                  )}
                  {savingsAmount > 0 && (
                    <span
                      className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-bold"
                      style={{
                        background: "var(--clr-motion-fitness-accent-soft)",
                        color: "var(--clr-motion-fitness-accent)",
                      }}
                    >
                      <Sparkles className="h-3 w-3" aria-hidden="true" />
                      {c.fitnessSavingsLabel}{" "}
                      <span dir="ltr" className="tabular-nums">
                        {formatAmount(savingsAmount)} {currency}
                      </span>
                    </span>
                  )}
                </div>
              </div>

              {/* Training Goal Selector with layoutId Pill */}
              <div className="space-y-2">
                <span
                  className="block text-xs font-bold uppercase tracking-wider"
                  style={{ color: "var(--clr-motion-fitness-muted)" }}
                >
                  {c.fitnessGoalLabel}
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {goals.map((goal) => {
                    const isSelected = goal.id === activeGoal;
                    const Icon = goal.icon;
                    return (
                      <button
                        key={goal.id}
                        type="button"
                        data-active={isSelected}
                        onClick={() => setActiveGoal(goal.id)}
                        className="fitness-goal-btn relative flex flex-col items-center justify-center gap-1 rounded-lg border px-2 py-2.5 text-center text-xs font-bold transition-transform active:scale-95"
                      >
                        {isSelected && (
                          <motion.span
                            layoutId="fitness-goal-pill"
                            transition={reduceMotion ? { duration: 0 } : ATHLETIC_SPRING}
                            className="absolute inset-0 rounded-lg"
                            style={{ background: "var(--clr-motion-fitness-accent)" }}
                          />
                        )}
                        <Icon className="relative z-10 h-4 w-4" aria-hidden="true" />
                        <span className="relative z-10 leading-tight">{goal.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Serving / Weight Pack Selector */}
              <div className="space-y-2">
                <span
                  className="block text-xs font-bold uppercase tracking-wider"
                  style={{ color: "var(--clr-motion-fitness-muted)" }}
                >
                  {c.fitnessVariantLabel}
                </span>
                <div className="flex flex-wrap gap-2">
                  {packOptions.map((pack) => {
                    const isSelected = pack.label === activePack.label;
                    return (
                      <button
                        key={pack.label}
                        type="button"
                        dir="ltr"
                        data-active={isSelected}
                        onClick={() => setSelectedPack(pack.label)}
                        className="fitness-pack-btn rounded-md border px-3.5 py-2 text-xs font-extrabold tracking-wide transition-transform active:scale-95"
                      >
                        {pack.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Flavor Selector */}
              <div className="space-y-2">
                <span
                  className="block text-xs font-bold uppercase tracking-wider"
                  style={{ color: "var(--clr-motion-fitness-muted)" }}
                >
                  {c.fitnessFlavorLabel}
                </span>
                <div className="flex flex-wrap gap-2">
                  {flavorOptions.map((flavor) => {
                    const isSelected = flavor === selectedFlavor;
                    return (
                      <button
                        key={flavor}
                        type="button"
                        data-active={isSelected}
                        onClick={() => setSelectedFlavor(flavor)}
                        className="fitness-flavor-btn rounded-md border px-3 py-1.5 text-xs font-semibold transition-transform active:scale-95"
                      >
                        {flavor}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Direct COD CTA + Trust Strip */}
            <div className="space-y-3 pt-2">
              {currentProduct.href && !hasOrderFormOnPage ? (
                <a
                  href={currentProduct.href}
                  className="flex w-full items-center justify-center gap-2 rounded-lg px-5 py-3.5 text-sm font-black tracking-wide transition-transform hover:scale-[1.01] active:scale-[0.98]"
                  style={{
                    background: "var(--clr-motion-fitness-accent)",
                    color: "var(--clr-motion-fitness-accent-fg)",
                  }}
                >
                  <Zap className="h-4 w-4" aria-hidden="true" />
                  {c.fitnessOrderCta}
                </a>
              ) : (
                <motion.button
                  type="button"
                  whileHover={reduceMotion ? undefined : { scale: 1.01 }}
                  whileTap={reduceMotion ? undefined : { scale: 0.98 }}
                  transition={ATHLETIC_SPRING}
                  onClick={() => syncOrderForm(true)}
                  className="flex w-full items-center justify-center gap-2 rounded-lg px-5 py-3.5 text-sm font-black tracking-wide"
                  style={{
                    background: "var(--clr-motion-fitness-accent)",
                    color: "var(--clr-motion-fitness-accent-fg)",
                  }}
                >
                  <Zap className="h-4 w-4" aria-hidden="true" />
                  {c.fitnessOrderCta}
                </motion.button>
              )}

              <div
                className="flex items-center gap-2 rounded-md border px-3 py-2 text-xs font-semibold"
                style={{
                  background: "var(--clr-motion-fitness-surface-alt)",
                  borderColor: "var(--clr-motion-fitness-border)",
                  color: "var(--clr-motion-fitness-muted)",
                }}
              >
                <ShieldCheck
                  className="h-4 w-4 shrink-0"
                  style={{ color: "var(--clr-motion-fitness-accent)" }}
                  aria-hidden="true"
                />
                <span>{c.fitnessTrustStrip}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.section>
  );
};

export default FitnessMotion;
