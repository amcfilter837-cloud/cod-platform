import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { VIEWPORT_CONFIG } from "./MotionPrimitives";
import React, { useMemo, useState } from "react";
import type { StoreFrontContent } from "@/theme/content/types";
import { formatAmount } from "@/theme/utils/money";

export interface ApparelRailColor {
  label: string;
  hex: string;
  image?: string;
}

export interface ApparelRailProduct {
  id: string;
  name: string;
  price: number;
  comparePrice?: number;
  images: string[];
  href?: string;
  colors?: ApparelRailColor[];
}

interface ApparelRailMotionProps {
  children?: React.ReactNode;
  products?: ApparelRailProduct[];
  content?: StoreFrontContent;
  isRTL?: boolean;
  currency?: string;
  title?: string;
}

export const ApparelRailMotion = ({
  children,
  products = [],
  content,
  isRTL = false,
  currency = "DZD",
  title,
}: ApparelRailMotionProps) => {
  const reduceMotion = Boolean(useReducedMotion());
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const [viewMode, setViewMode] = useState<"front" | "detail">("front");

  if (!products.length) {
    return (
      <motion.div
        initial={reduceMotion ? false : { opacity: 0, x: isRTL ? 32 : -32 }}
        animate={{ opacity: 1, x: 0 }}
        transition={reduceMotion ? { duration: 0 } : { duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      >
        {children}
      </motion.div>
    );
  }

  const activeProduct = products[activeIndex] ?? products[0]!;
  const colors = useMemo<ApparelRailColor[]>(() => {
    if (activeProduct.colors && activeProduct.colors.length > 0) {
      return activeProduct.colors;
    }
    return [];
  }, [activeProduct]);

  const activeColor = colors[selectedColorIdx] ?? null;
  const frontImage = activeColor?.image || activeProduct.images[0] || "";
  const detailImage = activeProduct.images[1] || frontImage;
  const shownImage = viewMode === "detail" ? detailImage : frontImage;
  const hasCompare = Boolean(activeProduct.comparePrice && activeProduct.comparePrice > activeProduct.price);
  const discountPct = hasCompare && activeProduct.comparePrice
    ? Math.round(((activeProduct.comparePrice - activeProduct.price) / activeProduct.comparePrice) * 100)
    : 0;

  const eyebrow = content?.railEyebrow ?? "";
  const headline = title || content?.railHeadline || "";
  const frontLabel = content?.railSwipeFrontHint ?? "";
  const backLabel = content?.railSwipeBackHint ?? "";
  const orderCta = content?.railQuickViewOrderCta ?? content?.orderCta ?? "";

  const handleSelectProduct = (idx: number) => {
    setActiveIndex(idx);
    setSelectedColorIdx(0);
    setViewMode("front");
  };

  return (
    <motion.section
      dir={isRTL ? "rtl" : "ltr"}
      initial={reduceMotion ? false : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT_CONFIG}
      transition={reduceMotion ? { duration: 0 } : { duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="my-8 overflow-hidden p-5 sm:p-8"
      style={{
        background: "var(--clr-surface)",
        border: "1px solid var(--clr-border)",
        borderRadius: "var(--radius-panel)",
        boxShadow: "var(--shadow-sm)",
      }}
    >
      {(eyebrow || headline) && (
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            {eyebrow && (
              <p
                className="mb-1 text-xs font-semibold uppercase tracking-widest"
                style={{ color: "var(--clr-accent)" }}
              >
                {eyebrow}
              </p>
            )}
            {headline && (
              <h2
                className="text-2xl font-bold sm:text-3xl"
                style={{ color: "var(--clr-ink)", fontFamily: "var(--font-heading)" }}
              >
                {headline}
              </h2>
            )}
          </div>

          <div className="inline-flex items-center gap-1 p-1" style={{ background: "var(--clr-plate)", borderRadius: "var(--radius-round)", border: "1px solid var(--clr-border)" }}>
            <button
              type="button"
              onClick={() => setViewMode("front")}
              className="px-3 py-1.5 text-xs font-semibold transition-colors"
              style={{
                borderRadius: "var(--radius-round)",
                background: viewMode === "front" ? "var(--clr-ink)" : "transparent",
                color: viewMode === "front" ? "var(--clr-bg)" : "var(--clr-text)",
              }}
            >
              {frontLabel || "01"}
            </button>
            <button
              type="button"
              onClick={() => setViewMode("detail")}
              className="px-3 py-1.5 text-xs font-semibold transition-colors"
              style={{
                borderRadius: "var(--radius-round)",
                background: viewMode === "detail" ? "var(--clr-ink)" : "transparent",
                color: viewMode === "detail" ? "var(--clr-bg)" : "var(--clr-text)",
              }}
            >
              {backLabel || "02"}
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
        {/* Main 3:4 Portrait Stage */}
        <div className="lg:col-span-5">
          <div
            className="relative aspect-[3/4] w-full overflow-hidden"
            style={{
              background: "var(--clr-photo)",
              borderRadius: "var(--radius-media)",
              border: "1px solid var(--clr-border)",
            }}
          >
            <AnimatePresence mode="wait">
              {shownImage ? (
                <motion.img
                  key={`${activeProduct.id}-${selectedColorIdx}-${viewMode}`}
                  src={shownImage}
                  alt={activeProduct.name}
                  initial={reduceMotion ? false : { opacity: 0, scale: 1.03 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={reduceMotion ? undefined : { opacity: 0, scale: 0.98 }}
                  transition={reduceMotion ? { duration: 0 } : { duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                  className="h-full w-full object-cover"
                />
              ) : null}
            </AnimatePresence>

            {discountPct > 0 && (
              <span
                dir="ltr"
                className="badge badge-sale num absolute top-3 start-3"
              >
                -{discountPct}%
              </span>
            )}
          </div>
        </div>

        {/* Interactive Details + Rail Selector */}
        <div className="flex flex-col gap-5 lg:col-span-7">
          <div>
            <h3
              className="text-xl font-bold sm:text-2xl"
              style={{ color: "var(--clr-ink)", fontFamily: "var(--font-heading)" }}
            >
              {activeProduct.name}
            </h3>
            <div className="mt-2 flex items-baseline gap-3" dir="ltr" style={{ justifyContent: isRTL ? "flex-end" : "flex-start" }}>
              <span className="num text-xl font-bold" style={{ color: hasCompare ? "var(--clr-accent)" : "var(--clr-ink)" }}>
                {formatAmount(activeProduct.price)} {currency}
              </span>
              {hasCompare && activeProduct.comparePrice && (
                <span className="num text-sm line-through" style={{ color: "var(--clr-muted)" }}>
                  {formatAmount(activeProduct.comparePrice)} {currency}
                </span>
              )}
            </div>
          </div>

          {colors.length > 0 && (
            <div className="flex flex-wrap items-center gap-2.5">
              {colors.map((c, idx) => {
                const isSelected = idx === selectedColorIdx;
                return (
                  <button
                    key={`${c.label}-${idx}`}
                    type="button"
                    aria-label={c.label}
                    title={c.label}
                    onClick={() => {
                      setSelectedColorIdx(idx);
                      setViewMode("front");
                    }}
                    className="h-7 w-7 cursor-pointer transition-transform"
                    style={{
                      borderRadius: "var(--radius-round)",
                      backgroundColor: c.hex,
                      border: "1px solid var(--clr-border-strong)",
                      boxShadow: isSelected ? "0 0 0 2px var(--clr-surface), 0 0 0 4px var(--clr-ink)" : undefined,
                      transform: isSelected ? "scale(1.1)" : "scale(1)",
                    }}
                  />
                );
              })}
            </div>
          )}

          {activeProduct.href && orderCta && (
            <div>
              <a
                href={activeProduct.href}
                className="btn-primary inline-flex items-center justify-center px-6 py-3 text-sm font-bold"
              >
                {orderCta}
              </a>
            </div>
          )}

          {/* Horizontal 3:4 Rail Thumbnails */}
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-5">
            {products.slice(0, 5).map((item, idx) => {
              const isSelected = idx === activeIndex;
              return (
                <motion.button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectProduct(idx)}
                  whileHover={reduceMotion ? undefined : { y: -3 }}
                  transition={{ duration: 0.2 }}
                  className="group relative aspect-[3/4] w-full cursor-pointer overflow-hidden text-start"
                  style={{
                    borderRadius: "var(--radius-media)",
                    border: isSelected ? "2px solid var(--clr-ink)" : "1px solid var(--clr-border)",
                    background: "var(--clr-photo)",
                  }}
                >
                  {item.images[0] && (
                    <img
                      src={item.images[0]}
                      alt={item.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  )}
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>
    </motion.section>
  );
};
