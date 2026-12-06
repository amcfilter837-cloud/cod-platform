import { AnimatePresence, motion, useReducedMotion, type PanInfo } from "framer-motion";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play, Plus, ShoppingBag, Volume2, VolumeX, X } from "lucide-react";
import { formatAmount } from "@/theme/utils/money";
import type { StoreFrontContent } from "@/theme/content/types";

export interface UrbanStudioStorySlide {
  id: string;
  title: string;
  mediaUrl: string;
  taggedProductIds: string[];
  primaryProductId: string;
  priceDzd: number;
  variantId?: string | null;
}

export interface UrbanStudioCurvedApparelItem {
  productId: string;
  title: string;
  priceDzd: number;
  frontImageUrl: string;
  backImageUrl: string;
  sizes: string[];
  variantId?: string | null;
}

export interface UrbanStudioLookPiece {
  productId: string;
  title: string;
  priceDzd: number;
  imageUrl: string;
  sizes: string[];
  variantId?: string | null;
}

export interface UrbanStudioTryLookBundle {
  id: string;
  lookIndex: number;
  pieces: UrbanStudioLookPiece[];
  totalPriceDzd: number;
  bundlePriceDzd: number;
}

export interface UrbanStudioAccessoryItem {
  productId: string;
  title: string;
  priceDzd: number;
  imageUrl: string;
  secondaryImageUrl?: string;
  variantId?: string | null;
}

export interface UrbanStudioFootwearItem {
  index: number;
  indexLabel: string;
  productId: string;
  title: string;
  priceDzd: number;
  imageUrl: string;
  euSizes: string[];
  colorVariants: string[];
  variantId?: string | null;
}

export interface UrbanStudioEditorialData {
  stories: UrbanStudioStorySlide[];
  curvedApparel: UrbanStudioCurvedApparelItem[];
  tryLooks: UrbanStudioTryLookBundle[];
  accessoriesRail: UrbanStudioAccessoryItem[];
  footwearWheel: UrbanStudioFootwearItem[];
}

export interface UrbanStudioStorefrontMotionProps {
  data: UrbanStudioEditorialData;
  content: StoreFrontContent;
  currency?: string;
  isRTL?: boolean;
}

interface OrderSelectionPayload {
  productId: string;
  name: string;
  price: number;
  image?: string;
  variantId?: string | null;
  variantLabel?: string;
  quantity?: number;
}

const pad2 = (n: number): string => String(n).padStart(2, "0");

export default function UrbanStudioStorefrontMotion({
  data,
  content,
  currency = "DZD",
  isRTL = false,
}: UrbanStudioStorefrontMotionProps) {
  const reduceMotion = Boolean(useReducedMotion());

  // ── Order Form Preloading Bridge ─────────────────────────────────────────
  const preloadOrderForm = useCallback(
    (payload: OrderSelectionPayload) => {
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
          new CustomEvent("wocart:urban-studio-select", {
            bubbles: true,
            detail: payload,
          }),
        );

        const target = document.getElementById("order-section") ?? form;
        target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
        window.setTimeout(() => {
          const nameInput = document.getElementById("f-name") as HTMLInputElement | null;
          nameInput?.focus({ preventScroll: true });
        }, 360);
      } else {
        window.location.hash = "#order-section";
      }
    },
    [currency, reduceMotion],
  );

  // ── Product lookup map for Story Tagged Products Drawer ──────────────────
  const productIndex = useMemo(() => {
    const map = new Map<string, { id: string; name: string; price: number; image: string; variantId?: string | null }>();
    for (const s of data.stories) {
      map.set(s.primaryProductId, {
        id: s.primaryProductId,
        name: s.title,
        price: s.priceDzd,
        image: s.mediaUrl,
        variantId: s.variantId,
      });
    }
    for (const a of data.curvedApparel) {
      if (!map.has(a.productId)) {
        map.set(a.productId, { id: a.productId, name: a.title, price: a.priceDzd, image: a.frontImageUrl, variantId: a.variantId });
      }
    }
    for (const acc of data.accessoriesRail) {
      if (!map.has(acc.productId)) {
        map.set(acc.productId, { id: acc.productId, name: acc.title, price: acc.priceDzd, image: acc.imageUrl, variantId: acc.variantId });
      }
    }
    return map;
  }, [data]);

  // ── Section 1: Stories State ─────────────────────────────────────────────
  const [activeStoryIndex, setActiveStoryIndex] = useState<number | null>(null);
  const [storyPaused, setStoryPaused] = useState(false);
  const [storyMuted, setStoryMuted] = useState(true);
  const [storyDrawerOpen, setStoryDrawerOpen] = useState(false);
  const [storyProgress, setStoryProgress] = useState(0);

  const activeStory = activeStoryIndex !== null ? data.stories[activeStoryIndex] ?? null : null;

  useEffect(() => {
    if (activeStoryIndex === null || storyPaused || storyDrawerOpen || reduceMotion) return;
    setStoryProgress(0);
    const start = performance.now();
    const duration = 5000;
    let frame = 0;

    const tick = (now: number) => {
      const pct = Math.min(100, ((now - start) / duration) * 100);
      setStoryProgress(pct);
      if (pct >= 100) {
        if (activeStoryIndex + 1 < data.stories.length) {
          setActiveStoryIndex(activeStoryIndex + 1);
        } else {
          setActiveStoryIndex(null);
        }
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [activeStoryIndex, storyPaused, storyDrawerOpen, reduceMotion, data.stories.length]);

  const stepStory = (delta: number) => {
    if (activeStoryIndex === null) return;
    const next = activeStoryIndex + delta;
    if (next < 0) {
      setActiveStoryIndex(0);
      setStoryProgress(0);
    } else if (next >= data.stories.length) {
      setActiveStoryIndex(null);
    } else {
      setActiveStoryIndex(next);
      setStoryProgress(0);
    }
  };

  // ── Section 2: Curved Apparel Rail + Front|Back Modal State ──────────────
  const [focusedGarmentIndex, setFocusedGarmentIndex] = useState(0);
  const [garmentModalIndex, setGarmentModalIndex] = useState<number | null>(null);
  const [garmentSide, setGarmentSide] = useState<"front" | "back">("front");
  const [garmentSize, setGarmentSize] = useState<string>("M");

  const modalGarment = garmentModalIndex !== null ? data.curvedApparel[garmentModalIndex] ?? null : null;

  const openGarmentModal = (idx: number) => {
    const item = data.curvedApparel[idx];
    if (!item) return;
    setGarmentModalIndex(idx);
    setGarmentSide("front");
    setGarmentSize(item.sizes[1] ?? item.sizes[0] ?? "M");
  };

  const handleGarmentTap = (idx: number) => {
    if (focusedGarmentIndex === idx) {
      openGarmentModal(idx);
    } else {
      setFocusedGarmentIndex(idx);
    }
  };

  // ── Section 3: Try the Look Carousel State ───────────────────────────────
  const [activeLookIndex, setActiveLookIndex] = useState(0);
  const [selectedPieceIds, setSelectedPieceIds] = useState<Record<string, boolean>>({});
  const activeLook = data.tryLooks[activeLookIndex] ?? data.tryLooks[0] ?? null;

  const isPieceSelected = (lookId: string, productId: string) => {
    const key = `${lookId}:${productId}`;
    return selectedPieceIds[key] !== false;
  };

  const toggleLookPiece = (lookId: string, productId: string) => {
    const key = `${lookId}:${productId}`;
    setSelectedPieceIds((prev) => ({
      ...prev,
      [key]: prev[key] === false,
    }));
  };

  const activeLookTotal = useMemo(() => {
    if (!activeLook) return 0;
    return activeLook.pieces.reduce(
      (sum, p) => (isPieceSelected(activeLook.id, p.productId) ? sum + p.priceDzd : sum),
      0,
    );
  }, [activeLook, selectedPieceIds]);

  // ── Section 4: Straight Horizontal Accessories Rail State ────────────────
  const [activeAccessoryIndex, setActiveAccessoryIndex] = useState(0);
  const accessoriesRailRef = useRef<HTMLDivElement | null>(null);

  const handleAccessoryRailScroll = () => {
    const el = accessoriesRailRef.current;
    if (!el || data.accessoriesRail.length === 0) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    if (maxScroll <= 0) return;
    const ratio = Math.abs(el.scrollLeft) / maxScroll;
    const nextIdx = Math.min(
      data.accessoriesRail.length - 1,
      Math.max(0, Math.round(ratio * (data.accessoriesRail.length - 1))),
    );
    setActiveAccessoryIndex(nextIdx);
  };

  const scrollToAccessory = (idx: number) => {
    const clamped = Math.max(0, Math.min(data.accessoriesRail.length - 1, idx));
    setActiveAccessoryIndex(clamped);
    const el = accessoriesRailRef.current;
    if (!el) return;
    const child = el.children[clamped] as HTMLElement | undefined;
    child?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", inline: "center", block: "nearest" });
  };

  // ── Section 5: 3D Sneaker Staircase + Knurled Thumb-Wheel State ──────────
  const [activeShoeIndex, setActiveShoeIndex] = useState(0);
  const [selectedEuSize, setSelectedEuSize] = useState<string>("42");
  const [shoeModalIndex, setShoeModalIndex] = useState<number | null>(null);
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const wheelAccumRef = useRef(0);

  const activeShoe = data.footwearWheel[activeShoeIndex] ?? data.footwearWheel[0] ?? null;
  const modalShoe = shoeModalIndex !== null ? data.footwearWheel[shoeModalIndex] ?? null : null;

  const handleWheelPan = (_event: PointerEvent | MouseEvent | TouchEvent, info: PanInfo) => {
    if (data.footwearWheel.length <= 1) return;
    const dir = isRTL ? -1 : 1;
    wheelAccumRef.current += info.delta.x * dir;
    const stepThreshold = 34;
    if (Math.abs(wheelAccumRef.current) >= stepThreshold) {
      const steps = Math.trunc(wheelAccumRef.current / stepThreshold);
      wheelAccumRef.current -= steps * stepThreshold;
      setActiveShoeIndex((prev) => {
        const len = data.footwearWheel.length;
        return (((prev + steps) % len) + len) % len;
      });
    }
  };

  // ── Section 6: Campaign Lookbook Strip State ─────────────────────────────
  const [campaignSlide, setCampaignSlide] = useState(0);
  const campaignSlides = useMemo(() => {
    const firstImg = data.curvedApparel[0]?.frontImageUrl ?? data.stories[0]?.mediaUrl ?? "";
    const secondImg = data.footwearWheel[0]?.imageUrl ?? data.accessoriesRail[0]?.imageUrl ?? firstImg;
    return [firstImg, secondImg].filter(Boolean);
  }, [data]);

  const springTransition = reduceMotion
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: 320, damping: 28 };

  return (
    <div className="urban-studio-root w-full" dir={isRTL ? "rtl" : "ltr"}>
      {/* ── Section 1: Instagram-Style Shoppable Story Bubbles ───────────── */}
      {data.stories.length > 0 && (
        <section className="urban-section" aria-label={content.urbanStudioStoriesTitle}>
          <div className="urban-section-head">
            <h2 className="urban-section-title">{content.urbanStudioStoriesTitle}</h2>
            <span className="urban-counter">{pad2(data.stories.length)}</span>
          </div>
          <div className="urban-stories-row" role="list">
            {data.stories.map((story, idx) => (
              <button
                key={story.id}
                type="button"
                role="listitem"
                className="urban-story-bubble"
                onClick={() => {
                  setActiveStoryIndex(idx);
                  setStoryPaused(false);
                  setStoryDrawerOpen(false);
                }}
              >
                <span className="urban-story-ring">
                  <span className="urban-story-avatar">
                    <img src={story.mediaUrl} alt={story.title} loading="lazy" decoding="async" />
                  </span>
                </span>
                <span className="urban-story-caption">{story.title}</span>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* ── Section 2: Curved Cable Clothing Rail ────────────────────────── */}
      {data.curvedApparel.length > 0 && (
        <section className="urban-section" aria-label={content.urbanStudioCurvedRailTitle}>
          <div className="urban-section-head">
            <h2 className="urban-section-title">{content.urbanStudioCurvedRailTitle}</h2>
            <span className="urban-hint">{content.urbanStudioTapToRotateHint}</span>
          </div>

          <div className="urban-curved-stage">
            <svg className="urban-catenary-wire" viewBox="0 0 1000 90" preserveAspectRatio="none" aria-hidden="true">
              <path d="M 0,14 Q 500,82 1000,14" fill="none" stroke="currentColor" strokeWidth="2.5" />
            </svg>

            <div className="urban-rail-track">
              {data.curvedApparel.map((item, idx) => {
                const isFocused = idx === focusedGarmentIndex;
                const midpoint = (data.curvedApparel.length - 1) / 2;
                const norm = midpoint > 0 ? (idx - midpoint) / midpoint : 0;
                const sagY = Math.round((1 - norm * norm) * 26);

                return (
                  <motion.button
                    key={item.productId}
                    type="button"
                    className={`urban-garment-hanger ${isFocused ? "is-focused" : ""}`}
                    style={{ marginTop: `${sagY}px` }}
                    animate={
                      reduceMotion
                        ? undefined
                        : {
                            scale: isFocused ? 1.04 : 0.94,
                            rotateY: isFocused ? 0 : isRTL ? 14 : -14,
                          }
                    }
                    transition={springTransition}
                    onClick={() => handleGarmentTap(idx)}
                  >
                    <span className="urban-hanger-hook" aria-hidden="true" />
                    <span className="urban-hanger-wood" aria-hidden="true" />
                    <span className="urban-garment-frame">
                      <img src={item.frontImageUrl} alt={item.title} loading="lazy" decoding="async" />
                    </span>
                    <span className="urban-paper-tag">
                      <span className="urban-paper-tag-title">{item.title}</span>
                      <span className="urban-paper-tag-price">{formatAmount(item.priceDzd, currency)}</span>
                    </span>
                  </motion.button>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ── Section 3: Try the Look Multi-Piece Outfit Carousel ──────────── */}
      {data.tryLooks.length > 0 && activeLook && (
        <section className="urban-section" aria-label={content.urbanStudioTryLookTitle}>
          <div className="urban-section-head">
            <h2 className="urban-section-title">{content.urbanStudioTryLookTitle}</h2>
            <span className="urban-counter">
              {content.urbanStudioLookLabel} {pad2(activeLookIndex + 1)} / {pad2(data.tryLooks.length)}
            </span>
          </div>

          <div className="urban-look-carousel">
            <div className="urban-look-stage">
              <div className="urban-look-hero-grid">
                {activeLook.pieces.map((piece, idx) => (
                  <motion.div
                    key={piece.productId}
                    className={`urban-look-visual ${idx === 0 ? "is-main" : ""}`}
                    initial={reduceMotion ? false : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={springTransition}
                  >
                    <img src={piece.imageUrl} alt={piece.title} loading="lazy" decoding="async" />
                    {idx === 0 && (
                      <span className="urban-look-badge">
                        {activeLook.pieces.length} {content.urbanStudioPiecesLabel}
                      </span>
                    )}
                  </motion.div>
                ))}
              </div>

              <div className="urban-look-pagination" role="tablist" aria-label={content.urbanStudioTryLookTitle}>
                {data.tryLooks.map((look, idx) => (
                  <button
                    key={look.id}
                    type="button"
                    role="tab"
                    aria-selected={idx === activeLookIndex}
                    aria-label={`${content.urbanStudioLookLabel} ${pad2(idx + 1)}`}
                    className={`urban-look-bar ${idx === activeLookIndex ? "is-active" : ""}`}
                    onClick={() => setActiveLookIndex(idx)}
                  />
                ))}
              </div>
            </div>

            <div className="urban-look-pieces-list">
              {activeLook.pieces.map((piece) => {
                const selected = isPieceSelected(activeLook.id, piece.productId);
                return (
                  <div key={piece.productId} className={`urban-piece-row ${selected ? "is-selected" : ""}`}>
                    <img src={piece.imageUrl} alt={piece.title} loading="lazy" decoding="async" />
                    <div className="urban-piece-meta">
                      <span className="urban-piece-name">{piece.title}</span>
                      <span className="urban-piece-price">{formatAmount(piece.priceDzd, currency)}</span>
                    </div>
                    <button
                      type="button"
                      className={`urban-piece-add ${selected ? "is-active" : ""}`}
                      aria-pressed={selected}
                      aria-label={selected ? `${piece.title} — ${content.urbanStudioAddedBadge}` : piece.title}
                      onClick={() => toggleLookPiece(activeLook.id, piece.productId)}
                    >
                      <Plus size={16} />
                    </button>
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              className="urban-solid-cta"
              onClick={() => {
                const chosen = activeLook.pieces.filter((p) => isPieceSelected(activeLook.id, p.productId));
                const list = chosen.length > 0 ? chosen : activeLook.pieces;
                const primary = list[0];
                if (!primary) return;
                preloadOrderForm({
                  productId: primary.productId,
                  name: `${content.urbanStudioLookLabel} ${pad2(activeLook.lookIndex)} (${list.length} ${content.urbanStudioPiecesLabel})`,
                  price: list.reduce((s, p) => s + p.priceDzd, 0),
                  image: primary.imageUrl,
                  variantId: primary.variantId,
                  variantLabel: list.map((p) => p.title).join(" + "),
                  quantity: list.length,
                });
              }}
            >
              {content.urbanStudioOrderFullLookCta} — {formatAmount(activeLookTotal || activeLook.totalPriceDzd, currency)}
            </button>
          </div>
        </section>
      )}

      {/* ── Section 4: Straight Horizontal Bags & Accessories Rail ───────── */}
      {data.accessoriesRail.length > 0 && (
        <section className="urban-section urban-accessories-surface" aria-label={content.urbanStudioAccessoriesTitle}>
          <div className="urban-section-head">
            <h2 className="urban-section-title">{content.urbanStudioAccessoriesTitle}</h2>
            <span className="urban-counter">
              {pad2(activeAccessoryIndex + 1)} / {pad2(data.accessoriesRail.length)}
            </span>
          </div>

          <div className="urban-steel-rod-wrap">
            <div className="urban-steel-rod" aria-hidden="true" />
            <div
              ref={accessoriesRailRef}
              className="urban-accessories-track"
              onScroll={handleAccessoryRailScroll}
            >
              {data.accessoriesRail.map((acc, idx) => (
                <motion.button
                  key={acc.productId}
                  type="button"
                  className={`urban-accessory-card ${idx === activeAccessoryIndex ? "is-active" : ""}`}
                  whileHover={reduceMotion ? undefined : { y: -4 }}
                  transition={springTransition}
                  onClick={() => {
                    setActiveAccessoryIndex(idx);
                    preloadOrderForm({
                      productId: acc.productId,
                      name: acc.title,
                      price: acc.priceDzd,
                      image: acc.imageUrl,
                      variantId: acc.variantId,
                    });
                  }}
                >
                  <span className="urban-s-hook" aria-hidden="true" />
                  <span className="urban-accessory-img">
                    <img src={acc.imageUrl} alt={acc.title} loading="lazy" decoding="async" />
                  </span>
                  <span className="urban-accessory-title">{acc.title}</span>
                  <span className="urban-accessory-price">{formatAmount(acc.priceDzd, currency)}</span>
                </motion.button>
              ))}
            </div>
          </div>

          <div className="urban-accessories-footer">
            <div className="urban-pill-dots" role="tablist" aria-label={content.urbanStudioAccessoriesTitle}>
              {data.accessoriesRail.map((acc, idx) => (
                <button
                  key={acc.productId}
                  type="button"
                  role="tab"
                  aria-selected={idx === activeAccessoryIndex}
                  aria-label={acc.title}
                  className={`urban-pill-dot ${idx === activeAccessoryIndex ? "is-active" : ""}`}
                  onClick={() => scrollToAccessory(idx)}
                />
              ))}
            </div>

            <button
              type="button"
              className="urban-outline-cta"
              onClick={() => {
                const current = data.accessoriesRail[activeAccessoryIndex] ?? data.accessoriesRail[0];
                if (!current) return;
                preloadOrderForm({
                  productId: current.productId,
                  name: current.title,
                  price: current.priceDzd,
                  image: current.imageUrl,
                  variantId: current.variantId,
                });
              }}
            >
              {content.urbanStudioShopCollectionCta}
            </button>
          </div>
        </section>
      )}

      {/* ── Section 5: Diagonal 3D Sneaker Staircase + Knurled Thumb-Wheel ─ */}
      {data.footwearWheel.length > 0 && activeShoe && (
        <section className="urban-section" aria-label={content.urbanStudioFootwearTitle}>
          <div className="urban-section-head">
            <h2 className="urban-section-title">{content.urbanStudioFootwearTitle}</h2>
            <span className="urban-counter">
              {activeShoe.indexLabel} / {pad2(data.footwearWheel.length)}
            </span>
          </div>

          <div className="urban-staircase-stage">
            <div className="urban-staircase-steps">
              {data.footwearWheel.map((shoe, idx) => {
                const offset = idx - activeShoeIndex;
                const isActive = idx === activeShoeIndex;
                const absOffset = Math.abs(offset);
                return (
                  <motion.button
                    key={shoe.productId}
                    type="button"
                    className={`urban-stair-shoe ${isActive ? "is-active" : ""}`}
                    animate={
                      reduceMotion
                        ? undefined
                        : {
                            x: (isRTL ? -1 : 1) * offset * 52,
                            y: -offset * 22,
                            scale: isActive ? 1.08 : Math.max(0.72, 1 - absOffset * 0.12),
                            opacity: absOffset > 3 ? 0 : Math.max(0.45, 1 - absOffset * 0.2),
                          }
                    }
                    style={{ zIndex: 10 - absOffset }}
                    transition={springTransition}
                    onClick={() => {
                      if (isActive) {
                        setShoeModalIndex(idx);
                        setSelectedColorIdx(0);
                        setSelectedEuSize(shoe.euSizes[2] ?? shoe.euSizes[0] ?? "42");
                      } else {
                        setActiveShoeIndex(idx);
                      }
                    }}
                  >
                    <img src={shoe.imageUrl} alt={shoe.title} loading="lazy" decoding="async" />
                    {isActive && <span className="urban-shoe-index-tag">{shoe.indexLabel}</span>}
                  </motion.button>
                );
              })}
            </div>

            <div className="urban-shoe-meta-panel">
              <div className="urban-shoe-title-row">
                <h3 className="urban-shoe-name">{activeShoe.title}</h3>
                <span className="urban-shoe-price">{formatAmount(activeShoe.priceDzd, currency)}</span>
              </div>

              <div className="urban-eu-grid" role="group" aria-label={content.urbanStudioEuSizeLabel}>
                {activeShoe.euSizes.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    className={`urban-eu-pill ${selectedEuSize === sz ? "is-active" : ""}`}
                    onClick={() => setSelectedEuSize(sz)}
                  >
                    {sz}
                  </button>
                ))}
              </div>

              <div className="urban-wheel-wrap">
                <span className="urban-wheel-label">{content.urbanStudioDragWheelHint}</span>
                <motion.div
                  className="urban-knurled-wheel"
                  role="slider"
                  tabIndex={0}
                  aria-label={content.urbanStudioDragWheelHint}
                  aria-valuemin={1}
                  aria-valuemax={data.footwearWheel.length}
                  aria-valuenow={activeShoeIndex + 1}
                  onPan={handleWheelPan}
                  onKeyDown={(e) => {
                    if (e.key === "ArrowRight") setActiveShoeIndex((p) => (p + 1) % data.footwearWheel.length);
                    if (e.key === "ArrowLeft")
                      setActiveShoeIndex((p) => (p - 1 + data.footwearWheel.length) % data.footwearWheel.length);
                  }}
                >
                  <span className="urban-wheel-ridge" aria-hidden="true" />
                  <span className="urban-wheel-readout">
                    {activeShoe.indexLabel} — {pad2(data.footwearWheel.length)}
                  </span>
                </motion.div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ── Section 6: Bold Editorial Manifesto & Campaign Lookbook Strip ── */}
      <section className="urban-section urban-manifesto-section" aria-label={content.urbanStudioCampaignBannerTitle}>
        <p className="urban-manifesto-headline">{content.urbanStudioManifestoHeadline}</p>

        <div className="urban-campaign-banner">
          <div className="urban-campaign-banner-text">
            <span className="urban-campaign-eyebrow">{content.urbanStudioCampaignBannerTitle}</span>
            <span className="urban-campaign-counter">
              {pad2(campaignSlide + 1)} / {pad2(Math.max(1, campaignSlides.length))}
            </span>
          </div>
          <button
            type="button"
            className="urban-campaign-cta"
            onClick={() => {
              const target = document.getElementById("order-section");
              target?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
            }}
          >
            {content.urbanStudioCampaignBannerCta}
          </button>
        </div>

        {campaignSlides.length > 0 && (
          <div className="urban-lookbook-strip">
            <img
              src={campaignSlides[campaignSlide] ?? campaignSlides[0]}
              alt={content.urbanStudioLookbookHeadline}
              loading="lazy"
              decoding="async"
            />
            <div className="urban-lookbook-overlay">
              <p className="urban-lookbook-title">{content.urbanStudioLookbookHeadline}</p>
              {campaignSlides.length > 1 && (
                <div className="urban-lookbook-controls">
                  <button
                    type="button"
                    aria-label={content.urbanStudioPrevAria}
                    onClick={() => setCampaignSlide((p) => (p - 1 + campaignSlides.length) % campaignSlides.length)}
                  >
                    {isRTL ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
                  </button>
                  <button
                    type="button"
                    aria-label={content.urbanStudioNextAria}
                    onClick={() => setCampaignSlide((p) => (p + 1) % campaignSlides.length)}
                  >
                    {isRTL ? <ChevronLeft size={18} /> : <ChevronRight size={18} />}
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </section>

      {/* ── Modal 1: 9:16 Vertical Story Viewer + Tagged Products Drawer ─── */}
      <AnimatePresence>
        {activeStory && activeStoryIndex !== null && (
          <motion.div
            className="urban-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-label={activeStory.title}
          >
            <div className="urban-story-viewer">
              <div className="urban-story-progress-row">
                {data.stories.map((s, idx) => {
                  const widthPct = idx < activeStoryIndex ? 100 : idx === activeStoryIndex ? storyProgress : 0;
                  return (
                    <div key={s.id} className="urban-story-progress-track">
                      <div className="urban-story-progress-fill" style={{ width: `${widthPct}%` }} />
                    </div>
                  );
                })}
              </div>

              <div className="urban-story-controls">
                <span className="urban-story-viewer-title">{activeStory.title}</span>
                <div className="urban-story-ctrl-btns">
                  <button
                    type="button"
                    aria-label={storyPaused ? content.urbanStudioResumeAria : content.urbanStudioPauseAria}
                    onClick={() => setStoryPaused((p) => !p)}
                  >
                    {storyPaused ? <Play size={16} /> : <Pause size={16} />}
                  </button>
                  <button
                    type="button"
                    aria-label={storyMuted ? content.urbanStudioUnmuteAria : content.urbanStudioMuteAria}
                    onClick={() => setStoryMuted((m) => !m)}
                  >
                    {storyMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
                  </button>
                  <button
                    type="button"
                    aria-label={content.urbanStudioCloseAria}
                    onClick={() => setActiveStoryIndex(null)}
                  >
                    <X size={18} />
                  </button>
                </div>
              </div>

              <img src={activeStory.mediaUrl} alt={activeStory.title} className="urban-story-media" />

              <button
                type="button"
                className="urban-story-tap-zone is-start"
                aria-label={content.urbanStudioPrevAria}
                onClick={() => stepStory(-1)}
              />
              <button
                type="button"
                className="urban-story-tap-zone is-end"
                aria-label={content.urbanStudioNextAria}
                onClick={() => stepStory(1)}
              />

              <button
                type="button"
                className="urban-story-bag-btn"
                aria-label={content.urbanStudioTaggedProducts}
                onClick={() => setStoryDrawerOpen((o) => !o)}
              >
                <ShoppingBag size={18} />
                <span>{content.urbanStudioTaggedProducts}</span>
              </button>

              <AnimatePresence>
                {storyDrawerOpen && (
                  <motion.div
                    className="urban-story-drawer"
                    initial={{ y: 40, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: 40, opacity: 0 }}
                  >
                    <div className="urban-story-drawer-head">
                      <span>{content.urbanStudioTaggedProducts}</span>
                      <button
                        type="button"
                        aria-label={content.urbanStudioCloseAria}
                        onClick={() => setStoryDrawerOpen(false)}
                      >
                        <X size={16} />
                      </button>
                    </div>
                    <div className="urban-story-drawer-list">
                      {activeStory.taggedProductIds.map((pid) => {
                        const prod = productIndex.get(pid);
                        if (!prod) return null;
                        return (
                          <div key={pid} className="urban-drawer-item">
                            <img src={prod.image} alt={prod.name} />
                            <div className="urban-drawer-meta">
                              <span className="urban-drawer-name">{prod.name}</span>
                              <span className="urban-drawer-price">{formatAmount(prod.price, currency)}</span>
                            </div>
                            <button
                              type="button"
                              className="urban-drawer-order-btn"
                              onClick={() => {
                                setActiveStoryIndex(null);
                                preloadOrderForm({
                                  productId: prod.id,
                                  name: prod.name,
                                  price: prod.price,
                                  image: prod.image,
                                  variantId: prod.variantId,
                                });
                              }}
                            >
                              {content.urbanStudioOrderNowCta}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Modal 2: Focused Front | Back Garment Modal ─────────────────── */}
      <AnimatePresence>
        {modalGarment && garmentModalIndex !== null && (
          <motion.div
            className="urban-white-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-label={modalGarment.title}
          >
            <div className="urban-white-modal-head">
              <span className="urban-counter">
                {pad2(garmentModalIndex + 1)} / {pad2(data.curvedApparel.length)}
              </span>
              <button
                type="button"
                className="urban-modal-close-btn"
                aria-label={content.urbanStudioCloseAria}
                onClick={() => setGarmentModalIndex(null)}
              >
                <X size={20} />
              </button>
            </div>

            <div className="urban-white-modal-body">
              <div className="urban-flip-tabs" role="tablist">
                <button
                  type="button"
                  role="tab"
                  aria-selected={garmentSide === "front"}
                  className={garmentSide === "front" ? "is-active" : ""}
                  onClick={() => setGarmentSide("front")}
                >
                  {content.urbanStudioFrontTab}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={garmentSide === "back"}
                  className={garmentSide === "back" ? "is-active" : ""}
                  onClick={() => setGarmentSide("back")}
                >
                  {content.urbanStudioBackTab}
                </button>
              </div>

              <motion.div
                key={`${modalGarment.productId}-${garmentSide}`}
                className="urban-modal-garment-stage"
                initial={reduceMotion ? false : { opacity: 0, rotateY: garmentSide === "back" ? 24 : -24 }}
                animate={{ opacity: 1, rotateY: 0 }}
                transition={springTransition}
              >
                <img
                  src={garmentSide === "front" ? modalGarment.frontImageUrl : modalGarment.backImageUrl}
                  alt={modalGarment.title}
                />
              </motion.div>

              <div className="urban-modal-details">
                <div className="urban-modal-title-row">
                  <h3>{modalGarment.title}</h3>
                  <span>{formatAmount(modalGarment.priceDzd, currency)}</span>
                </div>

                <div className="urban-size-row">
                  <span className="urban-size-heading">{content.urbanStudioSizeLabel}</span>
                  <div className="urban-circle-sizes">
                    {modalGarment.sizes.map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        className={`urban-circle-size ${garmentSize === sz ? "is-active" : ""}`}
                        onClick={() => setGarmentSize(sz)}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  className="urban-solid-cta"
                  onClick={() => {
                    setGarmentModalIndex(null);
                    preloadOrderForm({
                      productId: modalGarment.productId,
                      name: modalGarment.title,
                      price: modalGarment.priceDzd,
                      image: modalGarment.frontImageUrl,
                      variantId: modalGarment.variantId,
                      variantLabel: `${garmentSize} (${garmentSide === "front" ? content.urbanStudioFrontTab : content.urbanStudioBackTab})`,
                    });
                  }}
                >
                  {content.urbanStudioOrderCodCta}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Modal 3: Focused Sneaker Colorway Modal ─────────────────────── */}
      <AnimatePresence>
        {modalShoe && shoeModalIndex !== null && (
          <motion.div
            className="urban-white-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-label={modalShoe.title}
          >
            <div className="urban-white-modal-head">
              <div className="urban-shoe-modal-nav">
                <button
                  type="button"
                  aria-label={content.urbanStudioPrevAria}
                  onClick={() =>
                    setShoeModalIndex((shoeModalIndex - 1 + data.footwearWheel.length) % data.footwearWheel.length)
                  }
                >
                  {isRTL ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
                </button>
                <span className="urban-counter">
                  {pad2(shoeModalIndex + 1)} / {pad2(data.footwearWheel.length)}
                </span>
                <button
                  type="button"
                  aria-label={content.urbanStudioNextAria}
                  onClick={() => setShoeModalIndex((shoeModalIndex + 1) % data.footwearWheel.length)}
                >
                  {isRTL ? <ChevronLeft size={18} /> : <ChevronRight size={18} />}
                </button>
              </div>
              <button
                type="button"
                className="urban-modal-close-btn"
                aria-label={content.urbanStudioCloseAria}
                onClick={() => setShoeModalIndex(null)}
              >
                <X size={20} />
              </button>
            </div>

            <div className="urban-white-modal-body">
              <div className="urban-modal-garment-stage">
                <img src={modalShoe.imageUrl} alt={modalShoe.title} />
              </div>

              <div className="urban-modal-details">
                <div className="urban-modal-title-row">
                  <h3>{modalShoe.title}</h3>
                  <span>{formatAmount(modalShoe.priceDzd, currency)}</span>
                </div>

                <div className="urban-size-row">
                  <span className="urban-size-heading">{content.urbanStudioColorwayLabel}</span>
                  <div className="urban-colorway-row">
                    {modalShoe.colorVariants.map((swatch, idx) => (
                      <button
                        key={`${swatch}-${idx}`}
                        type="button"
                        aria-label={`${content.urbanStudioColorwayLabel} ${idx + 1}`}
                        className={`urban-colorway-thumb ${selectedColorIdx === idx ? "is-active" : ""}`}
                        style={{ "--swatch": swatch } as React.CSSProperties}
                        onClick={() => setSelectedColorIdx(idx)}
                      />
                    ))}
                  </div>
                </div>

                <div className="urban-size-row">
                  <span className="urban-size-heading">{content.urbanStudioEuSizeLabel}</span>
                  <div className="urban-eu-grid">
                    {modalShoe.euSizes.map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        className={`urban-eu-pill ${selectedEuSize === sz ? "is-active" : ""}`}
                        onClick={() => setSelectedEuSize(sz)}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  className="urban-solid-cta"
                  onClick={() => {
                    setShoeModalIndex(null);
                    preloadOrderForm({
                      productId: modalShoe.productId,
                      name: modalShoe.title,
                      price: modalShoe.priceDzd,
                      image: modalShoe.imageUrl,
                      variantId: modalShoe.variantId,
                      variantLabel: `EU ${selectedEuSize}`,
                    });
                  }}
                >
                  {content.urbanStudioOrderNowCta}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        .urban-studio-root {
          background: var(--clr-motion-urban-bg);
          color: var(--clr-motion-urban-ink);
          display: grid;
          gap: 3rem;
          padding-block: 1.5rem 3rem;
        }
        .urban-section {
          width: min(76rem, 100%);
          margin-inline: auto;
          padding-inline: 1rem;
        }
        .urban-accessories-surface {
          background: var(--clr-motion-urban-surface);
          border-radius: var(--radius-card);
          padding-block: 2rem;
        }
        .urban-section-head {
          display: flex;
          align-items: baseline;
          justify-content: space-between;
          gap: 1rem;
          margin-bottom: 1.25rem;
          flex-wrap: wrap;
        }
        .urban-section-title {
          font-size: var(--text-xl);
          font-weight: 900;
          letter-spacing: -0.02em;
          margin: 0;
        }
        .urban-counter,
        .urban-hint {
          font-size: var(--text-xs);
          font-weight: 700;
          color: var(--clr-motion-urban-muted);
          letter-spacing: 0.08em;
        }
        .urban-stories-row {
          display: flex;
          gap: 1rem;
          overflow-x: auto;
          padding-bottom: 0.5rem;
          scrollbar-width: none;
        }
        .urban-stories-row::-webkit-scrollbar {
          display: none;
        }
        .urban-story-bubble {
          flex: 0 0 auto;
          width: 5.25rem;
          display: grid;
          justify-items: center;
          gap: 0.45rem;
          background: transparent;
          border: 0;
          padding: 0;
          cursor: pointer;
          color: inherit;
        }
        .urban-story-ring {
          width: 4.5rem;
          height: 4.5rem;
          padding: 3px;
          border-radius: var(--radius-round);
          background: var(--clr-motion-urban-ring-grad);
          display: grid;
          place-items: center;
        }
        .urban-story-avatar {
          width: 100%;
          height: 100%;
          border-radius: var(--radius-round);
          background: var(--clr-motion-urban-bg);
          padding: 2px;
          overflow: hidden;
        }
        .urban-story-avatar img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          border-radius: var(--radius-round);
        }
        .urban-story-caption {
          font-size: var(--text-xs);
          font-weight: 600;
          max-width: 100%;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .urban-curved-stage {
          position: relative;
          overflow-x: auto;
          padding-top: 1.5rem;
          padding-bottom: 1rem;
          scrollbar-width: none;
        }
        .urban-curved-stage::-webkit-scrollbar {
          display: none;
        }
        .urban-catenary-wire {
          position: absolute;
          inset-inline: 0;
          top: 0;
          width: 100%;
          min-width: 44rem;
          height: 4.5rem;
          color: var(--clr-motion-urban-steel-dark);
          pointer-events: none;
        }
        .urban-rail-track {
          display: flex;
          align-items: flex-start;
          gap: 1.25rem;
          min-width: 44rem;
          padding-inline: 0.5rem;
        }
        .urban-garment-hanger {
          flex: 0 0 11.5rem;
          display: grid;
          justify-items: center;
          background: transparent;
          border: 0;
          padding: 0;
          cursor: pointer;
          color: inherit;
          transform-style: preserve-3d;
        }
        .urban-hanger-hook {
          width: 0.65rem;
          height: 0.85rem;
          border: 2px solid var(--clr-motion-urban-steel-dark);
          border-bottom: 0;
          border-radius: var(--radius-pill);
        }
        .urban-hanger-wood {
          width: 5.5rem;
          height: 0.45rem;
          border-radius: var(--radius-pill);
          background: var(--clr-motion-urban-wood);
          margin-bottom: 0.25rem;
        }
        .urban-garment-frame {
          width: 100%;
          aspect-ratio: 3 / 4;
          border-radius: var(--radius-card);
          background: var(--clr-motion-urban-surface);
          overflow: hidden;
          border: 1px solid var(--clr-motion-urban-border);
        }
        .urban-garment-hanger.is-focused .urban-garment-frame {
          border-color: var(--clr-motion-urban-ink);
          box-shadow: var(--shadow-lg);
        }
        .urban-garment-frame img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .urban-paper-tag {
          margin-top: 0.5rem;
          padding: 0.4rem 0.65rem;
          background: var(--clr-motion-urban-paper);
          border: 1px solid var(--clr-motion-urban-border);
          border-radius: var(--radius-input);
          display: grid;
          gap: 0.15rem;
          width: 90%;
          text-align: start;
        }
        .urban-paper-tag-title {
          font-size: var(--text-xs);
          font-weight: 700;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .urban-paper-tag-price {
          font-size: var(--text-xs);
          font-weight: 800;
          color: var(--clr-motion-urban-muted);
        }
        .urban-look-carousel {
          display: grid;
          gap: 1.25rem;
        }
        .urban-look-stage {
          display: grid;
          gap: 0.85rem;
        }
        .urban-look-hero-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 0.75rem;
        }
        .urban-look-visual {
          position: relative;
          aspect-ratio: 3 / 4;
          border-radius: var(--radius-card);
          overflow: hidden;
          background: var(--clr-motion-urban-surface);
        }
        .urban-look-visual img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .urban-look-badge {
          position: absolute;
          inset-inline-start: 0.75rem;
          bottom: 0.75rem;
          padding: 0.3rem 0.65rem;
          border-radius: var(--radius-pill);
          background: var(--clr-motion-urban-ink);
          color: var(--clr-motion-urban-bg);
          font-size: var(--text-xs);
          font-weight: 800;
        }
        .urban-look-pagination {
          display: flex;
          gap: 0.45rem;
        }
        .urban-look-bar {
          flex: 1;
          height: 3px;
          border: 0;
          border-radius: var(--radius-pill);
          background: var(--clr-motion-urban-border);
          cursor: pointer;
          padding: 0;
        }
        .urban-look-bar.is-active {
          background: var(--clr-motion-urban-ink);
        }
        .urban-look-pieces-list {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));
          gap: 0.75rem;
        }
        .urban-piece-row {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.65rem;
          border-radius: var(--radius-card);
          border: 1px solid var(--clr-motion-urban-border);
          background: var(--clr-motion-urban-bg);
        }
        .urban-piece-row.is-selected {
          border-color: var(--clr-motion-urban-ink);
        }
        .urban-piece-row img {
          width: 3.25rem;
          height: 3.75rem;
          object-fit: cover;
          border-radius: var(--radius-input);
          flex-shrink: 0;
        }
        .urban-piece-meta {
          flex: 1;
          min-width: 0;
          display: grid;
          gap: 0.2rem;
        }
        .urban-piece-name {
          font-size: var(--text-sm);
          font-weight: 700;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .urban-piece-price {
          font-size: var(--text-xs);
          font-weight: 700;
          color: var(--clr-motion-urban-muted);
        }
        .urban-piece-add {
          width: 2.1rem;
          height: 2.1rem;
          border-radius: var(--radius-round);
          border: 1px solid var(--clr-motion-urban-border);
          background: var(--clr-motion-urban-bg);
          color: var(--clr-motion-urban-ink);
          display: grid;
          place-items: center;
          cursor: pointer;
        }
        .urban-piece-add.is-active {
          background: var(--clr-motion-urban-ink);
          color: var(--clr-motion-urban-bg);
          border-color: var(--clr-motion-urban-ink);
        }
        .urban-solid-cta {
          width: 100%;
          padding: 1rem 1.5rem;
          border: 0;
          border-radius: var(--radius-pill);
          background: var(--clr-motion-urban-ink);
          color: var(--clr-motion-urban-bg);
          font-size: var(--text-sm);
          font-weight: 800;
          cursor: pointer;
        }
        .urban-outline-cta {
          padding: 0.75rem 1.5rem;
          border-radius: var(--radius-pill);
          border: 1px solid var(--clr-motion-urban-ink);
          background: transparent;
          color: var(--clr-motion-urban-ink);
          font-size: var(--text-sm);
          font-weight: 800;
          cursor: pointer;
        }
        .urban-steel-rod-wrap {
          position: relative;
          padding-top: 1.25rem;
        }
        .urban-steel-rod {
          height: 0.4rem;
          border-radius: var(--radius-pill);
          background: var(--clr-motion-urban-steel-grad);
          margin-bottom: 0.75rem;
        }
        .urban-accessories-track {
          display: flex;
          gap: 1rem;
          overflow-x: auto;
          scroll-snap-type: x mandatory;
          padding-bottom: 0.75rem;
          scrollbar-width: none;
        }
        .urban-accessories-track::-webkit-scrollbar {
          display: none;
        }
        .urban-accessory-card {
          flex: 0 0 11rem;
          scroll-snap-align: center;
          display: grid;
          justify-items: center;
          gap: 0.4rem;
          background: transparent;
          border: 0;
          padding: 0;
          cursor: pointer;
          color: inherit;
        }
        .urban-s-hook {
          width: 0.55rem;
          height: 1rem;
          border: 2px solid var(--clr-motion-urban-steel-dark);
          border-radius: var(--radius-pill);
        }
        .urban-accessory-img {
          width: 100%;
          aspect-ratio: 1 / 1;
          border-radius: var(--radius-card);
          background: var(--clr-motion-urban-bg);
          overflow: hidden;
          border: 1px solid var(--clr-motion-urban-border);
        }
        .urban-accessory-card.is-active .urban-accessory-img {
          border-color: var(--clr-motion-urban-ink);
        }
        .urban-accessory-img img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .urban-accessory-title {
          font-size: var(--text-xs);
          font-weight: 700;
          max-width: 100%;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .urban-accessory-price {
          font-size: var(--text-xs);
          font-weight: 800;
          color: var(--clr-motion-urban-muted);
        }
        .urban-accessories-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 1rem;
          margin-top: 1rem;
          flex-wrap: wrap;
        }
        .urban-pill-dots {
          display: flex;
          gap: 0.35rem;
          align-items: center;
        }
        .urban-pill-dot {
          width: 0.5rem;
          height: 0.5rem;
          border-radius: var(--radius-pill);
          border: 0;
          padding: 0;
          background: var(--clr-motion-urban-border);
          cursor: pointer;
        }
        .urban-pill-dot.is-active {
          width: 1.75rem;
          background: var(--clr-motion-urban-ink);
        }
        .urban-staircase-stage {
          display: grid;
          gap: 1.5rem;
          padding: 1.5rem;
          border-radius: var(--radius-card);
          background: var(--clr-motion-urban-surface);
        }
        .urban-staircase-steps {
          position: relative;
          height: 18rem;
          display: grid;
          place-items: center;
          overflow: hidden;
        }
        .urban-stair-shoe {
          position: absolute;
          width: 11rem;
          aspect-ratio: 1 / 1;
          border-radius: var(--radius-card);
          background: var(--clr-motion-urban-bg);
          border: 1px solid var(--clr-motion-urban-border);
          padding: 0.5rem;
          cursor: pointer;
          display: grid;
          place-items: center;
        }
        .urban-stair-shoe.is-active {
          border-color: var(--clr-motion-urban-ink);
          box-shadow: var(--shadow-lg);
        }
        .urban-stair-shoe img {
          width: 100%;
          height: 100%;
          object-fit: contain;
        }
        .urban-shoe-index-tag {
          position: absolute;
          inset-inline-start: 0.6rem;
          top: 0.6rem;
          font-size: var(--text-xs);
          font-weight: 900;
          color: var(--clr-motion-urban-ink);
        }
        .urban-shoe-meta-panel {
          display: grid;
          gap: 1rem;
        }
        .urban-shoe-title-row {
          display: flex;
          align-items: baseline;
          justify-content: space-between;
          gap: 1rem;
        }
        .urban-shoe-name {
          margin: 0;
          font-size: var(--text-lg);
          font-weight: 800;
        }
        .urban-shoe-price {
          font-size: var(--text-base);
          font-weight: 800;
        }
        .urban-eu-grid {
          display: flex;
          flex-wrap: wrap;
          gap: 0.45rem;
        }
        .urban-eu-pill {
          min-width: 2.5rem;
          height: 2.5rem;
          border-radius: var(--radius-input);
          border: 1px solid var(--clr-motion-urban-border);
          background: var(--clr-motion-urban-bg);
          color: var(--clr-motion-urban-ink);
          font-size: var(--text-xs);
          font-weight: 800;
          cursor: pointer;
        }
        .urban-eu-pill.is-active {
          background: var(--clr-motion-urban-ink);
          color: var(--clr-motion-urban-bg);
          border-color: var(--clr-motion-urban-ink);
        }
        .urban-wheel-wrap {
          display: grid;
          gap: 0.45rem;
          justify-items: center;
        }
        .urban-wheel-label {
          font-size: var(--text-xs);
          font-weight: 800;
          color: var(--clr-motion-urban-muted);
          letter-spacing: 0.1em;
        }
        .urban-knurled-wheel {
          width: min(18rem, 100%);
          height: 2.75rem;
          border-radius: var(--radius-pill);
          background: var(--clr-motion-urban-ink);
          color: var(--clr-motion-urban-bg);
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding-inline: 1rem;
          cursor: grab;
          touch-action: none;
          user-select: none;
        }
        .urban-wheel-ridge {
          flex: 1;
          height: 0.85rem;
          margin-inline-end: 0.85rem;
          border-radius: var(--radius-pill);
          background: var(--clr-motion-urban-knob-grad);
        }
        .urban-wheel-readout {
          font-size: var(--text-xs);
          font-weight: 800;
          white-space: nowrap;
        }
        .urban-manifesto-section {
          display: grid;
          gap: 1.25rem;
        }
        .urban-manifesto-headline {
          margin: 0;
          font-size: var(--text-3xl);
          font-weight: 900;
          letter-spacing: -0.04em;
          line-height: 0.95;
        }
        .urban-campaign-banner {
          background: var(--clr-motion-urban-ink);
          color: var(--clr-motion-urban-bg);
          border-radius: var(--radius-card);
          padding: 1.25rem 1.5rem;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 1rem;
          flex-wrap: wrap;
        }
        .urban-campaign-banner-text {
          display: grid;
          gap: 0.25rem;
        }
        .urban-campaign-eyebrow {
          font-size: var(--text-sm);
          font-weight: 800;
          letter-spacing: 0.08em;
        }
        .urban-campaign-counter {
          font-size: var(--text-xs);
          color: var(--clr-motion-urban-steel);
        }
        .urban-campaign-cta {
          padding: 0.65rem 1.25rem;
          border-radius: var(--radius-pill);
          border: 0;
          background: var(--clr-motion-urban-bg);
          color: var(--clr-motion-urban-ink);
          font-size: var(--text-xs);
          font-weight: 800;
          cursor: pointer;
        }
        .urban-lookbook-strip {
          position: relative;
          border-radius: var(--radius-card);
          overflow: hidden;
          aspect-ratio: 16 / 9;
          background: var(--clr-motion-urban-surface);
        }
        .urban-lookbook-strip img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .urban-lookbook-overlay {
          position: absolute;
          inset: 0;
          background: linear-gradient(180deg, transparent 40%, var(--clr-motion-urban-scrim) 100%);
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          padding: 1.25rem;
          gap: 1rem;
        }
        .urban-lookbook-title {
          margin: 0;
          color: var(--clr-motion-urban-bg);
          font-size: var(--text-xl);
          font-weight: 900;
        }
        .urban-lookbook-controls {
          display: flex;
          gap: 0.5rem;
        }
        .urban-lookbook-controls button {
          width: 2.25rem;
          height: 2.25rem;
          border-radius: var(--radius-round);
          border: 0;
          background: var(--clr-motion-urban-glass);
          color: var(--clr-motion-urban-bg);
          display: grid;
          place-items: center;
          cursor: pointer;
        }
        .urban-modal-backdrop {
          position: fixed;
          inset: 0;
          z-index: 60;
          background: var(--clr-motion-urban-backdrop);
          display: grid;
          place-items: center;
          padding: 1rem;
        }
        .urban-story-viewer {
          position: relative;
          width: min(24rem, 100%);
          aspect-ratio: 9 / 16;
          max-height: 92vh;
          border-radius: var(--radius-card);
          overflow: hidden;
          background: var(--clr-motion-urban-ink);
          color: var(--clr-motion-urban-bg);
        }
        .urban-story-progress-row {
          position: absolute;
          inset-inline: 0.75rem;
          top: 0.75rem;
          z-index: 4;
          display: flex;
          gap: 0.25rem;
        }
        .urban-story-progress-track {
          flex: 1;
          height: 3px;
          border-radius: var(--radius-pill);
          background: var(--clr-motion-urban-track);
          overflow: hidden;
        }
        .urban-story-progress-fill {
          height: 100%;
          background: var(--clr-motion-urban-bg);
        }
        .urban-story-controls {
          position: absolute;
          inset-inline: 0.75rem;
          top: 1.35rem;
          z-index: 4;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.5rem;
        }
        .urban-story-viewer-title {
          font-size: var(--text-sm);
          font-weight: 800;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .urban-story-ctrl-btns {
          display: flex;
          gap: 0.35rem;
        }
        .urban-story-ctrl-btns button {
          width: 2rem;
          height: 2rem;
          border-radius: var(--radius-round);
          border: 0;
          background: var(--clr-motion-urban-glass);
          color: var(--clr-motion-urban-bg);
          display: grid;
          place-items: center;
          cursor: pointer;
        }
        .urban-story-media {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .urban-story-tap-zone {
          position: absolute;
          top: 4rem;
          bottom: 5rem;
          width: 35%;
          background: transparent;
          border: 0;
          z-index: 3;
          cursor: pointer;
        }
        .urban-story-tap-zone.is-start {
          inset-inline-start: 0;
        }
        .urban-story-tap-zone.is-end {
          inset-inline-end: 0;
        }
        .urban-story-bag-btn {
          position: absolute;
          inset-inline-start: 0.85rem;
          bottom: 1rem;
          z-index: 4;
          display: inline-flex;
          align-items: center;
          gap: 0.45rem;
          padding: 0.6rem 1rem;
          border-radius: var(--radius-pill);
          border: 0;
          background: var(--clr-motion-urban-bg);
          color: var(--clr-motion-urban-ink);
          font-size: var(--text-xs);
          font-weight: 800;
          cursor: pointer;
        }
        .urban-story-drawer {
          position: absolute;
          inset-inline: 0.5rem;
          bottom: 0.5rem;
          z-index: 5;
          background: var(--clr-motion-urban-bg);
          color: var(--clr-motion-urban-ink);
          border-radius: var(--radius-card);
          padding: 0.85rem;
          display: grid;
          gap: 0.65rem;
        }
        .urban-story-drawer-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-size: var(--text-xs);
          font-weight: 800;
        }
        .urban-story-drawer-head button {
          border: 0;
          background: transparent;
          color: inherit;
          cursor: pointer;
        }
        .urban-story-drawer-list {
          display: grid;
          gap: 0.5rem;
        }
        .urban-drawer-item {
          display: flex;
          align-items: center;
          gap: 0.65rem;
        }
        .urban-drawer-item img {
          width: 2.75rem;
          height: 2.75rem;
          border-radius: var(--radius-input);
          object-fit: cover;
        }
        .urban-drawer-meta {
          flex: 1;
          min-width: 0;
          display: grid;
        }
        .urban-drawer-name {
          font-size: var(--text-xs);
          font-weight: 700;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .urban-drawer-price {
          font-size: var(--text-xs);
          color: var(--clr-motion-urban-muted);
          font-weight: 700;
        }
        .urban-drawer-order-btn {
          padding: 0.45rem 0.75rem;
          border-radius: var(--radius-pill);
          border: 0;
          background: var(--clr-motion-urban-ink);
          color: var(--clr-motion-urban-bg);
          font-size: var(--text-xs);
          font-weight: 800;
          cursor: pointer;
        }
        .urban-white-modal {
          position: fixed;
          inset: 0;
          z-index: 60;
          background: var(--clr-motion-urban-bg);
          color: var(--clr-motion-urban-ink);
          display: grid;
          grid-template-rows: auto 1fr;
          overflow-y: auto;
        }
        .urban-white-modal-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 1rem 1.25rem;
          border-bottom: 1px solid var(--clr-motion-urban-border);
        }
        .urban-modal-close-btn,
        .urban-shoe-modal-nav button {
          width: 2.25rem;
          height: 2.25rem;
          border-radius: var(--radius-round);
          border: 1px solid var(--clr-motion-urban-border);
          background: var(--clr-motion-urban-bg);
          color: var(--clr-motion-urban-ink);
          display: grid;
          place-items: center;
          cursor: pointer;
        }
        .urban-shoe-modal-nav {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }
        .urban-white-modal-body {
          width: min(46rem, 100%);
          margin-inline: auto;
          padding: 1.5rem 1.25rem 2.5rem;
          display: grid;
          gap: 1.5rem;
          align-content: start;
        }
        .urban-flip-tabs {
          display: flex;
          justify-content: center;
          gap: 1.5rem;
        }
        .urban-flip-tabs button {
          background: transparent;
          border: 0;
          border-bottom: 2px solid transparent;
          padding: 0.35rem 0.25rem;
          font-size: var(--text-sm);
          font-weight: 800;
          color: var(--clr-motion-urban-muted);
          cursor: pointer;
        }
        .urban-flip-tabs button.is-active {
          color: var(--clr-motion-urban-ink);
          border-bottom-color: var(--clr-motion-urban-ink);
        }
        .urban-modal-garment-stage {
          width: 100%;
          aspect-ratio: 4 / 3;
          border-radius: var(--radius-card);
          background: var(--clr-motion-urban-surface);
          overflow: hidden;
          display: grid;
          place-items: center;
        }
        .urban-modal-garment-stage img {
          width: 100%;
          height: 100%;
          object-fit: contain;
        }
        .urban-modal-details {
          display: grid;
          gap: 1rem;
        }
        .urban-modal-title-row {
          display: flex;
          align-items: baseline;
          justify-content: space-between;
          gap: 1rem;
        }
        .urban-modal-title-row h3 {
          margin: 0;
          font-size: var(--text-xl);
          font-weight: 900;
        }
        .urban-modal-title-row span {
          font-size: var(--text-lg);
          font-weight: 800;
        }
        .urban-size-row {
          display: grid;
          gap: 0.5rem;
        }
        .urban-size-heading {
          font-size: var(--text-xs);
          font-weight: 800;
          color: var(--clr-motion-urban-muted);
          letter-spacing: 0.08em;
        }
        .urban-circle-sizes {
          display: flex;
          flex-wrap: wrap;
          gap: 0.5rem;
        }
        .urban-circle-size {
          width: 2.75rem;
          height: 2.75rem;
          border-radius: var(--radius-round);
          border: 1px solid var(--clr-motion-urban-border);
          background: var(--clr-motion-urban-bg);
          color: var(--clr-motion-urban-ink);
          font-size: var(--text-xs);
          font-weight: 800;
          cursor: pointer;
        }
        .urban-circle-size.is-active {
          background: var(--clr-motion-urban-ink);
          color: var(--clr-motion-urban-bg);
          border-color: var(--clr-motion-urban-ink);
        }
        .urban-colorway-row {
          display: flex;
          gap: 0.65rem;
        }
        .urban-colorway-thumb {
          width: 2.5rem;
          height: 2.5rem;
          border-radius: var(--radius-input);
          border: 2px solid var(--clr-motion-urban-border);
          background: var(--swatch, var(--clr-motion-urban-ink));
          cursor: pointer;
        }
        .urban-colorway-thumb.is-active {
          border-color: var(--clr-motion-urban-ink);
        }
      `}</style>
    </div>
  );
}
