import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, PackageCheck, ShieldCheck, Sparkles } from "lucide-react";
import { formatAmount } from "@/theme/utils/money";
import type { StoreFrontContent } from "@/theme/content/types";
import { arNailsMotion } from "@/theme/content/ar/nails-motion";

export interface PressOnNailsProduct {
  id: string;
  name: string;
  price: number;
  comparePrice?: number;
  image?: string | null;
  images?: string[];
  variantId?: string | null;
}

export interface PressOnNailsStudioMotionProps {
  products?: PressOnNailsProduct[];
  content?: StoreFrontContent;
  isRTL?: boolean;
  currency?: string;
  title?: string;
}

type SkinToneId = "light" | "medium" | "deep";
type NailShadeId = "french" | "rose" | "mocha" | "burgundy";
type NailShapeId = "almond" | "coffin" | "french" | "short";
type BundleQty = 1 | 3;

const NAIL_SPRING = {
  type: "spring",
  stiffness: 280,
  damping: 24,
} as const;

const BUNDLE_TIERS: ReadonlyArray<{ qty: BundleQty; discount: number }> = [
  { qty: 1, discount: 0 },
  { qty: 3, discount: 0.2 },
];

const FINGER_POSITIONS = [
  { key: "pinky", x: 34, y: 112, w: 20, h: 42, rot: -10 },
  { key: "ring", x: 64, y: 76, w: 22, h: 48, rot: -4 },
  { key: "middle", x: 98, y: 62, w: 24, h: 52, rot: 0 },
  { key: "index", x: 134, y: 78, w: 22, h: 48, rot: 5 },
  { key: "thumb", x: 168, y: 146, w: 23, h: 44, rot: 22 },
] as const;

function nailRadiusForShape(shape: NailShapeId): string {
  if (shape === "almond") return "50% 50% 35% 35% / 65% 65% 28% 28%";
  if (shape === "coffin") return "22% 22% 30% 30% / 14% 14% 25% 25%";
  if (shape === "french") return "46% 46% 32% 32% / 44% 44% 26% 26%";
  return "42% 42% 36% 36% / 38% 38% 30% 30%";
}

function nailHeightScaleForShape(shape: NailShapeId): number {
  if (shape === "short") return 0.78;
  if (shape === "coffin") return 1.08;
  return 1;
}

export const PressOnNailsStudioMotion: React.FC<PressOnNailsStudioMotionProps> = ({
  products = [],
  content,
  isRTL = true,
  currency = "DZD",
  title,
}) => {
  const reduceMotion = useReducedMotion();
  const c = content ?? arNailsMotion;

  const validProducts = useMemo(
    () => products.filter((p) => Boolean(p && p.id && p.name)),
    [products],
  );

  const [activeIndex, setActiveIndex] = useState(0);
  const [skinTone, setSkinTone] = useState<SkinToneId>("medium");
  const [nailShade, setNailShade] = useState<NailShadeId>("french");
  const [nailShape, setNailShape] = useState<NailShapeId>("almond");
  const [bundleQty, setBundleQty] = useState<BundleQty>(3);
  const [sweepKey, setSweepKey] = useState(0);

  const currentProduct = validProducts[activeIndex] ?? validProducts[0] ?? null;

  const skinTones = useMemo(
    () => [
      { id: "light" as const, label: c.nailsSkinLight, token: "var(--clr-motion-nails-skin-light)" },
      { id: "medium" as const, label: c.nailsSkinMedium, token: "var(--clr-motion-nails-skin-medium)" },
      { id: "deep" as const, label: c.nailsSkinDeep, token: "var(--clr-motion-nails-skin-deep)" },
    ],
    [c.nailsSkinDeep, c.nailsSkinLight, c.nailsSkinMedium],
  );

  const shades = useMemo(
    () => [
      { id: "french" as const, label: c.nailsShadeFrench, token: "var(--clr-motion-nails-shade-french)" },
      { id: "rose" as const, label: c.nailsShadeRose, token: "var(--clr-motion-nails-shade-rose)" },
      { id: "mocha" as const, label: c.nailsShadeMocha, token: "var(--clr-motion-nails-shade-mocha)" },
      { id: "burgundy" as const, label: c.nailsShadeBurgundy, token: "var(--clr-motion-nails-shade-burgundy)" },
    ],
    [c.nailsShadeBurgundy, c.nailsShadeFrench, c.nailsShadeMocha, c.nailsShadeRose],
  );

  const shapes = useMemo(
    () => [
      { id: "almond" as const, label: c.nailsShapeAlmond },
      { id: "coffin" as const, label: c.nailsShapeCoffin },
      { id: "french" as const, label: c.nailsShapeFrench },
      { id: "short" as const, label: c.nailsShapeShort },
    ],
    [c.nailsShapeAlmond, c.nailsShapeCoffin, c.nailsShapeFrench, c.nailsShapeShort],
  );

  const activeSkin = skinTones.find((s) => s.id === skinTone) ?? skinTones[1];
  const activeShade = shades.find((s) => s.id === nailShade) ?? shades[0];
  const activeShape = shapes.find((s) => s.id === nailShape) ?? shapes[0];
  const activeBundle = BUNDLE_TIERS.find((b) => b.qty === bundleQty) ?? BUNDLE_TIERS[0];

  const unitPrice = currentProduct?.price ?? 0;
  const rawTotal = unitPrice * bundleQty;
  const finalTotal = Math.round(rawTotal * (1 - activeBundle.discount));
  const savingsAmount = Math.max(0, rawTotal - finalTotal);

  const primaryImage = useMemo(() => {
    if (!currentProduct) return "";
    return currentProduct.images?.[0] || currentProduct.image || "";
  }, [currentProduct]);

  const bundleLabel = useCallback(
    (qty: BundleQty) => (qty === 1 ? c.nailsBundleSingle : c.nailsBundleTriple),
    [c.nailsBundleSingle, c.nailsBundleTriple],
  );

  const syncOrderForm = useCallback(
    (scrollToForm: boolean) => {
      if (!currentProduct) return;
      const form =
        document.querySelector<HTMLFormElement>("#order-section form[data-checkout]") ??
        document.querySelector<HTMLFormElement>("form[data-checkout]");

      const composedLabel = `${activeShade.label} · ${activeShape.label} · ${bundleLabel(bundleQty)}`;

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
          new CustomEvent("wocart:nails-select", {
            bubbles: true,
            detail: {
              productId: currentProduct.id,
              shade: activeShade.label,
              shape: activeShape.label,
              skinTone: activeSkin.label,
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
      activeShade.label,
      activeShape.label,
      activeSkin.label,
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

  const triggerSweep = () => setSweepKey((k) => k + 1);

  const stepProduct = (delta: number) => {
    if (validProducts.length <= 1) return;
    setActiveIndex((prev) => (prev + delta + validProducts.length) % validProducts.length);
    triggerSweep();
  };

  const borderRadius = nailRadiusForShape(nailShape);
  const heightScale = nailHeightScaleForShape(nailShape);

  return (
    <section
      dir={isRTL ? "rtl" : "ltr"}
      aria-label={title || c.nailsTitle}
      className="w-full overflow-x-clip py-6 px-3 sm:px-6 lg:py-10"
      style={{
        background: "var(--clr-motion-nails-bg)",
        color: "var(--clr-motion-nails-ink)",
      }}
    >
      <div className="mx-auto max-w-6xl">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <span
              className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold tracking-wide"
              style={{
                background: "var(--clr-motion-nails-surface)",
                borderColor: "var(--clr-motion-nails-border)",
                color: "var(--clr-motion-nails-accent)",
              }}
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              {c.nailsStudioBadge}
            </span>
            <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
              {title || c.nailsTitle}
            </h2>
            <p className="mt-1 text-sm" style={{ color: "var(--clr-motion-nails-muted)" }}>
              {c.nailsSubtitle}
            </p>
          </div>

          {validProducts.length > 1 && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => stepProduct(-1)}
                aria-label={c.nailsPrevAria}
                className="flex h-10 w-10 items-center justify-center rounded-full border transition active:scale-95"
                style={{
                  background: "var(--clr-motion-nails-surface)",
                  borderColor: "var(--clr-motion-nails-border)",
                  color: "var(--clr-motion-nails-ink)",
                }}
              >
                {isRTL ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
              </button>
              <span className="text-xs font-semibold tabular-nums" style={{ color: "var(--clr-motion-nails-muted)" }}>
                {activeIndex + 1} / {validProducts.length}
              </span>
              <button
                type="button"
                onClick={() => stepProduct(1)}
                aria-label={c.nailsNextAria}
                className="flex h-10 w-10 items-center justify-center rounded-full border transition active:scale-95"
                style={{
                  background: "var(--clr-motion-nails-surface)",
                  borderColor: "var(--clr-motion-nails-border)",
                  color: "var(--clr-motion-nails-ink)",
                }}
              >
                {isRTL ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
              </button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* Left / Virtual Hand & Skin-Tone Nail Try-On Stage */}
          <div className="lg:col-span-6">
            <div
              className="relative overflow-hidden rounded-3xl border p-4 sm:p-6"
              style={{
                background: "var(--clr-motion-nails-surface)",
                borderColor: "var(--clr-motion-nails-border)",
              }}
            >
              <div
                className="relative flex aspect-[4/4.3] w-full items-center justify-center overflow-hidden rounded-2xl border"
                style={{
                  background: "var(--clr-motion-nails-soft)",
                  borderColor: "var(--clr-motion-nails-border)",
                }}
              >
                {/* Stylized Manicured Hand + Animated Press-On Nail Tips */}
                <div className="relative h-72 w-56 sm:h-80 sm:w-64" dir="ltr">
                  <svg
                    viewBox="0 0 220 280"
                    className="h-full w-full drop-shadow-sm"
                    aria-hidden="true"
                  >
                    {/* Palm & wrist */}
                    <path
                      d="M52,275 L56,196 C40,174 30,152 34,126 C37,108 51,108 55,126 L58,150 L64,86 C65,68 83,68 85,86 L88,144 L98,70 C100,52 120,52 122,70 L124,144 L135,84 C138,66 156,68 156,86 L154,158 L168,140 C178,128 192,138 184,154 L160,208 L156,275 Z"
                      fill={activeSkin.token}
                    />
                  </svg>

                  {/* 5 Interactive Animated Nail Tips */}
                  {FINGER_POSITIONS.map((finger, idx) => (
                    <motion.div
                      key={`${finger.key}-${nailShape}-${nailShade}`}
                      initial={reduceMotion ? false : { scale: 0.72, opacity: 0.4 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{
                        ...(reduceMotion ? { duration: 0 } : NAIL_SPRING),
                        delay: reduceMotion ? 0 : idx * 0.035,
                      }}
                      className="absolute overflow-hidden border shadow-sm"
                      style={{
                        left: `${(finger.x / 220) * 100}%`,
                        top: `${(finger.y / 280) * 100}%`,
                        width: `${(finger.w / 220) * 100}%`,
                        height: `${((finger.h * heightScale) / 280) * 100}%`,
                        transform: `rotate(${finger.rot}deg)`,
                        transformOrigin: "bottom center",
                        borderRadius,
                        "--nail-tip-bg": activeShade.token,
                        background: "var(--nail-tip-bg)",
                        borderColor: "var(--clr-motion-nails-gold)",
                      } as React.CSSProperties}
                    >
                      {/* French tip accent */}
                      {(nailShade === "french" || nailShape === "french") && (
                        <span
                          className="absolute inset-x-0 top-0 h-2.5 opacity-95"
                          style={{ background: "var(--clr-motion-nails-surface)" }}
                        />
                      )}

                      {/* Silky specular light sweep */}
                      {!reduceMotion && (
                        <AnimatePresence mode="wait">
                          <motion.span
                            key={`sweep-${sweepKey}-${finger.key}`}
                            aria-hidden="true"
                            initial={{ x: "-120%", opacity: 0.85 }}
                            animate={{ x: "140%", opacity: 0 }}
                            transition={{ duration: 0.65, ease: "easeOut", delay: Math.min(idx * 0.03, 0.12) }}
                            className="pointer-events-none absolute inset-y-0 w-1/2 skew-x-12"
                            style={{ background: "var(--clr-motion-nails-surface)" }}
                          />
                        </AnimatePresence>
                      )}
                    </motion.div>
                  ))}
                </div>

                {/* Product Photo Thumbnail Inset */}
                {primaryImage && (
                  <div
                    className="absolute bottom-3 left-3 h-16 w-16 overflow-hidden rounded-2xl border shadow-md sm:h-20 sm:w-20"
                    style={{
                      background: "var(--clr-motion-nails-surface)",
                      borderColor: "var(--clr-motion-nails-gold)",
                    }}
                  >
                    <img
                      src={primaryImage}
                      alt={currentProduct.name}
                      className="h-full w-full object-cover"
                      loading="eager"
                      fetchPriority="high"
                      decoding="async"
                    />
                  </div>
                )}

                {/* Kit Contents Badge */}
                <div className="absolute right-3 bottom-3 left-24 flex justify-end">
                  <span
                    className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-bold shadow-sm"
                    style={{
                      background: "var(--clr-motion-nails-surface)",
                      borderColor: "var(--clr-motion-nails-border)",
                      color: "var(--clr-motion-nails-ink)",
                    }}
                  >
                    <PackageCheck className="h-3.5 w-3.5 shrink-0" style={{ color: "var(--clr-motion-nails-accent)" }} aria-hidden="true" />
                    <span>{c.nailsKitBadge}</span>
                  </span>
                </div>
              </div>

              {/* Skin-Tone Swatches Bar */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs font-bold" style={{ color: "var(--clr-motion-nails-muted)" }}>
                  {c.nailsSkinToneLabel}: <strong style={{ color: "var(--clr-motion-nails-ink)" }}>{activeSkin.label}</strong>
                </span>
                <div className="flex items-center gap-2.5">
                  {skinTones.map((tone) => {
                    const isSelected = tone.id === skinTone;
                    return (
                      <button
                        key={tone.id}
                        type="button"
                        onClick={() => setSkinTone(tone.id)}
                        aria-label={tone.label}
                        className="flex h-8 w-8 items-center justify-center rounded-full border-2 transition"
                        style={{
                          "--nail-tone-bg": tone.token,
                          background: "var(--nail-tone-bg)",
                          borderColor: isSelected ? "var(--clr-motion-nails-accent)" : "var(--clr-motion-nails-border)",
                          transform: isSelected ? "scale(1.12)" : "scale(1)",
                        } as React.CSSProperties}
                      />
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Right / Nail Set, Shape & Bundle Configurator */}
          <div className="space-y-4 lg:col-span-6">
            <div
              className="rounded-3xl border p-5 sm:p-6"
              style={{
                background: "var(--clr-motion-nails-surface)",
                borderColor: "var(--clr-motion-nails-border)",
              }}
            >
              <h3 className="text-xl font-bold sm:text-2xl">{currentProduct.name}</h3>
              <div className="mt-1.5 flex items-baseline gap-2.5">
                <span className="text-2xl font-extrabold tabular-nums" style={{ color: "var(--clr-motion-nails-accent)" }}>
                  {formatAmount(finalTotal)} {currency}
                </span>
                {savingsAmount > 0 && (
                  <span
                    className="rounded-full px-2.5 py-0.5 text-xs font-bold"
                    style={{
                      background: "var(--clr-motion-nails-accent-soft)",
                      color: "var(--clr-motion-nails-accent)",
                    }}
                  >
                    {c.nailsSavingsLabel} {formatAmount(savingsAmount)} {currency}
                  </span>
                )}
              </div>

              {/* Nail Shade Selector */}
              <div className="mt-5">
                <span className="text-xs font-bold uppercase tracking-wider" style={{ color: "var(--clr-motion-nails-muted)" }}>
                  {c.nailsShadeLabel}: <strong style={{ color: "var(--clr-motion-nails-ink)" }}>{activeShade.label}</strong>
                </span>
                <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {shades.map((shade) => {
                    const isSelected = shade.id === nailShade;
                    return (
                      <button
                        key={shade.id}
                        type="button"
                        onClick={() => {
                          setNailShade(shade.id);
                          triggerSweep();
                        }}
                        className="flex items-center gap-2 rounded-2xl border px-3 py-2 text-xs font-bold transition"
                        style={{
                          background: isSelected ? "var(--clr-motion-nails-accent-soft)" : "var(--clr-motion-nails-soft)",
                          borderColor: isSelected ? "var(--clr-motion-nails-accent)" : "var(--clr-motion-nails-border)",
                          color: "var(--clr-motion-nails-ink)",
                        }}
                      >
                        <span
                          className="h-4 w-4 shrink-0 rounded-full border"
                          style={{
                            "--nail-swatch-bg": shade.token,
                            background: "var(--nail-swatch-bg)",
                            borderColor: "var(--clr-motion-nails-gold)",
                          } as React.CSSProperties}
                        />
                        <span className="truncate">{shade.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Nail Shape & Length Switcher */}
              <div className="mt-5">
                <span className="text-xs font-bold uppercase tracking-wider" style={{ color: "var(--clr-motion-nails-muted)" }}>
                  {c.nailsShapeLabel}
                </span>
                <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {shapes.map((shape) => {
                    const isSelected = shape.id === nailShape;
                    return (
                      <button
                        key={shape.id}
                        type="button"
                        onClick={() => {
                          setNailShape(shape.id);
                          triggerSweep();
                        }}
                        className="relative rounded-2xl border px-3 py-2.5 text-xs font-bold transition"
                        style={{
                          background: isSelected ? "var(--clr-motion-nails-accent)" : "var(--clr-motion-nails-soft)",
                          borderColor: isSelected ? "var(--clr-motion-nails-accent)" : "var(--clr-motion-nails-border)",
                          color: isSelected ? "var(--clr-motion-nails-surface)" : "var(--clr-motion-nails-ink)",
                        }}
                      >
                        {shape.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Bundle Tier Selector */}
              <div className="mt-5">
                <span className="text-xs font-bold uppercase tracking-wider" style={{ color: "var(--clr-motion-nails-muted)" }}>
                  {c.nailsBundleLabel}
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
                          background: isSelected ? "var(--clr-motion-nails-accent-soft)" : "var(--clr-motion-nails-soft)",
                          borderColor: isSelected ? "var(--clr-motion-nails-accent)" : "var(--clr-motion-nails-border)",
                        }}
                      >
                        <span className="text-xs font-bold" style={{ color: "var(--clr-motion-nails-ink)" }}>
                          {bundleLabel(tier.qty)}
                        </span>
                        <span className="mt-1 text-sm font-extrabold tabular-nums" style={{ color: "var(--clr-motion-nails-accent)" }}>
                          {formatAmount(tierTotal)} {currency}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Trust Strip */}
              <div
                className="mt-5 flex items-start gap-2.5 rounded-2xl border p-3 text-xs font-semibold leading-relaxed"
                style={{
                  background: "var(--clr-motion-nails-trust-bg)",
                  borderColor: "var(--clr-motion-nails-trust-border)",
                  color: "var(--clr-motion-nails-ink)",
                }}
              >
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" style={{ color: "var(--clr-motion-nails-accent)" }} aria-hidden="true" />
                <span>{c.nailsTrustStrip}</span>
              </div>

              {/* Direct COD CTA */}
              <motion.button
                type="button"
                whileTap={reduceMotion ? undefined : { scale: 0.985 }}
                onClick={() => syncOrderForm(true)}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl px-6 py-4 text-sm font-extrabold shadow-sm transition"
                style={{
                  background: "var(--clr-motion-nails-accent)",
                  color: "var(--clr-motion-nails-surface)",
                }}
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>{c.nailsOrderCta}</span>
              </motion.button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PressOnNailsStudioMotion;
