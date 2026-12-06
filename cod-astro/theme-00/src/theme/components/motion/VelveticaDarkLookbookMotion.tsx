import { AnimatePresence, motion, useReducedMotion, type PanInfo } from "framer-motion";
import React, { useCallback, useMemo, useState } from "react";
import { Check, ChevronLeft, ChevronRight, Menu, Plus, Search, ShoppingBag } from "lucide-react";
import { formatAmount } from "@/theme/utils/money";
import type { StoreFrontContent } from "@/theme/content/types";
import type {
  VelveticaComplementaryProduct,
  VelveticaLookPieceItem,
  VelveticaShowcaseData,
} from "@/theme/utils/velvetica-lookbook";

export interface VelveticaDarkLookbookMotionProps {
  data: VelveticaShowcaseData;
  content: StoreFrontContent;
  currency?: string;
  isRTL?: boolean;
  storeName: string;
  homeHref: string;
  catalogHref: string;
  searchHref: string;
}

interface OrderBridgePayload {
  productId: string;
  name: string;
  price: number;
  image?: string;
  variantId?: string | null;
  variantLabel?: string;
  quantity?: number;
  pieces?: VelveticaLookPieceItem[];
}

export default function VelveticaDarkLookbookMotion({
  data,
  content,
  currency = "DZD",
  isRTL = false,
  storeName,
  homeHref,
  catalogHref,
  searchHref,
}: VelveticaDarkLookbookMotionProps) {
  const reduceMotion = Boolean(useReducedMotion());
  const looks = data.looks;
  const [activeIndex, setActiveIndex] = useState(0);
  const [bagCount, setBagCount] = useState(0);
  const [addedKey, setAddedKey] = useState<string | null>(null);
  const [selectedColorMap, setSelectedColorMap] = useState<Record<string, number>>({});
  const [rippleKey, setRippleKey] = useState<string | null>(null);

  const activeLook = looks[activeIndex] ?? looks[0];
  const activePieces = activeLook?.pieces ?? [];

  const activeLookTotal = useMemo(
    () => activePieces.reduce((sum, piece) => sum + (Number.isFinite(piece.priceDzd) ? piece.priceDzd : 0), 0),
    [activePieces],
  );

  const preloadOrderForm = useCallback(
    (payload: OrderBridgePayload) => {
      const form =
        document.querySelector<HTMLFormElement>("#order-section form[data-checkout]") ??
        document.querySelector<HTMLFormElement>("form[data-checkout]");

      if (form) {
        const productIdInput = form.querySelector<HTMLInputElement>('input[name="productId"]');
        const productNameInput = form.querySelector<HTMLInputElement>('input[name="productName"]');
        const priceInput = form.querySelector<HTMLInputElement>("#price-input");
        const variantIdInput = form.querySelector<HTMLInputElement>("#variant-id-input");
        const variantLabelInput = form.querySelector<HTMLInputElement>("#variant-label-input");

        if (productIdInput && payload.productId) productIdInput.value = payload.productId;
        if (productNameInput) productNameInput.value = payload.name;
        if (priceInput && payload.price > 0) priceInput.value = String(payload.price);
        if (variantIdInput && payload.variantId) variantIdInput.value = payload.variantId;
        if (variantLabelInput) variantLabelInput.value = payload.variantLabel ?? payload.name;

        const preview = form.querySelector<HTMLElement>("[data-selected-color-preview]");
        const previewImg = form.querySelector<HTMLImageElement>("[data-selected-color-img]");
        const previewName = form.querySelector<HTMLElement>("[data-selected-color-name]");
        if (preview && previewName) {
          preview.hidden = false;
          previewName.textContent = payload.variantLabel ? `${payload.name} · ${payload.variantLabel}` : payload.name;
          if (previewImg && payload.image) {
            previewImg.src = payload.image;
            previewImg.alt = payload.name;
            previewImg.hidden = false;
          }
        }

        const summaryQty = form.querySelector<HTMLElement>("#summary-qty-label");
        const summaryName = form.querySelector<HTMLElement>("#summary-product-name");
        const summaryPrice = form.querySelector<HTMLElement>("#summary-item-price");
        const summaryTotal = form.querySelector<HTMLElement>("#summary-total");
        if (summaryQty && payload.quantity) summaryQty.textContent = String(payload.quantity) + " ×";
        if (summaryName) summaryName.textContent = payload.name;
        if (summaryPrice && payload.price > 0) summaryPrice.textContent = formatAmount(payload.price, currency);
        if (summaryTotal && payload.price > 0) summaryTotal.textContent = formatAmount(payload.price, currency);

        form.dispatchEvent(
          new CustomEvent("wocart:velvetica-look-select", {
            bubbles: true,
            detail: payload,
          }),
        );

        const target = document.getElementById("order-section") ?? form;
        target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
        window.setTimeout(() => {
          const nameInput = document.getElementById("f-name") as HTMLInputElement | null;
          nameInput?.focus({ preventScroll: true });
        }, 320);
      } else {
        window.location.hash = "#order-section";
      }
    },
    [currency, reduceMotion],
  );

  const stepLook = useCallback(
    (delta: number) => {
      if (looks.length <= 1) return;
      setActiveIndex((prev) => (prev + delta + looks.length) % looks.length);
    },
    [looks.length],
  );

  const handleStageDragEnd = useCallback(
    (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
      const threshold = 42;
      if (info.offset.x < -threshold) {
        stepLook(isRTL ? -1 : 1);
      } else if (info.offset.x > threshold) {
        stepLook(isRTL ? 1 : -1);
      }
    },
    [isRTL, stepLook],
  );

  const handleQuickAddPiece = useCallback(
    (piece: VelveticaLookPieceItem) => {
      setBagCount((c) => c + 1);
      setRippleKey(piece.productId);
      setAddedKey(piece.productId);
      window.setTimeout(() => setRippleKey((cur) => (cur === piece.productId ? null : cur)), 380);
      window.setTimeout(() => setAddedKey((cur) => (cur === piece.productId ? null : cur)), 1600);
      preloadOrderForm({
        productId: piece.productId,
        name: piece.title,
        price: piece.priceDzd,
        image: piece.imageUrl,
        variantId: piece.variantId,
        variantLabel: piece.sizes[0] ?? piece.title,
        quantity: 1,
      });
    },
    [preloadOrderForm],
  );

  const handleOrderFullLook = useCallback(() => {
    if (!activeLook || activePieces.length === 0) return;
    setBagCount((c) => c + activePieces.length);
    const summaryLabel = activePieces.map((p) => p.title).join(" + ");
    preloadOrderForm({
      productId: activePieces[0]!.productId,
      name: `${activeLook.title} (${activePieces.length})`,
      price: activeLookTotal,
      image: activeLook.modelImageUrl || activePieces[0]?.imageUrl,
      variantId: activePieces[0]?.variantId,
      variantLabel: summaryLabel,
      quantity: 1,
      pieces: activePieces,
    });
  }, [activeLook, activeLookTotal, activePieces, preloadOrderForm]);

  const handleOrderComplementary = useCallback(
    (item: VelveticaComplementaryProduct) => {
      setBagCount((c) => c + 1);
      preloadOrderForm({
        productId: item.productId,
        name: item.title,
        price: item.priceDzd,
        image: item.imageUrl,
        variantId: item.variantId,
        variantLabel: item.title,
        quantity: 1,
      });
    },
    [preloadOrderForm],
  );

  const scrollToOrder = useCallback(() => {
    document.getElementById("order-section")?.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "start",
    });
  }, [reduceMotion]);

  if (looks.length === 0) {
    return null;
  }

  const prevIndex = (activeIndex - 1 + looks.length) % looks.length;
  const nextIndex = (activeIndex + 1) % looks.length;
  const springTransition = reduceMotion
    ? { duration: 0.01 }
    : { type: "spring" as const, stiffness: 280, damping: 30 };

  return (
    <section
      className="w-full overflow-x-clip"
      dir={isRTL ? "rtl" : "ltr"}
      data-velvetica-lookbook
    >
      {/* 1. Clean White Top Header */}
      <header
        className="w-full border-b px-4 py-3.5 sm:px-8"
        style={{
          backgroundColor: "var(--clr-motion-velvetica-white)",
          borderColor: "var(--clr-motion-velvetica-border-light)",
          color: "var(--clr-motion-velvetica-ink-light)",
        }}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
          <a
            href={homeHref}
            className="truncate text-base font-semibold tracking-tight sm:text-lg"
            style={{ color: "var(--clr-motion-velvetica-ink-light)" }}
          >
            {storeName || content.velveticaBrandTitle}
          </a>

          <div className="flex items-center gap-2 sm:gap-3">
            <a
              href={searchHref}
              aria-label={content.velveticaSearchAria}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full transition-opacity hover:opacity-70"
              style={{ color: "var(--clr-motion-velvetica-ink-light)" }}
            >
              <Search className="h-4 w-4" aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={scrollToOrder}
              aria-label={content.velveticaBagAria}
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-full transition-opacity hover:opacity-70"
              style={{ color: "var(--clr-motion-velvetica-ink-light)" }}
            >
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              {bagCount > 0 && (
                <span
                  className="absolute -top-0.5 -end-0.5 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-bold"
                  style={{
                    backgroundColor: "var(--clr-motion-velvetica-bg)",
                    color: "var(--clr-motion-velvetica-white)",
                  }}
                >
                  {bagCount}
                </span>
              )}
            </button>

            <a
              href={catalogHref}
              aria-label={content.velveticaMenuAria}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full transition-opacity hover:opacity-70"
              style={{ color: "var(--clr-motion-velvetica-ink-light)" }}
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </header>

      {/* 2. Dark Studio Bokeh Carousel */}
      <div
        className="relative w-full px-4 pb-12 pt-8 sm:px-8 sm:pt-12"
        style={{
          backgroundColor: "var(--clr-motion-velvetica-bg)",
          color: "var(--clr-motion-velvetica-ink-dark)",
        }}
      >
        <div className="mx-auto max-w-6xl">
          {/* Editorial Season Header */}
          <div className="mx-auto max-w-2xl text-center">
            <h1 className="text-2xl font-semibold tracking-tight sm:text-4xl">
              {content.velveticaSeasonTitle}
            </h1>
            <p
              className="mt-2 text-sm leading-relaxed sm:text-base"
              style={{ color: "var(--clr-motion-velvetica-muted-dark)" }}
            >
              {content.velveticaSeasonSubtitle}
            </p>
          </div>

          {/* Center-Focused Bokeh Model Stage */}
          <div className="relative mt-8 flex items-center justify-center">
            {looks.length > 1 && (
              <button
                type="button"
                onClick={() => stepLook(-1)}
                aria-label={content.velveticaPrevLookAria}
                className="absolute start-0 z-20 hidden h-10 w-10 items-center justify-center rounded-full border transition-colors sm:inline-flex"
                style={{
                  backgroundColor: "var(--clr-motion-velvetica-card)",
                  borderColor: "var(--clr-motion-velvetica-border-dark)",
                  color: "var(--clr-motion-velvetica-ink-dark)",
                }}
              >
                {isRTL ? <ChevronRight className="h-5 w-5" /> : <ChevronLeft className="h-5 w-5" />}
              </button>
            )}

            <motion.div
              className="relative flex w-full max-w-4xl cursor-grab items-center justify-center gap-3 overflow-hidden py-4 active:cursor-grabbing sm:gap-6"
              drag={looks.length > 1 ? "x" : false}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.18}
              onDragEnd={handleStageDragEnd}
            >
              {looks.map((look, index) => {
                const isCenter = index === activeIndex;
                const isPrev = index === prevIndex && looks.length > 1;
                const isNext = index === nextIndex && looks.length > 1;
                if (!isCenter && !isPrev && !isNext) return null;

                const orderClass = isCenter ? "order-2 z-10" : isPrev ? "order-1 z-0" : "order-3 z-0";

                return (
                  <motion.button
                    key={look.id}
                    type="button"
                    onClick={() => setActiveIndex(index)}
                    className={`group relative flex-shrink-0 overflow-hidden rounded-2xl focus:outline-none ${orderClass} ${
                      isCenter
                        ? "w-56 sm:w-72 md:w-80"
                        : "w-36 sm:w-52 md:w-60"
                    }`}
                    animate={{
                      scale: isCenter ? 1 : 0.86,
                      opacity: isCenter ? 1 : 0.65,
                      filter: isCenter ? "blur(0px)" : "blur(4px)",
                    }}
                    transition={springTransition}
                    style={{
                      willChange: "transform, opacity, filter",
                    }}
                  >
                    <div
                      className="aspect-[3/4] w-full overflow-hidden rounded-2xl border"
                      style={{
                        backgroundColor: "var(--clr-motion-velvetica-card)",
                        borderColor: "var(--clr-motion-velvetica-border-dark)",
                      }}
                    >
                      <img
                        src={look.modelImageUrl}
                        alt={look.title}
                        className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.02]"
                        loading={isCenter ? "eager" : "lazy"}
                        fetchPriority={isCenter ? "high" : "auto"}
                        decoding="async"
                        draggable={false}
                      />
                    </div>
                  </motion.button>
                );
              })}
            </motion.div>

            {looks.length > 1 && (
              <button
                type="button"
                onClick={() => stepLook(1)}
                aria-label={content.velveticaNextLookAria}
                className="absolute end-0 z-20 hidden h-10 w-10 items-center justify-center rounded-full border transition-colors sm:inline-flex"
                style={{
                  backgroundColor: "var(--clr-motion-velvetica-card)",
                  borderColor: "var(--clr-motion-velvetica-border-dark)",
                  color: "var(--clr-motion-velvetica-ink-dark)",
                }}
              >
                {isRTL ? <ChevronLeft className="h-5 w-5" /> : <ChevronRight className="h-5 w-5" />}
              </button>
            )}
          </div>

          {/* Subtle Floor Reflection */}
          <div
            aria-hidden="true"
            className="mx-auto -mt-2 h-6 w-64 rounded-full sm:w-80"
            style={{ background: "var(--clr-motion-velvetica-floor)" }}
          />

          {/* Segmented Horizontal Progress Indicators + Active Look Title + Badge */}
          <div className="mx-auto mt-4 flex max-w-md flex-col items-center gap-3">
            <div className="flex w-full max-w-xs items-center gap-2">
              {looks.map((look, index) => {
                const isCurrent = index === activeIndex;
                return (
                  <button
                    key={look.id}
                    type="button"
                    onClick={() => setActiveIndex(index)}
                    aria-label={look.title}
                    className="h-1 flex-1 overflow-hidden rounded-full transition-opacity"
                    style={{
                      backgroundColor: "var(--clr-motion-velvetica-border-dark)",
                    }}
                  >
                    <span
                      className="block h-full w-full rounded-full transition-opacity duration-300"
                      style={{
                        backgroundColor: "var(--clr-motion-velvetica-white)",
                        opacity: isCurrent ? 1 : 0,
                      }}
                    />
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <AnimatePresence mode="wait">
                <motion.h2
                  key={activeLook?.id}
                  initial={reduceMotion ? false : { opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduceMotion ? undefined : { opacity: 0, y: -4 }}
                  transition={{ duration: 0.2 }}
                  className="text-lg font-medium tracking-wide sm:text-xl"
                >
                  {activeLook?.title}
                </motion.h2>
              </AnimatePresence>

              <span
                className="rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider"
                style={{
                  borderColor: "var(--clr-motion-velvetica-border-dark)",
                  color: "var(--clr-motion-velvetica-muted-dark)",
                }}
              >
                {content.velveticaPiecesBadge}
              </span>
            </div>
          </div>

          {/* 3. Numbered Piece Cards Strip (1, 2, 3) */}
          <div className="mt-8 flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 sm:grid sm:grid-cols-3 sm:overflow-visible">
            {activePieces.map((piece, idx) => {
              const isAdded = addedKey === piece.productId;
              const isRippling = rippleKey === piece.productId;

              return (
                <div
                  key={`${activeLook?.id}_${piece.productId}`}
                  className="relative flex min-w-[260px] snap-start items-center gap-3 rounded-xl border p-3 sm:min-w-0"
                  style={{
                    backgroundColor: "var(--clr-motion-velvetica-card)",
                    borderColor: "var(--clr-motion-velvetica-border-dark)",
                  }}
                >
                  {/* Light-framed studio thumbnail */}
                  <div
                    className="relative h-20 w-16 flex-shrink-0 overflow-hidden rounded-lg"
                    style={{ backgroundColor: "var(--clr-motion-velvetica-surface-light)" }}
                  >
                    <img
                      src={piece.imageUrl}
                      alt={piece.title}
                      className="h-full w-full object-cover object-center"
                      loading="lazy"
                      decoding="async"
                    />
                    <span
                      className="absolute start-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-bold"
                      style={{
                        backgroundColor: "var(--clr-motion-velvetica-bg)",
                        color: "var(--clr-motion-velvetica-white)",
                      }}
                    >
                      {idx + 1}
                    </span>
                  </div>

                  {/* Piece Info */}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{piece.title}</p>
                    <p
                      className="mt-1 text-xs font-semibold tabular-nums"
                      style={{ color: "var(--clr-motion-velvetica-muted-dark)" }}
                    >
                      {formatAmount(piece.priceDzd, currency)}
                    </p>
                  </div>

                  {/* + Quick-Add Trigger with Tactile Ripple */}
                  <motion.button
                    type="button"
                    onClick={() => handleQuickAddPiece(piece)}
                    aria-label={isAdded ? content.velveticaAddedToast : content.velveticaQuickAddAria}
                    title={isAdded ? content.velveticaAddedToast : content.velveticaQuickAddAria}
                    whileTap={reduceMotion ? undefined : { scale: 0.9 }}
                    className={`relative flex h-9 w-9 flex-shrink-0 items-center justify-center overflow-hidden rounded-full border transition-colors ${
                      isAdded
                        ? "bg-white text-black"
                        : "bg-[var(--clr-motion-velvetica-cta-bg)] text-white"
                    }`}
                    style={{
                      borderColor: "var(--clr-motion-velvetica-border-cta)",
                    }}
                  >
                    {isRippling && !reduceMotion && (
                      <motion.span
                        aria-hidden="true"
                        initial={{ scale: 0.2, opacity: 0.6 }}
                        animate={{ scale: 2.2, opacity: 0 }}
                        transition={{ duration: 0.38 }}
                        className="pointer-events-none absolute inset-0 rounded-full"
                        style={{ backgroundColor: "var(--clr-motion-velvetica-white)" }}
                      />
                    )}
                    {isAdded ? <Check className="h-4 w-4" aria-hidden="true" /> : <Plus className="h-4 w-4" aria-hidden="true" />}
                  </motion.button>
                </div>
              );
            })}
          </div>

          {/* 4. Full-Width Add Full Look CTA */}
          <div className="mt-6">
            <motion.button
              type="button"
              onClick={handleOrderFullLook}
              whileTap={reduceMotion ? undefined : { scale: 0.99 }}
              className="flex w-full items-center justify-center gap-2 rounded-xl border px-6 py-4 text-sm font-semibold tracking-wide transition-colors hover:bg-white hover:text-black sm:text-base"
              style={{
                borderColor: "var(--clr-motion-velvetica-border-cta)",
                backgroundColor: "var(--clr-motion-velvetica-cta-bg)",
                color: "var(--clr-motion-velvetica-ink-dark)",
              }}
            >
              <span>{content.velveticaAddFullLook}</span>
              <span aria-hidden="true">—</span>
              <span className="tabular-nums">{formatAmount(activeLookTotal, currency)}</span>
            </motion.button>
          </div>
        </div>
      </div>

      {/* 5. Crisp White Complementary Strip */}
      {data.complementaryStrip.length > 0 && (
        <div
          className="w-full border-t px-4 py-10 sm:px-8 sm:py-14"
          style={{
            backgroundColor: "var(--clr-motion-velvetica-white)",
            borderColor: "var(--clr-motion-velvetica-border-light)",
            color: "var(--clr-motion-velvetica-ink-light)",
          }}
        >
          <div className="mx-auto max-w-6xl">
            <div className="mb-6 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">
                  {content.velveticaComplementaryTitle}
                </h2>
                <p
                  className="mt-1 text-xs sm:text-sm"
                  style={{ color: "var(--clr-motion-velvetica-muted-light)" }}
                >
                  {content.velveticaComplementarySubtitle}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-6">
              {data.complementaryStrip.map((item) => {
                const activeColorIdx = selectedColorMap[item.productId] ?? 0;

                return (
                  <article
                    key={item.productId}
                    className="group flex flex-col overflow-hidden rounded-xl border p-3 transition-shadow hover:shadow-md"
                    style={{
                      backgroundColor: "var(--clr-motion-velvetica-white)",
                      borderColor: "var(--clr-motion-velvetica-border-light)",
                    }}
                  >
                    <div
                      className="aspect-[4/5] w-full overflow-hidden rounded-lg"
                      style={{ backgroundColor: "var(--clr-motion-velvetica-surface-light)" }}
                    >
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
                        loading="lazy"
                        decoding="async"
                      />
                    </div>

                    <div className="mt-3 flex flex-1 flex-col justify-between gap-2">
                      <div>
                        <h3 className="line-clamp-1 text-xs font-medium sm:text-sm">
                          {item.title}
                        </h3>
                        <p
                          className="mt-1 text-xs font-semibold tabular-nums sm:text-sm"
                          style={{ color: "var(--clr-motion-velvetica-ink-light)" }}
                        >
                          {formatAmount(item.priceDzd, currency)}
                        </p>
                      </div>

                      {item.colors.length > 0 && (
                        <div className="flex items-center gap-1.5">
                          {item.colors.map((swatch, cIdx) => {
                            const selected = cIdx === activeColorIdx;
                            return (
                              <button
                                key={`${item.productId}_color_${cIdx}`}
                                type="button"
                                onClick={() =>
                                  setSelectedColorMap((prev) => ({
                                    ...prev,
                                    [item.productId]: cIdx,
                                  }))
                                }
                                aria-label={item.title}
                                className="h-3.5 w-3.5 rounded-full border transition-transform"
                                style={{
                                  backgroundColor: swatch,
                                  borderColor: selected
                                    ? "var(--clr-motion-velvetica-ink-light)"
                                    : "var(--clr-motion-velvetica-border-light)",
                                  transform: selected ? "scale(1.2)" : "scale(1)",
                                }}
                              />
                            );
                          })}
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={() => handleOrderComplementary(item)}
                        className="mt-1 w-full rounded-lg border py-2 text-xs font-semibold transition-colors hover:opacity-85"
                        style={{
                          backgroundColor: "var(--clr-motion-velvetica-bg)",
                          borderColor: "var(--clr-motion-velvetica-bg)",
                          color: "var(--clr-motion-velvetica-white)",
                        }}
                      >
                        {content.velveticaOrderPieceCta}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
