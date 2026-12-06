import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Droplets, Moon, ShieldCheck, Sparkles, Sun } from "lucide-react";
import { formatAmount } from "@/theme/utils/money";
import type { StoreFrontContent } from "@/theme/content/types";
import { arSkincareMotion } from "@/theme/content/ar/skincare-motion";

export interface SkincareProduct {
  id: string;
  name: string;
  price: number;
  comparePrice?: number;
  image?: string | null;
  images?: string[];
  variantId?: string | null;
}

export interface SkincareRitualMotionProps {
  products?: SkincareProduct[];
  content?: StoreFrontContent;
  isRTL?: boolean;
  currency?: string;
  title?: string;
}

type SkinTypeId = "oily" | "dry" | "combo" | "sensitive";
type BundleQty = 1 | 3;

const CLINICAL_SPRING = {
  type: "spring",
  stiffness: 260,
  damping: 26,
} as const;

const BUNDLE_TIERS: ReadonlyArray<{ qty: BundleQty; discount: number }> = [
  { qty: 1, discount: 0 },
  { qty: 3, discount: 0.2 },
];

export const SkincareRitualMotion: React.FC<SkincareRitualMotionProps> = ({
  products = [],
  content,
  isRTL = true,
  currency = "DZD",
  title,
}) => {
  const reduceMotion = useReducedMotion();
  const c = content ?? arSkincareMotion;

  const validProducts = useMemo(
    () => products.filter((p) => Boolean(p && p.id && p.name)),
    [products],
  );

  const [activeIndex, setActiveIndex] = useState(0);
  const [skinType, setSkinType] = useState<SkinTypeId>("oily");
  const [bundleQty, setBundleQty] = useState<BundleQty>(3);
  const [sliderPos, setSliderPos] = useState(54);
  const [isDragging, setIsDragging] = useState(false);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const currentProduct = validProducts[activeIndex] ?? validProducts[0] ?? null;

  const skinTypes = useMemo(
    () => [
      {
        id: "oily" as const,
        label: c.skincareSkinOily,
        actives: [c.skincareActiveNiacinamide, c.skincareActiveSpf],
        am: c.skincareAmOily,
        pm: c.skincarePmOily,
      },
      {
        id: "dry" as const,
        label: c.skincareSkinDry,
        actives: [c.skincareActiveHyaluronic, c.skincareActiveCeramides],
        am: c.skincareAmDry,
        pm: c.skincarePmDry,
      },
      {
        id: "combo" as const,
        label: c.skincareSkinCombo,
        actives: [c.skincareActiveNiacinamide, c.skincareActiveHyaluronic],
        am: c.skincareAmCombo,
        pm: c.skincarePmCombo,
      },
      {
        id: "sensitive" as const,
        label: c.skincareSkinSensitive,
        actives: [c.skincareActiveCeramides, c.skincareActiveSpf],
        am: c.skincareAmSensitive,
        pm: c.skincarePmSensitive,
      },
    ],
    [
      c.skincareActiveCeramides,
      c.skincareActiveHyaluronic,
      c.skincareActiveNiacinamide,
      c.skincareActiveSpf,
      c.skincareAmCombo,
      c.skincareAmDry,
      c.skincareAmOily,
      c.skincareAmSensitive,
      c.skincarePmCombo,
      c.skincarePmDry,
      c.skincarePmOily,
      c.skincarePmSensitive,
      c.skincareSkinCombo,
      c.skincareSkinDry,
      c.skincareSkinOily,
      c.skincareSkinSensitive,
    ],
  );

  const activeSkinProfile = skinTypes.find((item) => item.id === skinType) ?? skinTypes[0];
  const activeBundle = BUNDLE_TIERS.find((b) => b.qty === bundleQty) ?? BUNDLE_TIERS[0];

  const unitPrice = currentProduct?.price ?? 0;
  const rawTotal = unitPrice * bundleQty;
  const finalTotal = Math.round(rawTotal * (1 - activeBundle.discount));
  const savingsAmount = Math.max(0, rawTotal - finalTotal);

  const primaryImage = useMemo(() => {
    if (!currentProduct) return "";
    return currentProduct.images?.[0] || currentProduct.image || "";
  }, [currentProduct]);

  const afterImage = useMemo(() => {
    if (!currentProduct) return "";
    return currentProduct.images?.[1] || currentProduct.images?.[0] || currentProduct.image || "";
  }, [currentProduct]);

  const bundleLabel = useCallback(
    (qty: BundleQty) => (qty === 1 ? c.skincareBundleSingle : c.skincareBundleRoutine),
    [c.skincareBundleRoutine, c.skincareBundleSingle],
  );

  const updateSliderFromClientX = useCallback((clientX: number) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSliderPos(Math.max(8, Math.min(92, Math.round(pct))));
  }, []);

  const syncOrderForm = useCallback(
    (scrollToForm: boolean) => {
      if (!currentProduct) return;
      const form =
        document.querySelector<HTMLFormElement>("#order-section form[data-checkout]") ??
        document.querySelector<HTMLFormElement>("form[data-checkout]");

      const composedLabel = `${activeSkinProfile.label} · ${bundleLabel(bundleQty)}`;

      if (form) {
        const productIdInput = form.querySelector<HTMLInputElement>('input[name="productId"]');
        const productNameInput = form.querySelector<HTMLInputElement>('input[name="productName"]');
        const priceInput = form.querySelector<HTMLInputElement>("#price-input");
        const variantIdInput = form.querySelector<HTMLInputElement>("#variant-id-input");
        const variantLabelInput = form.querySelector<HTMLInputElement>("#variant-label-input");

        if (productIdInput && currentProduct.id) productIdInput.value = currentProduct.id;
        if (productNameInput) productNameInput.value = currentProduct.name;
        if (priceInput && finalTotal > 0) priceInput.value = String(finalTotal);
        if (variantIdInput && currentProduct.variantId) variantIdInput.value = currentProduct.variantId;
        if (variantLabelInput) variantLabelInput.value = composedLabel;

        const preview = form.querySelector<HTMLElement>("[data-selected-color-preview]");
        const previewImg = form.querySelector<HTMLImageElement>("[data-selected-color-img]");
        const previewName = form.querySelector<HTMLElement>("[data-selected-color-name]");
        if (preview && previewName) {
          preview.hidden = false;
          previewName.textContent = composedLabel;
          if (previewImg && primaryImage) {
            previewImg.src = primaryImage;
            previewImg.alt = currentProduct.name;
            previewImg.hidden = false;
          }
        }

        const summaryQty = form.querySelector<HTMLElement>("#summary-qty-label");
        const summaryName = form.querySelector<HTMLElement>("#summary-product-name");
        const summaryPrice = form.querySelector<HTMLElement>("#summary-item-price");
        const summaryTotal = form.querySelector<HTMLElement>("#summary-total");
        if (summaryQty) summaryQty.textContent = String(bundleQty) + " ×";
        if (summaryName) summaryName.textContent = currentProduct.name;
        const formattedTotal = [formatAmount(finalTotal), currency].join(" ");
        if (summaryPrice && finalTotal > 0) summaryPrice.textContent = formattedTotal;
        if (summaryTotal && finalTotal > 0) summaryTotal.textContent = formattedTotal;

        form.dispatchEvent(
          new CustomEvent("wocart:skincare-select", {
            bubbles: true,
            detail: {
              productId: currentProduct.id,
              skinType: activeSkinProfile.id,
              skinLabel: activeSkinProfile.label,
              bundleQty,
              totalPrice: finalTotal,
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
          }, 260);
        }
      } else if (scrollToForm) {
        window.location.hash = "#order-section";
      }
    },
    [
      activeSkinProfile.id,
      activeSkinProfile.label,
      bundleLabel,
      bundleQty,
      currency,
      currentProduct,
      finalTotal,
      primaryImage,
      reduceMotion,
      savingsAmount,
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

  return (
    <section
      dir={isRTL ? "rtl" : "ltr"}
      aria-label={title || c.skincareTitle}
      className="w-full overflow-x-clip py-6 px-3 sm:px-6 lg:py-10"
      style={{
        background: "var(--clr-motion-skincare-bg)",
        color: "var(--clr-motion-skincare-ink)",
      }}
    >
      <div className="mx-auto max-w-6xl">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <span
              className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold tracking-wide"
              style={{
                background: "var(--clr-motion-skincare-surface)",
                borderColor: "var(--clr-motion-skincare-border)",
                color: "var(--clr-motion-skincare-accent)",
              }}
            >
              <Droplets className="h-3.5 w-3.5" aria-hidden="true" />
              {c.skincareStudioBadge}
            </span>
            <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
              {title || c.skincareTitle}
            </h2>
            <p className="mt-1 text-sm" style={{ color: "var(--clr-motion-skincare-muted)" }}>
              {c.skincareSubtitle}
            </p>
          </div>

          {validProducts.length > 1 && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => stepProduct(-1)}
                aria-label={c.skincarePrevAria}
                className="flex h-10 w-10 items-center justify-center rounded-full border transition active:scale-95"
                style={{
                  background: "var(--clr-motion-skincare-surface)",
                  borderColor: "var(--clr-motion-skincare-border)",
                  color: "var(--clr-motion-skincare-ink)",
                }}
              >
                {isRTL ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
              </button>
              <span className="text-xs font-semibold tabular-nums" style={{ color: "var(--clr-motion-skincare-muted)" }}>
                {activeIndex + 1} / {validProducts.length}
              </span>
              <button
                type="button"
                onClick={() => stepProduct(1)}
                aria-label={c.skincareNextAria}
                className="flex h-10 w-10 items-center justify-center rounded-full border transition active:scale-95"
                style={{
                  background: "var(--clr-motion-skincare-surface)",
                  borderColor: "var(--clr-motion-skincare-border)",
                  color: "var(--clr-motion-skincare-ink)",
                }}
              >
                {isRTL ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
              </button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* Left / Clinical Comparison & Floating Hydration Stage */}
          <div className="lg:col-span-6">
            <div
              className="relative overflow-hidden rounded-3xl border p-3 sm:p-4"
              style={{
                background: "var(--clr-motion-skincare-surface)",
                borderColor: "var(--clr-motion-skincare-border)",
              }}
            >
              <div
                ref={stageRef}
                dir="ltr"
                className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl select-none touch-none"
                style={{ background: "var(--clr-motion-skincare-soft)" }}
                onPointerDown={(e) => {
                  setIsDragging(true);
                  e.currentTarget.setPointerCapture(e.pointerId);
                  updateSliderFromClientX(e.clientX);
                }}
                onPointerMove={(e) => {
                  if (!isDragging) return;
                  updateSliderFromClientX(e.clientX);
                }}
                onPointerUp={() => setIsDragging(false)}
                onPointerCancel={() => setIsDragging(false)}
              >
                {/* After Layer (Radiant 14-day view) */}
                {afterImage && (
                  <motion.img
                    key={`after-${currentProduct.id}`}
                    src={afterImage}
                    alt={currentProduct.name}
                    draggable={false}
                    className="absolute inset-0 h-full w-full object-cover"
                    animate={
                      reduceMotion
                        ? undefined
                        : { y: [0, -6, 0] }
                    }
                    transition={{ duration: 4.6, repeat: Infinity, ease: "easeInOut" }}
                    style={{ filter: "brightness(1.04) saturate(1.08)" }}
                  />
                )}

                {/* Before Layer (Clipped horizontally) */}
                {primaryImage && (
                  <div
                    className="absolute inset-0 overflow-hidden"
                    style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
                  >
                    <motion.img
                      key={`before-${currentProduct.id}`}
                      src={primaryImage}
                      alt={currentProduct.name}
                      draggable={false}
                      className="h-full w-full object-cover"
                      animate={
                        reduceMotion
                          ? undefined
                          : { y: [0, -6, 0] }
                      }
                      transition={{ duration: 4.6, repeat: Infinity, ease: "easeInOut" }}
                      style={{ filter: "grayscale(28%) contrast(94%) brightness(0.95)" }}
                    />
                  </div>
                )}

                {/* Hydration Droplet Shimmer Orbs */}
                {!reduceMotion && (
                  <motion.div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-10 right-8 h-16 w-16 rounded-full blur-xl"
                    style={{ background: "var(--clr-motion-skincare-droplet)" }}
                    animate={{ scale: [1, 1.25, 1], opacity: [0.45, 0.85, 0.45] }}
                    transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
                  />
                )}

                {/* Before / After Corner Badges */}
                <div className="pointer-events-none absolute top-3 left-3 z-10">
                  <span
                    className="rounded-full border px-3 py-1 text-[11px] font-bold shadow-sm"
                    style={{
                      background: "var(--clr-motion-skincare-surface)",
                      borderColor: "var(--clr-motion-skincare-border)",
                      color: "var(--clr-motion-skincare-muted)",
                    }}
                  >
                    {c.skincareBeforeLabel}
                  </span>
                </div>
                <div className="pointer-events-none absolute top-3 right-3 z-10">
                  <span
                    className="rounded-full px-3 py-1 text-[11px] font-bold shadow-sm"
                    style={{
                      background: "var(--clr-motion-skincare-accent)",
                      color: "var(--clr-motion-skincare-surface)",
                    }}
                  >
                    {c.skincareAfterLabel}
                  </span>
                </div>

                {/* Draggable Divider Line & Handle */}
                <div
                  className="pointer-events-none absolute inset-y-0 z-20 w-0.5"
                  style={{
                    left: `${sliderPos}%`,
                    background: "var(--clr-motion-skincare-surface)",
                  }}
                >
                  <div
                    className="absolute top-1/2 left-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 shadow-md"
                    style={{
                      background: "var(--clr-motion-skincare-accent)",
                      borderColor: "var(--clr-motion-skincare-surface)",
                      color: "var(--clr-motion-skincare-surface)",
                    }}
                  >
                    <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </div>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between gap-2 px-1">
                <p className="text-xs font-medium" style={{ color: "var(--clr-motion-skincare-muted)" }}>
                  {c.skincareSliderHint}
                </p>
                <span className="text-xs font-bold tabular-nums" style={{ color: "var(--clr-motion-skincare-accent)" }}>
                  {sliderPos}%
                </span>
              </div>
            </div>
          </div>

          {/* Right / Clinical Routine Configurator */}
          <div className="space-y-4 lg:col-span-6">
            <div
              className="rounded-3xl border p-5 sm:p-6"
              style={{
                background: "var(--clr-motion-skincare-surface)",
                borderColor: "var(--clr-motion-skincare-border)",
              }}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="text-xl font-bold sm:text-2xl">{currentProduct.name}</h3>
                  <div className="mt-1.5 flex items-baseline gap-2.5">
                    <span className="text-2xl font-extrabold tabular-nums" style={{ color: "var(--clr-motion-skincare-accent)" }}>
                      {formatAmount(finalTotal)} {currency}
                    </span>
                    {savingsAmount > 0 && (
                      <span
                        className="rounded-full px-2.5 py-0.5 text-xs font-bold"
                        style={{
                          background: "var(--clr-motion-skincare-accent-soft)",
                          color: "var(--clr-motion-skincare-accent)",
                        }}
                      >
                        {c.skincareSavingsLabel} {formatAmount(savingsAmount)} {currency}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Skin-Type Selector Pills with Framer Motion layoutId */}
              <div className="mt-5">
                <span className="text-xs font-bold uppercase tracking-wider" style={{ color: "var(--clr-motion-skincare-muted)" }}>
                  {c.skincareSkinTypeLabel}
                </span>
                <div
                  className="mt-2 grid grid-cols-2 gap-2 rounded-2xl border p-1.5 sm:grid-cols-4"
                  style={{
                    background: "var(--clr-motion-skincare-soft)",
                    borderColor: "var(--clr-motion-skincare-border)",
                  }}
                >
                  {skinTypes.map((item) => {
                    const isSelected = item.id === skinType;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSkinType(item.id)}
                        className="relative rounded-xl px-2.5 py-2 text-xs font-bold transition"
                        style={{
                          color: isSelected ? "var(--clr-motion-skincare-surface)" : "var(--clr-motion-skincare-ink)",
                        }}
                      >
                        {isSelected && (
                          <motion.span
                            layoutId="skincare-skin-pill"
                            transition={reduceMotion ? { duration: 0 } : CLINICAL_SPRING}
                            className="absolute inset-0 rounded-xl"
                            style={{ background: "var(--clr-motion-skincare-accent)" }}
                          />
                        )}
                        <span className="relative z-10">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Active Ingredients + AM/PM Protocol */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeSkinProfile.id}
                  initial={reduceMotion ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduceMotion ? undefined : { opacity: 0, y: -4 }}
                  transition={{ duration: 0.22 }}
                  className="mt-4 space-y-3 rounded-2xl border p-4"
                  style={{
                    background: "var(--clr-motion-skincare-soft)",
                    borderColor: "var(--clr-motion-skincare-border)",
                  }}
                >
                  <div>
                    <div className="text-xs font-bold" style={{ color: "var(--clr-motion-skincare-muted)" }}>
                      {c.skincareActivesLabel}
                    </div>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {activeSkinProfile.actives.map((activeIng) => (
                        <span
                          key={activeIng}
                          className="inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-bold"
                          style={{
                            background: "var(--clr-motion-skincare-surface)",
                            borderColor: "var(--clr-motion-skincare-border)",
                            color: "var(--clr-motion-skincare-accent)",
                          }}
                        >
                          <Sparkles className="h-3 w-3" aria-hidden="true" />
                          {activeIng}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-2.5 pt-1 sm:grid-cols-2">
                    <div
                      className="rounded-xl border p-3"
                      style={{
                        background: "var(--clr-motion-skincare-surface)",
                        borderColor: "var(--clr-motion-skincare-border)",
                      }}
                    >
                      <div className="flex items-center gap-1.5 text-xs font-bold" style={{ color: "var(--clr-motion-skincare-accent)" }}>
                        <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{c.skincareAmStepLabel}</span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed" style={{ color: "var(--clr-motion-skincare-muted)" }}>
                        {activeSkinProfile.am}
                      </p>
                    </div>
                    <div
                      className="rounded-xl border p-3"
                      style={{
                        background: "var(--clr-motion-skincare-surface)",
                        borderColor: "var(--clr-motion-skincare-border)",
                      }}
                    >
                      <div className="flex items-center gap-1.5 text-xs font-bold" style={{ color: "var(--clr-motion-skincare-accent)" }}>
                        <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{c.skincarePmStepLabel}</span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed" style={{ color: "var(--clr-motion-skincare-muted)" }}>
                        {activeSkinProfile.pm}
                      </p>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* Routine Bundle Selector */}
              <div className="mt-5">
                <span className="text-xs font-bold uppercase tracking-wider" style={{ color: "var(--clr-motion-skincare-muted)" }}>
                  {c.skincareBundleLabel}
                </span>
                <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {BUNDLE_TIERS.map((tier) => {
                    const isSelected = bundleQty === tier.qty;
                    const tierTotal = Math.round(unitPrice * tier.qty * (1 - tier.discount));
                    return (
                      <button
                        key={tier.qty}
                        type="button"
                        onClick={() => setBundleQty(tier.qty)}
                        className="flex flex-col items-start rounded-2xl border p-3.5 text-start transition"
                        style={{
                          background: isSelected ? "var(--clr-motion-skincare-accent-soft)" : "var(--clr-motion-skincare-soft)",
                          borderColor: isSelected ? "var(--clr-motion-skincare-accent)" : "var(--clr-motion-skincare-border)",
                        }}
                      >
                        <span className="text-xs font-bold" style={{ color: "var(--clr-motion-skincare-ink)" }}>
                          {bundleLabel(tier.qty)}
                        </span>
                        <span className="mt-1 text-sm font-extrabold tabular-nums" style={{ color: "var(--clr-motion-skincare-accent)" }}>
                          {formatAmount(tierTotal)} {currency}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Clinical Trust Strip */}
              <div
                className="mt-5 flex items-start gap-2.5 rounded-2xl border p-3 text-xs font-semibold leading-relaxed"
                style={{
                  background: "var(--clr-motion-skincare-trust-bg)",
                  borderColor: "var(--clr-motion-skincare-trust-border)",
                  color: "var(--clr-motion-skincare-ink)",
                }}
              >
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" style={{ color: "var(--clr-motion-skincare-accent)" }} aria-hidden="true" />
                <span>{c.skincareTrustStrip}</span>
              </div>

              {/* Direct COD CTA */}
              <motion.button
                type="button"
                whileTap={reduceMotion ? undefined : { scale: 0.985 }}
                onClick={() => syncOrderForm(true)}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl px-6 py-4 text-sm font-extrabold shadow-sm transition"
                style={{
                  background: "var(--clr-motion-skincare-accent)",
                  color: "var(--clr-motion-skincare-surface)",
                }}
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>{c.skincareOrderCta}</span>
              </motion.button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default SkincareRitualMotion;
