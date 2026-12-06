import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowUpRight,
  Award,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Gift,
  Home,
  MessageCircle,
  Plus,
  ShieldCheck,
  Sparkles,
  Tag,
  Truck,
  Users,
  X,
} from "lucide-react";
import { formatAmount } from "@/theme/utils/money";
import type { StoreFrontContent } from "@/theme/content/types";
import { arDropsoMotion } from "@/theme/content/ar/dropso-motion";

export interface DropsoProductItem {
  id: string;
  name: string;
  price: number;
  comparePrice?: number;
  image?: string | null;
  images?: string[];
  description?: string | null;
  variantId?: string | null;
  href?: string;
}

export interface DropsoCategoryItem {
  id: string;
  name: string;
  subtitle?: string | null;
  image?: string | null;
  href?: string;
}

export interface DropsoSocialLinks {
  whatsapp?: string | null;
  facebook?: string | null;
  instagram?: string | null;
  tiktok?: string | null;
  snapchat?: string | null;
}

export interface DropsoScratchConfig {
  code: string;
  discountType: "fixed" | "percent";
  discountValue: number;
}

export interface DropsoEditorialDtcMotionProps {
  products?: DropsoProductItem[];
  categories?: DropsoCategoryItem[];
  primaryProduct?: DropsoProductItem | null;
  crossSellProduct?: DropsoProductItem | null;
  content?: StoreFrontContent;
  isRTL?: boolean;
  currency?: string;
  storeName?: string;
  homeHref?: string;
  catalogHref?: string;
  socialLinks?: DropsoSocialLinks;
  scratchPromo?: DropsoScratchConfig;
}

const LAYOUT_SPRING = {
  type: "spring",
  stiffness: 280,
  damping: 26,
} as const;

const TIER_DEFS = [
  { id: "tier_1", quantity: 1, discountPercent: 0 },
  { id: "tier_2", quantity: 2, discountPercent: 10, isPopular: true },
  { id: "tier_3", quantity: 3, discountPercent: 20, isBestValue: true },
] as const;

export const DropsoEditorialDtcMotion: React.FC<DropsoEditorialDtcMotionProps> = ({
  products = [],
  categories = [],
  primaryProduct = null,
  crossSellProduct = null,
  content,
  isRTL = true,
  currency = "DZD",
  storeName = "Wocart",
  homeHref = "/",
  catalogHref = "/products",
  socialLinks = {},
  scratchPromo = { code: "WELCOME10", discountType: "fixed", discountValue: 500 },
}) => {
  const reduceMotion = Boolean(useReducedMotion());
  const c = content ?? (arDropsoMotion as unknown as StoreFrontContent);

  const heroProduct = primaryProduct ?? products[0] ?? null;
  const bestSellers = useMemo(() => products.slice(0, 8), [products]);
  const categoryCards = useMemo(() => {
    if (categories.length > 0) return categories.slice(0, 5);
    return products.slice(0, 4).map((p, idx) => ({
      id: `cat-${p.id}-${idx}`,
      name: p.name,
      subtitle: c.dropsoCategorySubDefault,
      image: p.image ?? null,
      href: p.href ?? catalogHref,
    }));
  }, [categories, products, c.dropsoCategorySubDefault, catalogHref]);

  const [scratchModalOpen, setScratchModalOpen] = useState(true);
  const [scratchRevealed, setScratchRevealed] = useState(false);
  const [scratchPercent, setScratchPercent] = useState(0);
  const [selectedTierQty, setSelectedTierQty] = useState<1 | 2 | 3>(2);
  const [crossSellAdded, setCrossSellAdded] = useState(false);
  const [activeCategoryIdx, setActiveCategoryIdx] = useState(0);
  const [openAccordion, setOpenAccordion] = useState<"details" | "shipping" | null>("details");
  const [contactOpen, setContactOpen] = useState(false);
  const [activeProduct, setActiveProduct] = useState<DropsoProductItem | null>(heroProduct);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const compareScrollRef = useRef<HTMLDivElement | null>(null);

  const currentProduct = activeProduct ?? heroProduct;
  const unitPrice = currentProduct?.price ?? 0;

  const computedTiers = useMemo(() => {
    return TIER_DEFS.map((tier) => {
      const standardTotal = unitPrice * tier.quantity;
      const tierDiscounted = Math.round(standardTotal * (1 - tier.discountPercent / 100));
      let scratchOff = 0;
      if (scratchRevealed && scratchPromo.discountValue > 0) {
        scratchOff =
          scratchPromo.discountType === "percent"
            ? Math.round((tierDiscounted * Math.min(90, scratchPromo.discountValue)) / 100)
            : Math.min(tierDiscounted, scratchPromo.discountValue);
      }
      const finalTotal = Math.max(0, tierDiscounted - scratchOff);
      const savings = Math.max(0, standardTotal - finalTotal);
      return {
        ...tier,
        standardTotal,
        finalTotal,
        savings,
      };
    });
  }, [unitPrice, scratchRevealed, scratchPromo]);

  const activeTier = computedTiers.find((t) => t.quantity === selectedTierQty) ?? computedTiers[1];
  const crossSellPrice = crossSellProduct ? Math.round(crossSellProduct.price * 0.9) : 0;
  const grandTotal = activeTier.finalTotal + (crossSellAdded ? crossSellPrice : 0);
  const totalSavings =
    activeTier.savings + (crossSellAdded && crossSellProduct ? Math.max(0, crossSellProduct.price - crossSellPrice) : 0);

  const applyPromoToOrderForm = useCallback((code: string) => {
    const form =
      document.querySelector<HTMLFormElement>("#order-section form[data-checkout]") ??
      document.querySelector<HTMLFormElement>("form[data-checkout]");
    if (!form) return;

    const promoHidden = form.querySelector<HTMLInputElement>("#promo-code-input");
    if (promoHidden) promoHidden.value = code;

    const couponBox = form.querySelector<HTMLElement>("[data-coupon-box]");
    const couponToggle = form.querySelector<HTMLButtonElement>("[data-coupon-toggle]");
    if (couponBox && couponBox.hidden) {
      couponBox.hidden = false;
      couponToggle?.setAttribute("aria-expanded", "true");
    }
    const couponInput = form.querySelector<HTMLInputElement>('input[name="couponCode"]');
    if (couponInput) {
      couponInput.value = code;
      couponInput.dispatchEvent(new Event("input", { bubbles: true }));
    }
    const applyBtn = form.querySelector<HTMLButtonElement>("[data-coupon-apply]");
    applyBtn?.click();
  }, []);

  const syncAndScrollToOrder = useCallback(
    (productOverride?: DropsoProductItem | null, qtyOverride?: number) => {
      const targetProd = productOverride ?? currentProduct;
      const qty = qtyOverride ?? selectedTierQty;
      if (productOverride) setActiveProduct(productOverride);

      const form =
        document.querySelector<HTMLFormElement>("#order-section form[data-checkout]") ??
        document.querySelector<HTMLFormElement>("form[data-checkout]");

      if (form && targetProd) {
        const productIdInput = form.querySelector<HTMLInputElement>('input[name="productId"]');
        const productNameInput = form.querySelector<HTMLInputElement>('input[name="productName"]');
        const priceInput = form.querySelector<HTMLInputElement>("#price-input");
        const variantIdInput = form.querySelector<HTMLInputElement>("#variant-id-input");

        if (productIdInput && targetProd.id) productIdInput.value = targetProd.id;
        if (productNameInput) productNameInput.value = targetProd.name;
        if (priceInput && targetProd.price > 0) priceInput.value = String(targetProd.price);
        if (variantIdInput && targetProd.variantId) variantIdInput.value = targetProd.variantId;

        const summaryQty = form.querySelector<HTMLElement>("#summary-qty-label");
        const summaryName = form.querySelector<HTMLElement>("#summary-product-name");
        const summaryPrice = form.querySelector<HTMLElement>("#summary-item-price");
        const summaryTotal = form.querySelector<HTMLElement>("#summary-total");
        if (summaryQty) summaryQty.textContent = String(qty) + " ×";
        if (summaryName) summaryName.textContent = targetProd.name;
        if (summaryPrice && targetProd.price > 0) summaryPrice.textContent = formatAmount(targetProd.price, currency);
        if (summaryTotal && grandTotal > 0) summaryTotal.textContent = formatAmount(grandTotal, currency);

        if (scratchRevealed) applyPromoToOrderForm(scratchPromo.code);
      }

      const target = document.getElementById("order-section") ?? form;
      if (target) {
        target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
        window.setTimeout(() => {
          const nameInput = document.getElementById("f-name") as HTMLInputElement | null;
          nameInput?.focus({ preventScroll: true });
        }, 280);
      } else {
        window.location.hash = "#order-section";
      }
    },
    [applyPromoToOrderForm, currency, currentProduct, grandTotal, reduceMotion, scratchPromo.code, scratchRevealed, selectedTierQty],
  );

  // Initialize HTML5 Canvas scratch foil
  useEffect(() => {
    if (!scratchModalOpen || scratchRevealed) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const styles = getComputedStyle(document.documentElement);
    const colA = styles.getPropertyValue("--clr-motion-dropso-scratch-a").trim() || "gainsboro";
    const colB = styles.getPropertyValue("--clr-motion-dropso-scratch-b").trim() || "silver";
    const colC = styles.getPropertyValue("--clr-motion-dropso-scratch-c").trim() || "lightgray";

    const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    grad.addColorStop(0, colA);
    grad.addColorStop(0.5, colB);
    grad.addColorStop(1, colC);

    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = styles.getPropertyValue("--clr-motion-dropso-ink").trim() || "black";
    ctx.font = "600 13px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(c.dropsoScratchPrompt, canvas.width / 2, canvas.height / 2);
  }, [scratchModalOpen, scratchRevealed, c.dropsoScratchPrompt]);

  const evaluateScratchCoverage = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || scratchRevealed) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let cleared = 0;
    const step = 16;
    let sampled = 0;
    for (let i = 3; i < data.length; i += 4 * step) {
      sampled++;
      if (data[i] < 128) cleared++;
    }
    const pct = sampled > 0 ? Math.round((cleared / sampled) * 100) : 0;
    setScratchPercent(pct);
    if (pct >= 40) {
      setScratchRevealed(true);
      applyPromoToOrderForm(scratchPromo.code);
    }
  }, [applyPromoToOrderForm, scratchPromo.code, scratchRevealed]);

  const scratchAtPointer = useCallback(
    (clientX: number, clientY: number) => {
      const canvas = canvasRef.current;
      if (!canvas || scratchRevealed) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const rect = canvas.getBoundingClientRect();
      const x = ((clientX - rect.left) / rect.width) * canvas.width;
      const y = ((clientY - rect.top) / rect.height) * canvas.height;
      ctx.globalCompositeOperation = "destination-out";
      ctx.beginPath();
      ctx.arc(x, y, 22, 0, Math.PI * 2);
      ctx.fill();
    },
    [scratchRevealed],
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    isDrawingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    scratchAtPointer(e.clientX, e.clientY);
    evaluateScratchCoverage();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    scratchAtPointer(e.clientX, e.clientY);
  };

  const handlePointerUp = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    evaluateScratchCoverage();
  };

  const scrollCompare = (dir: "prev" | "next") => {
    const el = compareScrollRef.current;
    if (!el) return;
    const delta = dir === "next" ? 240 : -240;
    el.scrollBy({ left: isRTL ? -delta : delta, behavior: reduceMotion ? "auto" : "smooth" });
  };

  const promoValueLabel =
    scratchPromo.discountType === "percent"
      ? `${scratchPromo.discountValue}%`
      : formatAmount(scratchPromo.discountValue, currency);

  const socialItems = [
    { key: "whatsapp", href: socialLinks.whatsapp, label: "WhatsApp" },
    { key: "facebook", href: socialLinks.facebook, label: "Facebook" },
    { key: "instagram", href: socialLinks.instagram, label: "Instagram" },
    { key: "tiktok", href: socialLinks.tiktok, label: "TikTok" },
    { key: "snapchat", href: socialLinks.snapchat, label: "Snapchat" },
  ].filter((item) => Boolean(item.href));

  return (
    <div
      dir={isRTL ? "rtl" : "ltr"}
      className="dropso-editorial-root relative w-full overflow-x-clip pb-28"
      style={{
        backgroundColor: "var(--clr-motion-dropso-bg)",
        color: "var(--clr-motion-dropso-ink)",
      }}
    >
      {/* 1. Interactive Finger/Mouse Scratch-Off Welcome Modal */}
      <AnimatePresence>
        {scratchModalOpen && (
          <motion.div
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ backgroundColor: "var(--clr-motion-dropso-backdrop)" }}
          >
            <motion.div
              initial={reduceMotion ? false : { scale: 0.94, y: 16 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.94, y: 16 }}
              transition={LAYOUT_SPRING}
              className="relative w-full max-w-sm rounded-3xl p-6 text-center"
              style={{
                backgroundColor: "var(--clr-motion-dropso-bg)",
                border: "1px solid var(--clr-motion-dropso-border)",
                boxShadow: "var(--shadow-motion-dropso-card)",
              }}
            >
              <button
                type="button"
                onClick={() => setScratchModalOpen(false)}
                aria-label={c.dropsoScratchCloseAria}
                className="absolute end-4 top-4 flex h-8 w-8 items-center justify-center rounded-full transition-opacity hover:opacity-75"
                style={{
                  backgroundColor: "var(--clr-motion-dropso-surface)",
                  color: "var(--clr-motion-dropso-ink)",
                }}
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>

              <div
                className="mx-auto mb-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold tracking-wider uppercase"
                style={{
                  backgroundColor: "var(--clr-motion-dropso-pink)",
                  color: "var(--clr-motion-dropso-ink)",
                }}
              >
                <Gift className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{c.dropsoScratchEyebrow}</span>
              </div>

              <h2 className="font-serif text-xl font-bold tracking-tight" style={{ color: "var(--clr-motion-dropso-ink)" }}>
                {c.dropsoScratchTitle}
              </h2>

              <div
                className="relative mx-auto mt-5 h-32 w-full overflow-hidden rounded-2xl"
                style={{
                  backgroundColor: "var(--clr-motion-dropso-surface)",
                  border: "1px dashed var(--clr-motion-dropso-border)",
                }}
              >
                <div className="flex h-full flex-col items-center justify-center p-4">
                  <span className="text-xs font-medium" style={{ color: "var(--clr-motion-dropso-muted)" }}>
                    {c.dropsoScratchUnlocked}
                  </span>
                  <div className="mt-1 flex items-center gap-2">
                    <span
                      className="rounded-lg px-3 py-1 font-mono text-lg font-extrabold tracking-widest"
                      style={{
                        backgroundColor: "var(--clr-motion-dropso-ink)",
                        color: "var(--clr-motion-dropso-bg)",
                      }}
                    >
                      {scratchPromo.code}
                    </span>
                    <span
                      className="rounded-full px-2.5 py-0.5 text-xs font-bold"
                      style={{
                        backgroundColor: "var(--clr-motion-dropso-green-bg)",
                        color: "var(--clr-motion-dropso-green-ink)",
                      }}
                    >
                      -{promoValueLabel}
                    </span>
                  </div>
                  <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold" style={{ color: "var(--clr-motion-dropso-green-ink)" }}>
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    {c.dropsoScratchApplied}
                  </span>
                </div>

                {!scratchRevealed && (
                  <canvas
                    ref={canvasRef}
                    width={320}
                    height={128}
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                    onPointerCancel={handlePointerUp}
                    className="absolute inset-0 h-full w-full cursor-pointer touch-none"
                  />
                )}
              </div>

              {scratchRevealed ? (
                <motion.button
                  initial={reduceMotion ? false : { scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  type="button"
                  onClick={() => {
                    setScratchModalOpen(false);
                    syncAndScrollToOrder();
                  }}
                  className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-bold transition-transform active:scale-95"
                  style={{
                    backgroundColor: "var(--clr-motion-dropso-ink)",
                    color: "var(--clr-motion-dropso-bg)",
                  }}
                >
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  <span>{c.dropsoOrderNowCta}</span>
                </motion.button>
              ) : (
                <p className="mt-3 text-xs font-medium" style={{ color: "var(--clr-motion-dropso-muted)" }}>
                  {c.dropsoScratchPrompt} ({scratchPercent}%)
                </p>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Announcement Bar */}
      <div
        className="w-full px-4 py-2 text-center text-xs font-semibold tracking-wide"
        style={{
          backgroundColor: "var(--clr-motion-dropso-ink)",
          color: "var(--clr-motion-dropso-bg)",
        }}
      >
        {c.dropsoAnnouncement}
      </div>

      {/* Editorial Header */}
      <header
        className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6"
        style={{ borderBottom: "1px solid var(--clr-motion-dropso-border)" }}
      >
        <a href={homeHref} className="font-serif text-xl font-extrabold tracking-tight" style={{ color: "var(--clr-motion-dropso-ink)" }}>
          {storeName}
        </a>
        <div className="flex items-center gap-2">
          {!scratchModalOpen && (
            <button
              type="button"
              onClick={() => setScratchModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition-transform active:scale-95"
              style={{
                backgroundColor: scratchRevealed ? "var(--clr-motion-dropso-green-bg)" : "var(--clr-motion-dropso-pink)",
                color: scratchRevealed ? "var(--clr-motion-dropso-green-ink)" : "var(--clr-motion-dropso-ink)",
              }}
            >
              <Gift className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{scratchRevealed ? scratchPromo.code : c.dropsoScratchReopen}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => syncAndScrollToOrder()}
            className="rounded-full px-4 py-1.5 text-xs font-bold transition-transform active:scale-95"
            style={{
              backgroundColor: "var(--clr-motion-dropso-ink)",
              color: "var(--clr-motion-dropso-bg)",
            }}
          >
            {c.dropsoOrderNowCta}
          </button>
        </div>
      </header>

      {/* 2. Editorial Hero + Verified Rating Pill + Continuous Trust Marquee */}
      <section className="mx-auto max-w-6xl px-4 pb-10 pt-8 sm:px-6 md:pt-12">
        <div className="grid items-center gap-8 md:grid-cols-2">
          <div className="flex flex-col items-start">
            <div
              className="inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold backdrop-blur-md"
              style={{
                backgroundColor: "var(--clr-motion-dropso-frost)",
                border: "1px solid var(--clr-motion-dropso-border)",
                color: "var(--clr-motion-dropso-ink)",
              }}
            >
              <span>{c.dropsoRatingBadge}</span>
            </div>

            <h1 className="mt-5 font-serif text-3xl font-bold leading-tight tracking-tight sm:text-5xl" style={{ color: "var(--clr-motion-dropso-ink)" }}>
              {c.dropsoHeroHeadline}
            </h1>

            <p className="mt-4 max-w-lg text-sm leading-relaxed sm:text-base" style={{ color: "var(--clr-motion-dropso-muted)" }}>
              {c.dropsoHeroSubline}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => syncAndScrollToOrder()}
                className="inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-bold transition-transform active:scale-95"
                style={{
                  backgroundColor: "var(--clr-motion-dropso-ink)",
                  color: "var(--clr-motion-dropso-bg)",
                }}
              >
                <span>{c.dropsoOrderNowCta}</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {heroProduct?.image && (
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={LAYOUT_SPRING}
              className="relative aspect-[4/5] w-full overflow-hidden rounded-3xl"
              style={{ backgroundColor: "var(--clr-motion-dropso-surface)" }}
            >
              <img
                src={heroProduct.image}
                alt={heroProduct.name}
                className="h-full w-full object-cover"
                loading="eager"
                fetchPriority="high"
                decoding="async"
              />
            </motion.div>
          )}
        </div>
      </section>

      {/* Continuous Trust Marquee */}
      <div
        className="w-full overflow-hidden py-3"
        style={{
          backgroundColor: "var(--clr-motion-dropso-surface)",
          borderTop: "1px solid var(--clr-motion-dropso-border)",
          borderBottom: "1px solid var(--clr-motion-dropso-border)",
        }}
      >
        <motion.div
          animate={reduceMotion ? undefined : { x: isRTL ? ["0%", "50%"] : ["0%", "-50%"] }}
          transition={reduceMotion ? undefined : { duration: 18, repeat: Infinity, ease: "linear" }}
          className="flex w-max items-center gap-8 whitespace-nowrap text-xs font-bold uppercase tracking-widest"
          style={{ color: "var(--clr-motion-dropso-ink)" }}
        >
          {[0, 1, 2, 3].map((idx) => (
            <span key={idx} className="inline-flex items-center gap-8">
              <span>{c.dropsoMarqueeItems}</span>
              <span aria-hidden="true">•</span>
            </span>
          ))}
        </motion.div>
      </div>

      {/* 3. What's Selling Fast? Horizontal Product Cards */}
      {bestSellers.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="font-serif text-2xl font-bold tracking-tight sm:text-3xl" style={{ color: "var(--clr-motion-dropso-ink)" }}>
              {c.dropsoBestSellersTitle}
            </h2>
          </div>

          <div className="flex gap-4 overflow-x-auto pb-4 snap-x snap-mandatory">
            {bestSellers.map((prod) => {
              const savings = prod.comparePrice && prod.comparePrice > prod.price ? prod.comparePrice - prod.price : 0;
              return (
                <div key={prod.id} className="w-60 shrink-0 snap-start sm:w-64">
                  <div
                    className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl"
                    style={{ backgroundColor: "var(--clr-motion-dropso-surface)" }}
                  >
                    {prod.image && (
                      <img src={prod.image} alt={prod.name} className="h-full w-full object-cover" loading="lazy" />
                    )}
                    {savings > 0 && (
                      <span
                        className="absolute start-3 top-3 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold"
                        style={{
                          backgroundColor: "var(--clr-motion-dropso-green-bg)",
                          color: "var(--clr-motion-dropso-green-ink)",
                        }}
                      >
                        <Tag className="h-3 w-3" aria-hidden="true" />
                        {c.dropsoSavePrefix} {formatAmount(savings, currency)}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => syncAndScrollToOrder(prod, selectedTierQty)}
                      aria-label={c.dropsoQuickAddAria}
                      className="absolute bottom-3 end-3 flex h-10 w-10 items-center justify-center rounded-full shadow-md transition-transform active:scale-90"
                      style={{
                        backgroundColor: "var(--clr-motion-dropso-ink)",
                        color: "var(--clr-motion-dropso-bg)",
                      }}
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                  <div className="mt-3">
                    <h3 className="truncate text-sm font-bold" style={{ color: "var(--clr-motion-dropso-ink)" }}>
                      {prod.name}
                    </h3>
                    <div className="mt-1 flex items-center gap-2 text-sm">
                      <span className="font-extrabold" style={{ color: "var(--clr-motion-dropso-ink)" }}>
                        {formatAmount(prod.price, currency)}
                      </span>
                      {prod.comparePrice && prod.comparePrice > prod.price && (
                        <span className="text-xs line-through" style={{ color: "var(--clr-motion-dropso-muted)" }}>
                          {formatAmount(prod.comparePrice, currency)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 4. Interactive Expandable Vertical Category Cards */}
      {categoryCards.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <h2 className="mb-6 font-serif text-2xl font-bold tracking-tight sm:text-3xl" style={{ color: "var(--clr-motion-dropso-ink)" }}>
            {c.dropsoCategoriesTitle}
          </h2>
          <div className="flex flex-col gap-3 md:h-96 md:flex-row">
            {categoryCards.map((cat, idx) => {
              const isExpanded = activeCategoryIdx === idx;
              return (
                <motion.div
                  key={cat.id}
                  layout
                  transition={LAYOUT_SPRING}
                  onMouseEnter={() => setActiveCategoryIdx(idx)}
                  onClick={() => setActiveCategoryIdx(idx)}
                  className={`relative cursor-pointer overflow-hidden rounded-3xl ${
                    isExpanded ? "h-64 md:h-full md:flex-[2.2]" : "h-28 md:h-full md:flex-1"
                  }`}
                  style={{
                    backgroundColor: "var(--clr-motion-dropso-surface)",
                    border: "1px solid var(--clr-motion-dropso-border)",
                  }}
                >
                  {cat.image && (
                    <img src={cat.image} alt={cat.name} className="h-full w-full object-cover opacity-85" loading="lazy" />
                  )}
                  <div
                    className="absolute inset-0 flex flex-col justify-end p-5"
                    style={{ backgroundColor: "var(--clr-motion-dropso-backdrop)" }}
                  >
                    <div className="flex items-end justify-between gap-2">
                      <div>
                        <h3 className="font-serif text-lg font-bold" style={{ color: "var(--clr-motion-dropso-footer-ink)" }}>
                          {cat.name}
                        </h3>
                        {isExpanded && (
                          <motion.p
                            initial={reduceMotion ? false : { opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="mt-1 text-xs"
                            style={{ color: "var(--clr-motion-dropso-footer-muted)" }}
                          >
                            {cat.subtitle || c.dropsoCategorySubDefault}
                          </motion.p>
                        )}
                      </div>
                      {isExpanded && (
                        <a
                          href={cat.href || catalogHref}
                          aria-label={c.dropsoCategoryShopCta}
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
                          style={{
                            backgroundColor: "var(--clr-motion-dropso-bg)",
                            color: "var(--clr-motion-dropso-ink)",
                          }}
                        >
                          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </section>
      )}

      {/* 5. Split Video & Verified Review Cards + Founder Quote + Pastel Statement + Compare Table */}
      <section className="mx-auto max-w-6xl space-y-10 px-4 py-10 sm:px-6">
        <div>
          <h2 className="mb-6 font-serif text-2xl font-bold tracking-tight sm:text-3xl" style={{ color: "var(--clr-motion-dropso-ink)" }}>
            {c.dropsoReviewsTitle}
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            {[
              { quote: c.dropsoReview1Quote, author: c.dropsoReview1Author },
              { quote: c.dropsoReview2Quote, author: c.dropsoReview2Author },
            ].map((rev, idx) => (
              <div
                key={idx}
                className="flex flex-col justify-between rounded-3xl p-6"
                style={{
                  backgroundColor: "var(--clr-motion-dropso-surface)",
                  border: "1px solid var(--clr-motion-dropso-border)",
                }}
              >
                <div>
                  <span
                    className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold"
                    style={{
                      backgroundColor: "var(--clr-motion-dropso-green-bg)",
                      color: "var(--clr-motion-dropso-green-ink)",
                    }}
                  >
                    <Check className="h-3 w-3" aria-hidden="true" />
                    {c.dropsoVerifiedBuyer}
                  </span>
                  <p className="mt-4 text-sm leading-relaxed sm:text-base" style={{ color: "var(--clr-motion-dropso-ink)" }}>
                    “{rev.quote}”
                  </p>
                </div>
                <p className="mt-4 text-xs font-bold" style={{ color: "var(--clr-motion-dropso-muted)" }}>
                  {rev.author}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Founder Quote + Pastel-Highlighted Editorial Statement */}
        <div className="grid gap-6 md:grid-cols-2">
          <div
            className="rounded-3xl p-6 sm:p-8"
            style={{
              backgroundColor: "var(--clr-motion-dropso-ink)",
              color: "var(--clr-motion-dropso-bg)",
            }}
          >
            <p className="font-serif text-lg leading-relaxed sm:text-xl">“{c.dropsoFounderQuote}”</p>
            <p className="mt-4 text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--clr-motion-dropso-footer-muted)" }}>
              {storeName} · {c.dropsoFounderRole}
            </p>
          </div>

          <div
            className="flex items-center rounded-3xl p-6 sm:p-8"
            style={{
              backgroundColor: "var(--clr-motion-dropso-surface)",
              border: "1px solid var(--clr-motion-dropso-border)",
            }}
          >
            <p className="font-serif text-2xl font-bold leading-snug sm:text-3xl" style={{ color: "var(--clr-motion-dropso-ink)" }}>
              {c.dropsoEditorialLead}{" "}
              <span className="rounded-lg px-2 py-0.5" style={{ backgroundColor: "var(--clr-motion-dropso-pink)" }}>
                {c.dropsoEditorialHighlightPink}
              </span>{" "}
              {c.dropsoEditorialMid}{" "}
              <span className="rounded-lg px-2 py-0.5" style={{ backgroundColor: "var(--clr-motion-dropso-blue)" }}>
                {c.dropsoEditorialHighlightBlue}
              </span>
            </p>
          </div>
        </div>

        {/* Swipe to Compare Table */}
        <div
          className="rounded-3xl p-6"
          style={{
            backgroundColor: "var(--clr-motion-dropso-bg)",
            border: "1px solid var(--clr-motion-dropso-border)",
          }}
        >
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-serif text-lg font-bold" style={{ color: "var(--clr-motion-dropso-ink)" }}>
              {c.dropsoCompareTitle}
            </h3>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => scrollCompare("prev")}
                aria-label={c.staircasePrevAria}
                className="flex h-8 w-8 items-center justify-center rounded-full"
                style={{ backgroundColor: "var(--clr-motion-dropso-surface)" }}
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => scrollCompare("next")}
                aria-label={c.staircaseNextAria}
                className="flex h-8 w-8 items-center justify-center rounded-full"
                style={{ backgroundColor: "var(--clr-motion-dropso-surface)" }}
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div ref={compareScrollRef} className="overflow-x-auto">
            <table className="w-full min-w-[480px] text-sm">
              <thead>
                <tr style={{ borderBottom: "1px solid var(--clr-motion-dropso-border)" }}>
                  <th className="py-3 text-start font-semibold" style={{ color: "var(--clr-motion-dropso-muted)" }}>
                    {c.dropsoCompareFeature}
                  </th>
                  <th className="py-3 text-center font-extrabold" style={{ color: "var(--clr-motion-dropso-ink)" }}>
                    {c.dropsoCompareUs}
                  </th>
                  <th className="py-3 text-center font-semibold" style={{ color: "var(--clr-motion-dropso-muted)" }}>
                    {c.dropsoCompareOthers}
                  </th>
                </tr>
              </thead>
              <tbody>
                {[c.dropsoCompareRow1, c.dropsoCompareRow2, c.dropsoCompareRow3].map((rowLabel, i) => (
                  <tr key={i} style={{ borderBottom: "1px solid var(--clr-motion-dropso-border)" }}>
                    <td className="py-3.5 font-medium" style={{ color: "var(--clr-motion-dropso-ink)" }}>
                      {rowLabel}
                    </td>
                    <td className="py-3.5 text-center">
                      <span
                        className="inline-flex h-6 w-6 items-center justify-center rounded-full"
                        style={{
                          backgroundColor: "var(--clr-motion-dropso-green-bg)",
                          color: "var(--clr-motion-dropso-green-ink)",
                        }}
                      >
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                    </td>
                    <td className="py-3.5 text-center">
                      <span style={{ color: "var(--clr-motion-dropso-muted)" }}>×</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 6. High-Converting Quantity-Break & Cross-Sell Engine */}
      <section className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        {/* 4-Icon Benefit Strip */}
        <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { icon: ShieldCheck, label: c.dropsoBenefitSkinSafe },
            { icon: Award, label: c.dropsoBenefitRecommended },
            { icon: Sparkles, label: c.dropsoBenefitHighQuality },
            { icon: Users, label: c.dropsoBenefitTrusted },
          ].map((item, idx) => {
            const IconComp = item.icon;
            return (
              <div
                key={idx}
                className="flex flex-col items-center gap-2 rounded-2xl p-3 text-center"
                style={{
                  backgroundColor: "var(--clr-motion-dropso-surface)",
                  border: "1px solid var(--clr-motion-dropso-border)",
                }}
              >
                <IconComp className="h-5 w-5" style={{ color: "var(--clr-motion-dropso-ink)" }} aria-hidden="true" />
                <span className="text-xs font-bold" style={{ color: "var(--clr-motion-dropso-ink)" }}>
                  {item.label}
                </span>
              </div>
            );
          })}
        </div>

        {/* Quantity-Break Tiers */}
        <div className="space-y-3">
          {computedTiers.map((tier) => {
            const isSelected = selectedTierQty === tier.quantity;
            const tierLabel =
              tier.quantity === 1 ? c.dropsoTier1Label : tier.quantity === 2 ? c.dropsoTier2Label : c.dropsoTier3Label;
            const tierBadge = tier.quantity === 2 ? c.dropsoTier2Badge : tier.quantity === 3 ? c.dropsoTier3Badge : null;

            return (
              <motion.button
                key={tier.id}
                type="button"
                layout
                transition={LAYOUT_SPRING}
                onClick={() => setSelectedTierQty(tier.quantity)}
                className={`flex w-full items-center justify-between rounded-2xl p-4 text-start transition-shadow ${isSelected ? "border-2" : "border"}`}
                style={{
                  backgroundColor: isSelected ? "var(--clr-motion-dropso-surface)" : "var(--clr-motion-dropso-bg)",
                  borderColor: isSelected ? "var(--clr-motion-dropso-ink)" : "var(--clr-motion-dropso-border)",
                }}
              >
                <div className="flex items-center gap-3">
                  <span
                    className="flex h-5 w-5 items-center justify-center rounded-full"
                    style={{
                      border: "2px solid var(--clr-motion-dropso-ink)",
                      backgroundColor: isSelected ? "var(--clr-motion-dropso-ink)" : "transparent",
                    }}
                  >
                    {isSelected && <Check className="h-3 w-3" style={{ color: "var(--clr-motion-dropso-bg)" }} aria-hidden="true" />}
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-extrabold" style={{ color: "var(--clr-motion-dropso-ink)" }}>
                        {tierLabel}
                      </span>
                      {tierBadge && (
                        <span
                          className="rounded-full px-2.5 py-0.5 text-xs font-bold"
                          style={{
                            backgroundColor: tier.quantity === 3 ? "var(--clr-motion-dropso-blue)" : "var(--clr-motion-dropso-pink)",
                            color: "var(--clr-motion-dropso-ink)",
                          }}
                        >
                          {tierBadge}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="text-end">
                  <div className="text-sm font-extrabold" style={{ color: "var(--clr-motion-dropso-ink)" }}>
                    {formatAmount(tier.finalTotal, currency)}
                  </div>
                  {tier.savings > 0 && (
                    <div className="text-xs line-through" style={{ color: "var(--clr-motion-dropso-muted)" }}>
                      {formatAmount(tier.standardTotal, currency)}
                    </div>
                  )}
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* Live Nudge Banner + Savings + ETA */}
        {selectedTierQty < 3 && (
          <button
            type="button"
            onClick={() => setSelectedTierQty(3)}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-transform active:scale-98"
            style={{
              backgroundColor: "var(--clr-motion-dropso-pink)",
              color: "var(--clr-motion-dropso-ink)",
            }}
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{c.dropsoNudgeUpgrade}</span>
          </button>
        )}

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
          {totalSavings > 0 && (
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1"
              style={{
                backgroundColor: "var(--clr-motion-dropso-green-bg)",
                color: "var(--clr-motion-dropso-green-ink)",
              }}
            >
              <Tag className="h-3.5 w-3.5" aria-hidden="true" />
              {c.dropsoSavingsOrderPrefix} {formatAmount(totalSavings, currency)} {c.dropsoSavingsOrderSuffix}
            </span>
          )}
          <span className="inline-flex items-center gap-1.5" style={{ color: "var(--clr-motion-dropso-muted)" }}>
            <Truck className="h-4 w-4" aria-hidden="true" />
            {c.dropsoEtaBanner}
          </span>
        </div>

        {/* Cross-Sell Checkbox Card */}
        {crossSellProduct && (
          <label
            className={`mt-5 flex cursor-pointer items-center justify-between gap-3 rounded-2xl p-4 ${crossSellAdded ? "border-2" : "border"}`}
            style={{
              backgroundColor: "var(--clr-motion-dropso-surface)",
              borderColor: crossSellAdded ? "var(--clr-motion-dropso-ink)" : "var(--clr-motion-dropso-border)",
            }}
          >
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={crossSellAdded}
                onChange={(e) => setCrossSellAdded(e.target.checked)}
                className="h-4 w-4 accent-current"
              />
              {crossSellProduct.image && (
                <img
                  src={crossSellProduct.image}
                  alt={crossSellProduct.name}
                  className="h-12 w-12 rounded-xl object-cover"
                />
              )}
              <div>
                <p className="text-xs font-bold" style={{ color: "var(--clr-motion-dropso-ink)" }}>
                  {c.dropsoCrossSellTitle}
                </p>
                <p className="text-xs" style={{ color: "var(--clr-motion-dropso-muted)" }}>
                  {crossSellProduct.name}
                </p>
              </div>
            </div>
            <span className="text-xs font-extrabold" style={{ color: "var(--clr-motion-dropso-ink)" }}>
              +{formatAmount(crossSellPrice, currency)}
            </span>
          </label>
        )}

        {/* Expandable Accordions */}
        <div className="mt-6 divide-y rounded-2xl" style={{ border: "1px solid var(--clr-motion-dropso-border)" }}>
          <div>
            <button
              type="button"
              onClick={() => setOpenAccordion(openAccordion === "details" ? null : "details")}
              className="flex w-full items-center justify-between px-4 py-3.5 text-sm font-bold"
              style={{ color: "var(--clr-motion-dropso-ink)" }}
            >
              <span>{c.dropsoAccordionDetails}</span>
              <ChevronDown
                className={`h-4 w-4 transition-transform ${openAccordion === "details" ? "rotate-180" : ""}`}
                aria-hidden="true"
              />
            </button>
            {openAccordion === "details" && (
              <div className="px-4 pb-4 text-xs leading-relaxed" style={{ color: "var(--clr-motion-dropso-muted)" }}>
                {currentProduct?.description || c.dropsoHeroSubline}
              </div>
            )}
          </div>
          <div>
            <button
              type="button"
              onClick={() => setOpenAccordion(openAccordion === "shipping" ? null : "shipping")}
              className="flex w-full items-center justify-between px-4 py-3.5 text-sm font-bold"
              style={{ color: "var(--clr-motion-dropso-ink)" }}
            >
              <span>{c.dropsoAccordionShipping}</span>
              <ChevronDown
                className={`h-4 w-4 transition-transform ${openAccordion === "shipping" ? "rotate-180" : ""}`}
                aria-hidden="true"
              />
            </button>
            {openAccordion === "shipping" && (
              <div className="px-4 pb-4 text-xs leading-relaxed" style={{ color: "var(--clr-motion-dropso-muted)" }}>
                {c.dropsoAccordionShippingBody}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 7. Dark Footer with Giant Oversized Store Wordmark */}
      <footer
        className="mt-12 px-4 py-14 sm:px-6"
        style={{
          backgroundColor: "var(--clr-motion-dropso-footer-bg)",
          color: "var(--clr-motion-dropso-footer-ink)",
        }}
      >
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-8" style={{ borderBottom: "1px solid var(--clr-motion-dropso-footer-border)" }}>
            <span className="text-xs font-semibold" style={{ color: "var(--clr-motion-dropso-footer-muted)" }}>
              {c.dropsoEtaBanner}
            </span>
            <span className="text-xs font-semibold" style={{ color: "var(--clr-motion-dropso-footer-muted)" }}>
              {c.dropsoAnnouncement}
            </span>
          </div>
          <div className="mt-10 overflow-hidden">
            <p className="font-serif text-5xl font-black tracking-tighter sm:text-7xl md:text-8xl">
              {storeName} {c.dropsoFooterStoresSuffix}
            </p>
          </div>
        </div>
      </footer>

      {/* Floating Bottom-Left Home & Contact Bar */}
      <div className="fixed bottom-20 start-4 z-40 flex flex-col items-start gap-2 sm:bottom-24">
        <AnimatePresence>
          {contactOpen && (
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 10, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.96 }}
              className="flex flex-col gap-1.5 rounded-2xl p-3"
              style={{
                backgroundColor: "var(--clr-motion-dropso-bg)",
                border: "1px solid var(--clr-motion-dropso-border)",
                boxShadow: "var(--shadow-motion-dropso-card)",
              }}
            >
              <div className="flex items-center justify-between gap-4 pb-1" style={{ borderBottom: "1px solid var(--clr-motion-dropso-border)" }}>
                <span className="text-xs font-bold" style={{ color: "var(--clr-motion-dropso-ink)" }}>
                  {c.dropsoFloatingContact}
                </span>
                <button
                  type="button"
                  onClick={() => setContactOpen(false)}
                  aria-label={c.dropsoContactCloseAria}
                  className="text-xs"
                  style={{ color: "var(--clr-motion-dropso-muted)" }}
                >
                  ×
                </button>
              </div>
              {socialItems.map((s) => (
                <a
                  key={s.key}
                  href={s.href ?? "#"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors hover:opacity-80"
                  style={{ color: "var(--clr-motion-dropso-ink)" }}
                >
                  {s.label}
                </a>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        <div
          className="inline-flex items-center gap-1 rounded-full p-1"
          style={{
            backgroundColor: "var(--clr-motion-dropso-ink)",
            color: "var(--clr-motion-dropso-bg)",
            boxShadow: "var(--shadow-motion-dropso-card)",
          }}
        >
          <a
            href={homeHref}
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold"
            style={{ color: "var(--clr-motion-dropso-bg)" }}
          >
            <Home className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{c.dropsoFloatingHome}</span>
          </a>
          <button
            type="button"
            onClick={() => setContactOpen((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold"
            style={{
              backgroundColor: "var(--clr-motion-dropso-bg)",
              color: "var(--clr-motion-dropso-ink)",
            }}
          >
            <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{c.dropsoFloatingContact}</span>
          </button>
        </div>
      </div>

      {/* Sticky Bottom Conversion Bar */}
      <div
        className="fixed inset-x-0 bottom-0 z-40 px-4 py-3"
        style={{
          backgroundColor: "var(--clr-motion-dropso-bg)",
          borderTop: "1px solid var(--clr-motion-dropso-border)",
          boxShadow: "var(--shadow-motion-dropso-sticky)",
        }}
      >
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-xs font-bold" style={{ color: "var(--clr-motion-dropso-ink)" }}>
              {selectedTierQty === 1 ? c.dropsoTier1Label : selectedTierQty === 2 ? c.dropsoTier2Label : c.dropsoTier3Label}
              {scratchRevealed && <span className="ms-1.5 font-mono">({scratchPromo.code})</span>}
            </p>
            <p className="text-sm font-extrabold" style={{ color: "var(--clr-motion-dropso-ink)" }}>
              {formatAmount(grandTotal, currency)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => syncAndScrollToOrder()}
            className="shrink-0 rounded-full px-6 py-2.5 text-xs font-extrabold transition-transform active:scale-95 sm:text-sm"
            style={{
              backgroundColor: "var(--clr-motion-dropso-ink)",
              color: "var(--clr-motion-dropso-bg)",
            }}
          >
            {c.dropsoOrderNowCta}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DropsoEditorialDtcMotion;
