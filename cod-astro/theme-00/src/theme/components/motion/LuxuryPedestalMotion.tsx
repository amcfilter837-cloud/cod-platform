import { AnimatePresence, motion, useReducedMotion, type PanInfo } from "framer-motion";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, ShoppingBag, Sparkles, Star } from "lucide-react";
import { formatAmount } from "@/theme/utils/money";
import type { StoreFrontContent } from "@/theme/content/types";

export interface VelvetBoxProduct {
  id: string;
  name: string;
  price: number;
  comparePrice?: number;
  image?: string | null;
  images?: string[];
  variantId?: string | null;
  variantLabel?: string;
}

export interface LuxuryPedestalMotionProps {
  products?: VelvetBoxProduct[];
  content?: StoreFrontContent;
  isRTL?: boolean;
  currency?: string;
  title?: string;
  children?: React.ReactNode;
}

type StageMode = "cushion" | "base-rising" | "lid-closing" | "packaged" | "lid-opening";

interface DisplaySlide {
  key: string;
  product: VelvetBoxProduct;
  image: string;
}

const SLIDE_SPRING = {
  type: "spring",
  stiffness: 320,
  damping: 28,
  mass: 0.85,
} as const;

export const LuxuryPedestalMotion: React.FC<LuxuryPedestalMotionProps> = ({
  products = [],
  content,
  isRTL = false,
  currency = "DZD",
  title,
  children,
}) => {
  const reduceMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [stage, setStage] = useState<StageMode>("cushion");
  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  };

  useEffect(() => () => clearTimers(), []);

  const slides = useMemo<DisplaySlide[]>(() => {
    const valid = products.filter((p) => Boolean(p.image || (p.images && p.images[0])));
    if (valid.length === 0) return [];
    if (valid.length === 1) {
      const single = valid[0];
      const gallery = [single.image, ...(single.images ?? [])].filter(
        (src, idx, arr): src is string => Boolean(src) && arr.indexOf(src) === idx,
      );
      return gallery.slice(0, 4).map((img, idx) => ({
        key: `${single.id}-${idx}`,
        product: single,
        image: img,
      }));
    }
    return valid.slice(0, 4).map((item, idx) => ({
      key: `${item.id}-${idx}`,
      product: item,
      image: item.image || item.images?.[0] || "",
    }));
  }, [products]);

  if (slides.length === 0 && children) {
    return (
      <motion.div initial={{ scale: 0.96, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
        {children}
      </motion.div>
    );
  }

  if (slides.length === 0) {
    return null;
  }

  const safeIndex = activeIndex % slides.length;
  const activeSlide = slides[safeIndex];
  const activeProduct = activeSlide.product;

  const selectIndex = (nextIdx: number) => {
    if (stage !== "cushion" || slides.length <= 1) return;
    const normalized = (nextIdx + slides.length) % slides.length;
    if (normalized === safeIndex) return;
    setDirection(nextIdx > safeIndex ? 1 : -1);
    setActiveIndex(normalized);
  };

  const step = (delta: 1 | -1) => {
    if (stage !== "cushion" || slides.length <= 1) return;
    setDirection(delta);
    setActiveIndex((prev) => (prev + delta + slides.length) % slides.length);
  };

  const handlePanEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (stage !== "cushion" || slides.length <= 1) return;
    if (Math.abs(info.offset.x) > 36) {
      const rawDir: 1 | -1 = info.offset.x < 0 ? 1 : -1;
      step(isRTL ? ((rawDir * -1) as 1 | -1) : rawDir);
    }
  };

  const startPackagingSequence = () => {
    if (stage !== "cushion") return;
    clearTimers();
    if (reduceMotion) {
      setStage("packaged");
      return;
    }
    setStage("base-rising");
    const t1 = window.setTimeout(() => {
      setStage("lid-closing");
    }, 380);
    const t2 = window.setTimeout(() => {
      setStage("packaged");
    }, 800);
    timersRef.current.push(t1, t2);
  };

  const resetToCushion = () => {
    clearTimers();
    if (reduceMotion) {
      setStage("cushion");
      return;
    }
    setStage("lid-opening");
    const t = window.setTimeout(() => {
      setStage("cushion");
    }, 380);
    timersRef.current.push(t);
  };

  const handleCompleteOrder = () => {
    const form = document.querySelector("form[data-checkout]") as HTMLFormElement | null;
    if (form) {
      const productIdInput = form.querySelector('input[name="productId"]') as HTMLInputElement | null;
      const productNameInput = form.querySelector('input[name="productName"]') as HTMLInputElement | null;
      const priceInput = form.querySelector("#price-input") as HTMLInputElement | null;
      const variantIdInput = form.querySelector("#variant-id-input") as HTMLInputElement | null;
      const variantLabelInput = form.querySelector("#variant-label-input") as HTMLInputElement | null;
      const giftCheckbox = form.querySelector('input[name="isGiftOrder"]') as HTMLInputElement | null;

      if (productIdInput) productIdInput.value = activeProduct.id;
      if (productNameInput) productNameInput.value = activeProduct.name;
      if (priceInput && activeProduct.price > 0) priceInput.value = String(activeProduct.price);
      if (variantIdInput && activeProduct.variantId) variantIdInput.value = activeProduct.variantId;
      if (variantLabelInput) {
        variantLabelInput.value = activeProduct.variantLabel || activeProduct.name;
      }
      if (giftCheckbox) giftCheckbox.checked = true;

      const preview = form.querySelector("[data-selected-color-preview]") as HTMLElement | null;
      const previewImg = form.querySelector("[data-selected-color-img]") as HTMLImageElement | null;
      const previewName = form.querySelector("[data-selected-color-name]") as HTMLElement | null;
      if (preview && previewName) {
        preview.hidden = false;
        previewName.textContent = activeProduct.name;
        if (previewImg && activeSlide.image) {
          previewImg.src = activeSlide.image;
          previewImg.alt = activeProduct.name;
          previewImg.hidden = false;
        }
      }

      const summaryName = form.querySelector("#summary-product-name") as HTMLElement | null;
      const summaryPrice = form.querySelector("#summary-item-price") as HTMLElement | null;
      if (summaryName) summaryName.textContent = activeProduct.name;
      if (summaryPrice && activeProduct.price > 0) {
        summaryPrice.textContent = formatAmount(activeProduct.price, currency);
      }

      form.dispatchEvent(
        new CustomEvent("wocart:watchbox-select", {
          bubbles: true,
          detail: {
            productId: activeProduct.id,
            productName: activeProduct.name,
            price: activeProduct.price,
            image: activeSlide.image,
          },
        }),
      );

      const orderTarget = document.getElementById("order-section") ?? form;
      orderTarget.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
      window.setTimeout(() => {
        const nameInput = document.getElementById("f-name") as HTMLInputElement | null;
        nameInput?.focus({ preventScroll: true });
      }, 360);
    } else {
      window.location.hash = "#order-section";
    }
  };

  const isCushionStage = stage === "cushion";
  const showBoxBase = stage === "base-rising" || stage === "lid-closing" || stage === "packaged";
  const showBoxLid = stage === "lid-closing" || stage === "packaged";
  const showPackagedActions = stage === "packaged";

  const slideOffset = (isRTL ? -1 : 1) * direction * 76;

  return (
    <section
      className="velvet-studio w-full py-10 px-4 sm:px-6 lg:px-8"
      dir={isRTL ? "rtl" : "ltr"}
      aria-labelledby="velvet-studio-heading"
    >
      <div className="mx-auto flex w-full max-w-4xl flex-col items-center">
        <motion.header
          className="mb-7 text-center"
          animate={{
            opacity: isCushionStage ? 1 : 0,
            y: isCushionStage ? 0 : -10,
          }}
          transition={{ duration: reduceMotion ? 0.01 : 0.26 }}
        >
          <p className="velvet-eyebrow mb-2 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-bold tracking-widest uppercase">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{title || content?.velvetBoxHeader || ""}</span>
          </p>
          <h1 id="velvet-studio-heading" className="velvet-title text-2xl font-extrabold tracking-tight sm:text-4xl">
            {content?.velvetBoxHeader || title || ""}
          </h1>
          <p className="velvet-subtitle mx-auto mt-2 max-w-md text-sm sm:text-base">
            {content?.velvetBoxSubtitle || ""}
          </p>
        </motion.header>

        <div className="relative flex w-full max-w-md flex-col items-center justify-center py-4 sm:max-w-lg">
          <div className="relative flex h-80 w-full items-center justify-center sm:h-96">
            <AnimatePresence>
              {showBoxBase && (
                <motion.div
                  key="gift-box-base"
                  className="velvet-box-base pointer-events-none absolute inset-x-4 bottom-2 top-10 rounded-3xl sm:inset-x-8"
                  initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 64, scale: 0.94 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 48, scale: 0.95 }}
                  transition={{ duration: reduceMotion ? 0.01 : 0.38, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div className="velvet-box-trim pointer-events-none absolute inset-2.5 rounded-2xl border" />
                </motion.div>
              )}
            </AnimatePresence>

            <motion.div
              className="velvet-cushion relative z-10 flex h-64 w-64 touch-pan-y items-center justify-center overflow-hidden rounded-2xl sm:h-72 sm:w-72"
              onPanEnd={handlePanEnd}
              animate={{
                scale: showBoxBase ? 0.9 : 1,
                y: showBoxBase ? 6 : 0,
              }}
              transition={{ duration: reduceMotion ? 0.01 : 0.36, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="velvet-cushion-sheen pointer-events-none absolute inset-0" />
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={activeSlide.key}
                  className="relative z-10 flex h-full w-full items-center justify-center p-5"
                  initial={reduceMotion ? { opacity: 0 } : { opacity: 0, x: slideOffset, scale: 0.92 }}
                  animate={reduceMotion ? { opacity: 1 } : { opacity: 1, x: 0, scale: 1 }}
                  exit={reduceMotion ? { opacity: 0 } : { opacity: 0, x: -slideOffset, scale: 0.92 }}
                  transition={reduceMotion ? { duration: 0.01 } : SLIDE_SPRING}
                >
                  <img
                    src={activeSlide.image}
                    alt={activeProduct.name}
                    className="h-full w-full select-none object-contain drop-shadow-2xl"
                    draggable={false}
                    loading="eager"
                    fetchPriority="high"
                    decoding="async"
                  />
                </motion.div>
              </AnimatePresence>

              {isCushionStage && slides.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => step(isRTL ? 1 : -1)}
                    aria-label={content?.velvetBoxPrevAria || ""}
                    className="velvet-nav-btn absolute start-2.5 top-1/2 z-20 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full transition-transform active:scale-95"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => step(isRTL ? -1 : 1)}
                    aria-label={content?.velvetBoxNextAria || ""}
                    className="velvet-nav-btn absolute end-2.5 top-1/2 z-20 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full transition-transform active:scale-95"
                  >
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </>
              )}
            </motion.div>

            <AnimatePresence>
              {showBoxLid && (
                <motion.div
                  key="gift-box-lid"
                  className="velvet-box-lid pointer-events-none absolute inset-x-3 bottom-1 top-6 z-20 flex flex-col items-center justify-center overflow-hidden rounded-3xl sm:inset-x-6"
                  initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -96, scale: 0.98 }}
                  animate={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
                  exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -96, scale: 0.98 }}
                  transition={{ duration: reduceMotion ? 0.01 : 0.42, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div className="velvet-ribbon-vertical pointer-events-none absolute inset-y-0 w-7" />
                  <div className="velvet-ribbon-horizontal pointer-events-none absolute inset-x-0 h-7" />
                  <div className="velvet-bow relative z-10 flex flex-col items-center justify-center">
                    <div className="flex items-center justify-center gap-1">
                      <span className="velvet-bow-loop h-7 w-10 -rotate-12 rounded-full border-2" />
                      <span className="velvet-bow-knot h-5 w-5 rounded-full border-2" />
                      <span className="velvet-bow-loop h-7 w-10 rotate-12 rounded-full border-2" />
                    </div>
                    <span className="velvet-box-seal mt-4 rounded-full px-4 py-1 text-[11px] font-bold tracking-widest uppercase">
                      {content?.velvetBoxGiftSeal || ""}
                    </span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <AnimatePresence mode="wait">
            {!showPackagedActions ? (
              <motion.div
                key="stage-1-controls"
                className="mt-4 flex w-full flex-col items-center"
                initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
                animate={{ opacity: isCushionStage ? 1 : 0, y: isCushionStage ? 0 : 8 }}
                exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
                transition={{ duration: reduceMotion ? 0.01 : 0.24 }}
              >
                {slides.length > 1 && (
                  <div
                    className="mb-5 flex items-center justify-center gap-2.5 sm:gap-3"
                    role="tablist"
                    aria-label={content?.velvetBoxStripAria || ""}
                  >
                    {slides.map((slide, idx) => {
                      const isActive = idx === safeIndex;
                      return (
                        <button
                          key={slide.key}
                          type="button"
                          role="tab"
                          aria-selected={isActive}
                          aria-label={slide.product.name}
                          onClick={() => selectIndex(idx)}
                          className={`velvet-thumb relative h-14 w-14 overflow-hidden rounded-xl transition-transform sm:h-16 sm:w-16 ${
                            isActive ? "velvet-thumb-active scale-105" : "opacity-75 hover:opacity-100"
                          }`}
                        >
                          <img
                            src={slide.image}
                            alt={slide.product.name}
                            className="h-full w-full object-cover"
                            loading="lazy"
                          />
                        </button>
                      );
                    })}
                  </div>
                )}

                <div className="velvet-rating-pill mb-2.5 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold">
                  <Star className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                  <span>{content?.velvetBoxRating || ""}</span>
                </div>

                <h2 className="velvet-product-title text-center text-xl font-bold sm:text-2xl">
                  {activeProduct.name}
                </h2>

                <div className="mt-1.5 flex items-baseline justify-center gap-2.5">
                  <span className="velvet-price text-xl font-extrabold sm:text-2xl">
                    {formatAmount(activeProduct.price, currency)}
                  </span>
                  {activeProduct.comparePrice && activeProduct.comparePrice > activeProduct.price && (
                    <span className="velvet-compare-price text-sm line-through">
                      {formatAmount(activeProduct.comparePrice, currency)}
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={startPackagingSequence}
                  className="velvet-primary-cta mt-6 inline-flex w-full max-w-xs items-center justify-center gap-2 rounded-full px-7 py-4 text-sm font-bold transition-transform hover:scale-[1.01] active:scale-[0.98] sm:text-base"
                >
                  <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                  <span>{content?.velvetBoxOrderCta || ""}</span>
                </button>
              </motion.div>
            ) : (
              <motion.div
                key="stage-2-actions"
                className="mt-5 flex w-full max-w-sm flex-col items-center gap-3 text-center"
                initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
                transition={{ duration: reduceMotion ? 0.01 : 0.28 }}
              >
                <p className="velvet-subtitle text-xs font-medium sm:text-sm">
                  {content?.velvetBoxGiftReadyNote || ""}
                </p>
                <button
                  type="button"
                  onClick={handleCompleteOrder}
                  className="velvet-primary-cta inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-4 text-sm font-bold transition-transform hover:scale-[1.01] active:scale-[0.98] sm:text-base"
                >
                  <span>{content?.velvetBoxCompleteOrderCta || ""}</span>
                </button>
                <button
                  type="button"
                  onClick={resetToCushion}
                  className="velvet-secondary-cta inline-flex w-full items-center justify-center rounded-full border px-6 py-3.5 text-sm font-semibold transition-colors active:scale-[0.98]"
                >
                  {content?.velvetBoxContinueShoppingCta || ""}
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <style>{`
        .velvet-studio {
          background: var(--clr-motion-velvet-canvas);
          color: var(--clr-motion-velvet-ink);
        }
        .velvet-eyebrow {
          background: var(--clr-motion-velvet-pill-bg);
          color: var(--clr-motion-velvet-gold-text);
          border: 1px solid var(--clr-motion-velvet-pill-border);
        }
        .velvet-title,
        .velvet-product-title {
          color: var(--clr-motion-velvet-ink);
        }
        .velvet-subtitle,
        .velvet-compare-price {
          color: var(--clr-motion-velvet-muted);
        }
        .velvet-cushion {
          background: var(--clr-motion-velvet-cushion);
          box-shadow: var(--shadow-motion-velvet-cushion);
        }
        .velvet-cushion-sheen {
          background: var(--clr-motion-velvet-cushion-sheen);
        }
        .velvet-nav-btn {
          background: var(--clr-motion-velvet-canvas);
          color: var(--clr-motion-velvet-ink);
          box-shadow: var(--shadow-sm);
        }
        .velvet-thumb {
          background: var(--clr-motion-velvet-cushion);
          border: 2px solid var(--clr-motion-velvet-border);
        }
        .velvet-thumb-active {
          border-color: var(--clr-motion-velvet-gold);
          box-shadow: 0 0 0 2px var(--clr-motion-velvet-gold);
        }
        .velvet-rating-pill {
          background: var(--clr-motion-velvet-pill-bg);
          border-color: var(--clr-motion-velvet-pill-border);
          color: var(--clr-motion-velvet-gold-text);
        }
        .velvet-price {
          color: var(--clr-motion-velvet-gold-text);
        }
        .velvet-primary-cta {
          background: var(--clr-motion-velvet-ink);
          color: var(--clr-motion-velvet-canvas);
          box-shadow: var(--shadow-motion-velvet-cta);
          cursor: pointer;
        }
        .velvet-secondary-cta {
          background: var(--clr-motion-velvet-canvas);
          color: var(--clr-motion-velvet-ink);
          border-color: var(--clr-motion-velvet-border);
          cursor: pointer;
        }
        .velvet-box-base {
          background: var(--clr-motion-velvet-box-base);
          box-shadow: var(--shadow-motion-velvet-box);
          border: 2px solid var(--clr-motion-velvet-gold);
        }
        .velvet-box-trim {
          border-color: var(--clr-motion-velvet-gold);
          opacity: 0.45;
        }
        .velvet-box-lid {
          background: var(--clr-motion-velvet-box-lid);
          box-shadow: var(--shadow-motion-velvet-box);
          border: 2px solid var(--clr-motion-velvet-gold);
        }
        .velvet-ribbon-vertical,
        .velvet-ribbon-horizontal {
          background: var(--clr-motion-velvet-ribbon);
        }
        .velvet-bow-loop,
        .velvet-bow-knot {
          background: var(--clr-motion-velvet-cushion);
          border-color: var(--clr-motion-velvet-gold);
        }
        .velvet-box-seal {
          background: var(--clr-motion-velvet-gold-grad);
          color: var(--clr-motion-velvet-ink);
        }
      `}</style>
    </section>
  );
};

export default LuxuryPedestalMotion;
