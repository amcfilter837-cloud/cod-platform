import { AnimatePresence, motion, useReducedMotion, type PanInfo } from "framer-motion";
import React, { useMemo, useState } from "react";
import { Check, ChevronLeft, ChevronRight, Plus, X } from "lucide-react";
import { formatAmount } from "@/theme/utils/money";
import type { StoreFrontContent } from "@/theme/content/types";

interface LookItem {
  id: string;
  title: string;
  price: number;
  image: string;
  size: string;
  sizes: string[];
  hotspots?: Array<{ x: number; y: number; label: string }>;
}

interface LookbookLook {
  id: string;
  name: string;
  image: string;
  items: LookItem[];
}

export interface SoleneProductInput {
  id: string;
  name: string;
  price: number;
  image?: string | null;
  sizes?: string[];
}

export interface SoleneMotionProps {
  isRTL?: boolean;
  content: StoreFrontContent;
  currency?: string;
  products?: SoleneProductInput[];
}

const DEFAULT_CLOTHING_SIZES = ["XS", "S", "M", "L", "XL"];
const DEFAULT_SHOE_SIZES = ["37", "38", "39", "40", "41", "42", "43", "44", "45"];

const FALLBACK_LOOKBOOK_DATA: LookbookLook[] = [
  {
    id: "look-01",
    name: "01 / 08 · Off duty",
    image: "/images/solene/look-01.webp",
    items: [
      { id: "i1", title: "Charcoal Oversized Blazer", price: 18500, image: "/images/solene/item-blazer.webp", size: "M", sizes: DEFAULT_CLOTHING_SIZES, hotspots: [{ x: 45, y: 30, label: "Blazer" }] },
      { id: "i2", title: "Alabaster Silk Trousers", price: 12000, image: "/images/solene/item-trousers.webp", size: "38", sizes: DEFAULT_SHOE_SIZES.slice(0, 5), hotspots: [{ x: 50, y: 70, label: "Trousers" }] },
    ],
  },
  {
    id: "look-02",
    name: "02 / 08 · Sky mist",
    image: "/images/solene/look-02.webp",
    items: [
      { id: "i3", title: "Sky Mist Knit Dress", price: 15500, image: "/images/solene/item-dress.webp", size: "S", sizes: DEFAULT_CLOTHING_SIZES, hotspots: [{ x: 50, y: 42, label: "Dress" }] },
      { id: "i4", title: "Leather Slingback Heels", price: 9800, image: "/images/solene/item-heels.webp", size: "38", sizes: DEFAULT_SHOE_SIZES.slice(0, 5), hotspots: [{ x: 52, y: 84, label: "Heels" }] },
    ],
  },
  {
    id: "look-03",
    name: "03 / 08 · Sand Dunes",
    image: "/images/solene/look-03.webp",
    items: [
      { id: "i5", title: "Sand Linen Shirt", price: 9500, image: "/images/solene/item-shirt.webp", size: "M", sizes: DEFAULT_CLOTHING_SIZES, hotspots: [{ x: 48, y: 34, label: "Shirt" }] },
      { id: "i6", title: "Pleated Linen Skirt", price: 11200, image: "/images/solene/item-skirt.webp", size: "M", sizes: DEFAULT_CLOTHING_SIZES, hotspots: [{ x: 50, y: 66, label: "Skirt" }] },
    ],
  },
  {
    id: "look-04",
    name: "04 / 08 · Terracotta",
    image: "/images/solene/look-04.webp",
    items: [
      { id: "i7", title: "Terracotta Wrap Dress", price: 14500, image: "/images/solene/item-wrap.webp", size: "S", sizes: DEFAULT_CLOTHING_SIZES, hotspots: [{ x: 47, y: 45, label: "Wrap Dress" }] },
      { id: "i8", title: "Woven Leather Sandals", price: 8900, image: "/images/solene/item-sandals.webp", size: "39", sizes: DEFAULT_SHOE_SIZES.slice(0, 5), hotspots: [{ x: 51, y: 86, label: "Sandals" }] },
    ],
  },
  {
    id: "look-05",
    name: "05 / 08 · Butter Silk",
    image: "/images/solene/look-05.webp",
    items: [
      { id: "i9", title: "Butter Satin Trench", price: 22000, image: "/images/solene/item-trench.webp", size: "M", sizes: DEFAULT_CLOTHING_SIZES, hotspots: [{ x: 49, y: 38, label: "Trench" }] },
      { id: "i10", title: "Minimalist Loafers", price: 10500, image: "/images/solene/item-loafers.webp", size: "38", sizes: DEFAULT_SHOE_SIZES.slice(0, 5), hotspots: [{ x: 50, y: 85, label: "Loafers" }] },
    ],
  },
  {
    id: "look-06",
    name: "06 / 08 · Ink Tailored",
    image: "/images/solene/look-06.webp",
    items: [
      { id: "i11", title: "Ink Double-Breasted Coat", price: 24000, image: "/images/solene/item-coat.webp", size: "L", sizes: DEFAULT_CLOTHING_SIZES, hotspots: [{ x: 46, y: 36, label: "Coat" }] },
      { id: "i12", title: "Wide-Leg Wool Pants", price: 13500, image: "/images/solene/item-wool-pants.webp", size: "M", sizes: DEFAULT_CLOTHING_SIZES, hotspots: [{ x: 50, y: 72, label: "Pants" }] },
    ],
  },
  {
    id: "look-07",
    name: "07 / 08 · Atelier Cashmere",
    image: "/images/solene/look-07.webp",
    items: [
      { id: "i13", title: "Alabaster Cashmere Knit", price: 16500, image: "/images/solene/item-knit.webp", size: "S", sizes: DEFAULT_CLOTHING_SIZES, hotspots: [{ x: 48, y: 32, label: "Knit" }] },
      { id: "i14", title: "Suede Ankle Boots", price: 14800, image: "/images/solene/item-boots.webp", size: "39", sizes: DEFAULT_SHOE_SIZES.slice(0, 5), hotspots: [{ x: 50, y: 84, label: "Boots" }] },
    ],
  },
  {
    id: "look-08",
    name: "08 / 08 · Evening Noir",
    image: "/images/solene/look-08.webp",
    items: [
      { id: "i15", title: "Noir Draped Gown", price: 26500, image: "/images/solene/item-gown.webp", size: "M", sizes: DEFAULT_CLOTHING_SIZES, hotspots: [{ x: 50, y: 46, label: "Gown" }] },
      { id: "i16", title: "Sculpted Clutch", price: 7900, image: "/images/solene/item-clutch.webp", size: "M", sizes: DEFAULT_CLOTHING_SIZES, hotspots: [{ x: 38, y: 62, label: "Clutch" }] },
    ],
  },
];

const MOODS = [
  { id: "sky", label: "SKY", image: "/images/solene/mood-sky.webp", colorVar: "--clr-solene-sky", count: 3, price: 45000 },
  { id: "butter", label: "BUTTER", image: "/images/solene/mood-butter.webp", colorVar: "--clr-solene-butter", count: 4, price: 52000 },
  { id: "sand", label: "SAND", image: "/images/solene/mood-sand.webp", colorVar: "--clr-solene-sand", count: 3, price: 38000 },
  { id: "terracotta", label: "TERRACOTTA", image: "/images/solene/mood-terra.webp", colorVar: "--clr-solene-terracotta", count: 5, price: 65000 },
  { id: "ink", label: "INK", image: "/images/solene/mood-ink.webp", colorVar: "--clr-solene-ink", count: 3, price: 48000 },
];

const formatPad = (num: number) => String(num).padStart(2, "0");

export const Solene3DRingLookbookMotion: React.FC<SoleneMotionProps> = ({
  isRTL = false,
  content,
  currency = "DZD",
  products = [],
}) => {
  const reduceMotion = useReducedMotion();
  const [stage, setStage] = useState<1 | 2 | 3>(1);
  const [activeIndex, setActiveIndex] = useState(0);
  const [dragRotation, setDragRotation] = useState(0);
  const [showBreakdown, setShowBreakdown] = useState(false);
  const [selectedMood, setSelectedMood] = useState(2);
  const [selectedSizes, setSelectedSizes] = useState<Record<string, string>>({});
  const [addedItems, setAddedItems] = useState<Record<string, boolean>>({});

  const looks = useMemo<LookbookLook[]>(() => {
    const withImages = products.filter((p) => Boolean(p.image));
    if (withImages.length === 0) return FALLBACK_LOOKBOOK_DATA;

    const lookCount = Math.min(8, Math.max(5, Math.ceil(withImages.length / 2)));
    const itemsPerLook = Math.min(4, Math.max(2, Math.min(3, withImages.length)));
    const built: LookbookLook[] = [];

    for (let i = 0; i < lookCount; i++) {
      const lookItems: LookItem[] = [];
      for (let j = 0; j < itemsPerLook; j++) {
        const idx = (i * 2 + j) % withImages.length;
        const p = withImages[idx];
        if (!p || lookItems.some((existing) => existing.id === p.id)) continue;
        const sizes = p.sizes && p.sizes.length > 0 ? p.sizes : DEFAULT_CLOTHING_SIZES;
        lookItems.push({
          id: p.id,
          title: p.name,
          price: p.price,
          image: p.image ?? "",
          size: sizes[0] ?? "M",
          sizes,
          hotspots: [{ x: 42 + j * 14, y: 32 + j * 22, label: p.name }],
        });
      }
      if (lookItems.length === 0) break;
      built.push({
        id: `look-${i + 1}`,
        name: `${formatPad(i + 1)} / ${formatPad(lookCount)} · ${lookItems[0]?.title ?? ""}`,
        image: lookItems[0]?.image ?? "",
        items: lookItems,
      });
    }

    return built.length > 0 ? built : FALLBACK_LOOKBOOK_DATA;
  }, [products]);

  const currentLook = looks[activeIndex] ?? looks[0]!;
  const currentMood = MOODS[selectedMood] ?? MOODS[0]!;
  const springConfig = reduceMotion
    ? { duration: 0.01 }
    : { type: "spring" as const, stiffness: 280, damping: 28, mass: 0.9 };

  const stepLook = (delta: number) => {
    setActiveIndex((prev) => (prev + delta + looks.length) % looks.length);
  };

  const handleRingPan = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (reduceMotion) return;
    setDragRotation(info.offset.x * 0.25);
  };

  const handleRingPanEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    setDragRotation(0);
    if (Math.abs(info.offset.x) > 36) {
      const direction = info.offset.x < 0 ? 1 : -1;
      stepLook(isRTL ? -direction : direction);
    }
  };

  const handleRunwayPanEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (Math.abs(info.offset.x) > 36) {
      const direction = info.offset.x < 0 ? 1 : -1;
      stepLook(isRTL ? -direction : direction);
    }
  };

  const handleMoodPanEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (Math.abs(info.offset.x) > 32) {
      const direction = info.offset.x < 0 ? 1 : -1;
      const step = isRTL ? -direction : direction;
      setSelectedMood((prev) => (prev + step + MOODS.length) % MOODS.length);
    }
  };

  const handleSizeSelect = (itemId: string, size: string) => {
    setSelectedSizes((prev) => ({ ...prev, [itemId]: size }));
    setAddedItems((prev) => ({ ...prev, [itemId]: true }));
  };

  const toggleAddItem = (item: LookItem) => {
    setAddedItems((prev) => ({ ...prev, [item.id]: !prev[item.id] }));
    setSelectedSizes((prev) => (prev[item.id] ? prev : { ...prev, [item.id]: item.size }));
  };

  const preloadOrderForm = (bundleLabel: string, bundlePrice: number, selections: Array<{ variantId: string; variantLabel: string }>) => {
    const form = document.querySelector("form[data-checkout]") as HTMLFormElement | null;
    if (form) {
      const variantSelectionsInput = form.querySelector("#variant-selections-input") as HTMLInputElement | null;
      if (variantSelectionsInput) {
        variantSelectionsInput.value = JSON.stringify(selections);
      }
      const variantLabelInput = form.querySelector("#variant-label-input") as HTMLInputElement | null;
      if (variantLabelInput) {
        variantLabelInput.value = bundleLabel;
      }
      const priceInput = form.querySelector("#price-input") as HTMLInputElement | null;
      if (priceInput && bundlePrice > 0) {
        priceInput.value = String(bundlePrice);
      }
      const orderTarget = document.getElementById("order-section") ?? form;
      orderTarget.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    } else {
      window.location.hash = "#order-section";
    }
  };

  const handleBundleOrder = () => {
    const chosenItems = currentLook.items.filter((item) => addedItems[item.id]);
    const itemsToOrder = chosenItems.length > 0 ? chosenItems : currentLook.items;
    const totalPrice = itemsToOrder.reduce((sum, item) => sum + item.price, 0);
    const selections = itemsToOrder.map((item) => ({
      variantId: item.id,
      variantLabel: `${item.title} (${selectedSizes[item.id] ?? item.size})`,
    }));
    preloadOrderForm(currentLook.name, totalPrice, selections);
    setShowBreakdown(false);
  };

  const handleMoodOrder = () => {
    preloadOrderForm(`${currentMood.label} ${content.collectionSuffix}`, currentMood.price, [
      { variantId: currentMood.id, variantLabel: `${currentMood.label} (${currentMood.count} ${content.piecesSetSuffix})` },
    ]);
  };

  const ringAngle = (activeIndex / looks.length) * -360 + dragRotation;

  return (
    <div className={`solene-motion-root ${isRTL ? "rtl" : "ltr"}`} dir={isRTL ? "rtl" : "ltr"}>
      <div className="stage-selector-bar" role="tablist" aria-label={content.stagesAria}>
        <button type="button" role="tab" aria-selected={stage === 1} onClick={() => setStage(1)} className={stage === 1 ? "active" : ""}>
          {content.stage1Tab}
        </button>
        <button type="button" role="tab" aria-selected={stage === 2} onClick={() => setStage(2)} className={stage === 2 ? "active" : ""}>
          {content.stage2Tab}
        </button>
        <button type="button" role="tab" aria-selected={stage === 3} onClick={() => setStage(3)} className={stage === 3 ? "active" : ""}>
          {content.stage3Tab}
        </button>
      </div>

      <AnimatePresence mode="wait">
        {stage === 1 && (
          <motion.section
            key="stage1"
            initial={reduceMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduceMotion ? { opacity: 1 } : { opacity: 0 }}
            className="stage-1-container"
          >
            <div className="stage-1-header">
              <h2 className="stage-1-title">{content.stage1Title}</h2>
              <span className="drag-hint">{content.dragToTurn}</span>
            </div>

            <motion.div
              className="orbital-viewport"
              onPan={handleRingPan}
              onPanEnd={handleRingPanEnd}
            >
              <motion.div
                className="orbital-ring"
                animate={{ rotateY: ringAngle }}
                transition={springConfig}
                style={{ transformStyle: "preserve-3d", willChange: "transform" }}
              >
                {looks.map((look, idx) => {
                  const theta = (idx / looks.length) * 360;
                  return (
                    <motion.div
                      key={look.id}
                      className="ring-item"
                      style={{ transform: `rotateY(${theta}deg) translateZ(340px)`, backfaceVisibility: "hidden" }}
                    >
                      <img src={look.image} alt={look.name} className="ring-image" loading="lazy" />
                      <div className="ring-info">
                        <span className="look-name">{look.name}</span>
                        <button
                          type="button"
                          className="preview-btn"
                          onClick={() => {
                            setActiveIndex(idx);
                            setShowBreakdown(true);
                          }}
                        >
                          {content.previewLook}
                        </button>
                      </div>
                    </motion.div>
                  );
                })}
              </motion.div>
            </motion.div>

            <div className="ring-controls">
              <button
                type="button"
                onClick={() => stepLook(isRTL ? 1 : -1)}
                aria-label={content.prevLook}
              >
                <ChevronLeft size={20} />
              </button>
              <span className="ring-counter">
                {formatPad(activeIndex + 1)} / {formatPad(looks.length)}
              </span>
              <button
                type="button"
                onClick={() => stepLook(isRTL ? -1 : 1)}
                aria-label={content.nextLook}
              >
                <ChevronRight size={20} />
              </button>
            </div>
          </motion.section>
        )}

        {stage === 2 && (
          <motion.section
            key="stage2"
            className="stage-2-container"
            initial={reduceMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduceMotion ? { opacity: 1 } : { opacity: 0 }}
          >
            <motion.div className="runway-depth" onPanEnd={handleRunwayPanEnd}>
              {looks.map((look, idx) => {
                const offset = idx - activeIndex;
                return (
                  <motion.div
                    key={look.id}
                    className="depth-look"
                    initial={false}
                    animate={{
                      z: -360 * offset,
                      opacity: Math.abs(offset) > 1 ? 0 : 1 - Math.abs(offset) * 0.4,
                      scale: 1 - Math.abs(offset) * 0.14,
                    }}
                    transition={springConfig}
                    style={{ willChange: "transform, opacity" }}
                  >
                    <div className="watermark-num" aria-hidden="true">{formatPad(idx + 1)}</div>
                    <img src={look.image} alt={look.name} className="runway-image" loading="lazy" />
                  </motion.div>
                );
              })}
            </motion.div>

            <div className="runway-overlay">
              <div className="runway-top-bar">
                <span className="runway-counter">
                  {content.lookPrefix} {formatPad(activeIndex + 1)} / {formatPad(looks.length)}
                </span>
                <div className="runway-top-actions">
                  <button
                    type="button"
                    className="runway-nav-btn"
                    onClick={() => stepLook(isRTL ? 1 : -1)}
                    aria-label={content.prevLook}
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <button
                    type="button"
                    className="runway-nav-btn"
                    onClick={() => stepLook(isRTL ? -1 : 1)}
                    aria-label={content.nextLook}
                  >
                    <ChevronRight size={18} />
                  </button>
                  <button type="button" className="order-pill-btn" onClick={() => setShowBreakdown(true)}>
                    {content.orderFullOutfit}
                  </button>
                </div>
              </div>

              <div className="runway-bottom">
                <div className="piece-cards">
                  {currentLook.items.map((item) => (
                    <div key={item.id} className="piece-card">
                      <img src={item.image} alt={item.title} loading="lazy" />
                      <div className="piece-meta">
                        <span className="title">{item.title}</span>
                        <strong className="price">{formatAmount(item.price)} {currency}</strong>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="scrubber" role="group" aria-label={content.stagesAria}>
                  <motion.div
                    className="scrubber-bar"
                    animate={{ width: `${((activeIndex + 1) / looks.length) * 100}%` }}
                    transition={springConfig}
                  />
                </div>
              </div>
            </div>
          </motion.section>
        )}

        {stage === 3 && (
          <motion.section
            key="stage3"
            className="stage-3-container"
            initial={reduceMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduceMotion ? { opacity: 1 } : { opacity: 0 }}
          >
            <h2 className="stage-3-title">{content.stage3Title}</h2>

            <div className="mood-model-frame">
              <AnimatePresence mode="wait">
                <motion.img
                  key={currentMood.id}
                  src={currentMood.image}
                  alt={currentMood.label}
                  initial={reduceMotion ? { opacity: 1 } : { opacity: 0, scale: 1.04 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={reduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.96 }}
                  transition={reduceMotion ? { duration: 0.01 } : { duration: 0.35 }}
                  className="mood-model-photo"
                />
              </AnimatePresence>
            </div>

            <div className="mood-meta-box">
              <h3>{currentMood.label} {content.collectionSuffix}</h3>
              <div className="mood-details">
                <span className="price">{formatAmount(currentMood.price)} {currency}</span>
                <span className="count">{currentMood.count} {content.piecesSetSuffix}</span>
              </div>
              <div className="mood-actions">
                <button type="button" className="order-pill-btn dark-pill" onClick={handleMoodOrder}>
                  {content.orderSet}
                </button>
                <button
                  type="button"
                  className="next-mood-btn"
                  onClick={() => setSelectedMood((m) => (m + 1) % MOODS.length)}
                >
                  {content.nextMood}
                </button>
              </div>
            </div>

            <motion.div className="orbital-wheel-wrap" onPanEnd={handleMoodPanEnd}>
              <div className="orbital-wheel">
                {MOODS.map((mood, idx) => {
                  const offset = idx - selectedMood;
                  const angle = offset * 14;
                  const isSelected = idx === selectedMood;
                  return (
                    <motion.button
                      type="button"
                      key={mood.id}
                      className={`mood-card ${isSelected ? "selected" : ""}`}
                      animate={{
                        x: offset * 108,
                        y: Math.abs(offset) * 14,
                        rotate: angle,
                        scale: isSelected ? 1.12 : 0.88,
                        opacity: Math.abs(offset) > 2 ? 0.3 : 1,
                      }}
                      transition={springConfig}
                      onClick={() => setSelectedMood(idx)}
                      style={{ backgroundColor: `var(${mood.colorVar})`, willChange: "transform, opacity" }}
                    >
                      <span className="mood-card-label">{mood.label}</span>
                    </motion.button>
                  );
                })}
              </div>
            </motion.div>
          </motion.section>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showBreakdown && (
          <motion.div
            className="look-breakdown-overlay"
            initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: "100%" }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: "100%" }}
            transition={reduceMotion ? { duration: 0.01 } : { type: "spring", damping: 26, stiffness: 220 }}
          >
            <div className="breakdown-header">
              <h2>{content.lookBreakdownTitle}</h2>
              <button
                type="button"
                className="back-ring-btn"
                onClick={() => setShowBreakdown(false)}
                aria-label={content.close}
              >
                <span>{content.backToRing}</span>
                <X size={18} aria-hidden="true" />
              </button>
            </div>
            <div className="breakdown-content">
              <div className="main-look-view">
                <img src={currentLook.image} alt={currentLook.name} />
                {currentLook.items.map((item) =>
                  item.hotspots?.map((hs, i) => (
                    <motion.div
                      key={`${item.id}-${i}`}
                      className="hotspot"
                      style={{ left: `${hs.x}%`, top: `${hs.y}%` }}
                      animate={reduceMotion ? undefined : { scale: [1, 1.25, 1] }}
                      transition={reduceMotion ? undefined : { repeat: Infinity, duration: 2 }}
                    >
                      <div className="hotspot-pulse" />
                      <span className="hotspot-tooltip">{hs.label}</span>
                    </motion.div>
                  ))
                )}
              </div>

              <div className="items-list-panel">
                <h3>{currentLook.name}</h3>
                <div className="scroll-area">
                  {currentLook.items.map((item) => {
                    const isAdded = Boolean(addedItems[item.id]);
                    const activeSize = selectedSizes[item.id] ?? item.size;
                    return (
                      <div key={item.id} className="breakdown-item">
                        <img src={item.image} alt={item.title} />
                        <div className="item-details">
                          <div className="item-title">{item.title}</div>
                          <div className="item-price">{formatAmount(item.price)} {currency}</div>
                          <div className="size-selector">
                            {item.sizes.slice(0, 5).map((s) => (
                              <button
                                type="button"
                                key={s}
                                className={activeSize === s ? "active" : ""}
                                onClick={() => handleSizeSelect(item.id, s)}
                              >
                                {s}
                              </button>
                            ))}
                          </div>
                        </div>
                        <button
                          type="button"
                          className={`item-add-btn ${isAdded ? "added" : ""}`}
                          onClick={() => toggleAddItem(item)}
                          aria-label={isAdded ? content.addedPiece : content.addPiece}
                          aria-pressed={isAdded}
                        >
                          {isAdded ? <Check size={16} /> : <Plus size={16} />}
                        </button>
                      </div>
                    );
                  })}
                </div>
                <button type="button" className="bundle-order-btn" onClick={handleBundleOrder}>
                  {content.orderFullBundle}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        .solene-motion-root {
          background-color: var(--clr-solene-sand);
          color: var(--clr-solene-ink);
          min-height: 760px;
          position: relative;
          overflow: hidden;
          font-family: var(--font-heading);
          padding-bottom: var(--space-12);
        }
        .stage-selector-bar {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: var(--space-3);
          padding: var(--space-5) var(--space-4);
          border-bottom: 1px solid color-mix(in oklab, var(--clr-solene-ink) 12%, transparent);
        }
        .stage-selector-bar button {
          background-color: transparent;
          color: var(--clr-solene-ink);
          border: 1px solid var(--clr-solene-ink);
          padding: var(--space-2) var(--space-5);
          border-radius: var(--radius-round);
          font-weight: 600;
          font-size: var(--text-sm);
          cursor: pointer;
          transition: background-color var(--transition-fast), color var(--transition-fast);
        }
        .stage-selector-bar button.active {
          background-color: var(--clr-solene-ink);
          color: var(--clr-solene-sand);
        }

        /* Stage 1 */
        .stage-1-container {
          perspective: 1200px;
          min-height: 640px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          position: relative;
          padding: var(--space-6) var(--space-4);
        }
        .stage-1-header {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: var(--space-2);
          margin-bottom: var(--space-6);
          text-align: center;
        }
        .stage-1-title {
          font-size: var(--text-3xl);
          font-weight: 700;
          margin: 0;
        }
        .drag-hint {
          font-size: var(--text-2xs);
          letter-spacing: 0.14em;
          font-weight: 700;
          padding: var(--space-1) var(--space-3);
          border: 1px solid color-mix(in oklab, var(--clr-solene-ink) 25%, transparent);
          border-radius: var(--radius-round);
        }
        .orbital-viewport {
          width: min(320px, 86vw);
          height: 450px;
          position: relative;
          transform-style: preserve-3d;
          touch-action: pan-y;
          cursor: grab;
        }
        .orbital-viewport:active {
          cursor: grabbing;
        }
        .orbital-ring {
          width: 100%;
          height: 100%;
          position: absolute;
          transform-style: preserve-3d;
        }
        .ring-item {
          position: absolute;
          width: min(290px, 80vw);
          height: 430px;
          inset-inline-start: 15px;
          top: 10px;
          border-radius: var(--radius-panel);
          overflow: hidden;
          box-shadow: var(--shadow-lg);
          background-color: var(--clr-surface);
        }
        .ring-image {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .ring-info {
          position: absolute;
          bottom: 0;
          inset-inline: 0;
          padding: var(--space-5);
          background-color: color-mix(in oklab, var(--clr-solene-ink) 70%, transparent);
          background-image: linear-gradient(transparent, color-mix(in oklab, var(--clr-solene-ink) 92%, transparent));
          color: var(--clr-solene-sand);
          display: flex;
          flex-direction: column;
          gap: var(--space-2);
        }
        .look-name {
          font-weight: 700;
          font-size: var(--text-sm);
        }
        .preview-btn {
          background-color: var(--clr-solene-sand);
          border: none;
          color: var(--clr-solene-ink);
          padding: var(--space-2) var(--space-5);
          border-radius: var(--radius-round);
          font-weight: 700;
          font-size: var(--text-xs);
          cursor: pointer;
          align-self: flex-start;
        }
        .ring-controls {
          display: flex;
          align-items: center;
          gap: var(--space-6);
          margin-top: var(--space-6);
        }
        .ring-controls button {
          width: 44px;
          height: 44px;
          border-radius: var(--radius-round);
          border: 1px solid var(--clr-solene-ink);
          background-color: transparent;
          color: var(--clr-solene-ink);
          cursor: pointer;
          display: grid;
          place-items: center;
        }
        .ring-counter {
          font-weight: 700;
          font-size: var(--text-sm);
          letter-spacing: 0.08em;
        }

        /* Stage 2 */
        .stage-2-container {
          position: relative;
          height: 680px;
          background-color: var(--clr-solene-ink);
          color: var(--clr-solene-sand);
          overflow: hidden;
        }
        .runway-depth {
          perspective: 1000px;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          touch-action: pan-y;
        }
        .depth-look {
          position: absolute;
          width: min(340px, 84vw);
          height: 480px;
          border-radius: var(--radius-panel);
          overflow: hidden;
          box-shadow: var(--shadow-lg);
        }
        .watermark-num {
          position: absolute;
          top: -20px;
          inset-inline-start: 10px;
          font-size: var(--text-6xl);
          font-weight: 900;
          opacity: 0.14;
          color: var(--clr-solene-sand);
          pointer-events: none;
        }
        .runway-image {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .runway-overlay {
          position: absolute;
          inset: 0;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding: var(--space-6);
          pointer-events: none;
        }
        .runway-overlay > * {
          pointer-events: auto;
        }
        .runway-top-bar {
          display: flex;
          flex-wrap: wrap;
          justify-content: space-between;
          align-items: center;
          gap: var(--space-3);
        }
        .runway-top-actions {
          display: flex;
          align-items: center;
          gap: var(--space-2);
        }
        .runway-nav-btn {
          width: 36px;
          height: 36px;
          border-radius: var(--radius-round);
          border: 1px solid color-mix(in oklab, var(--clr-solene-sand) 40%, transparent);
          background-color: color-mix(in oklab, var(--clr-solene-ink) 65%, transparent);
          color: var(--clr-solene-sand);
          display: grid;
          place-items: center;
          cursor: pointer;
        }
        .runway-counter {
          font-size: var(--text-lg);
          font-weight: 700;
          letter-spacing: 0.06em;
        }
        .order-pill-btn {
          background-color: var(--clr-solene-sand);
          color: var(--clr-solene-ink);
          border: none;
          padding: var(--space-3) var(--space-6);
          border-radius: var(--radius-round);
          font-weight: 800;
          font-size: var(--text-sm);
          cursor: pointer;
        }
        .order-pill-btn.dark-pill {
          background-color: var(--clr-solene-ink);
          color: var(--clr-solene-sand);
        }
        .runway-bottom {
          display: flex;
          flex-direction: column;
          gap: var(--space-3);
        }
        .piece-cards {
          display: flex;
          gap: var(--space-3);
          overflow-x: auto;
          padding-bottom: var(--space-2);
        }
        .piece-card {
          display: flex;
          gap: var(--space-3);
          background-color: color-mix(in oklab, var(--clr-solene-sand) 14%, transparent);
          backdrop-filter: blur(12px);
          padding: var(--space-3);
          border-radius: var(--radius-card);
          min-width: 210px;
          align-items: center;
        }
        .piece-card img {
          width: 44px;
          height: 58px;
          object-fit: cover;
          border-radius: var(--radius-input);
        }
        .piece-meta {
          display: flex;
          flex-direction: column;
          font-size: var(--text-xs);
          gap: var(--space-1);
        }
        .scrubber {
          height: 4px;
          background-color: color-mix(in oklab, var(--clr-solene-sand) 22%, transparent);
          width: 100%;
          border-radius: var(--radius-input);
          overflow: hidden;
        }
        .scrubber-bar {
          height: 100%;
          background-color: var(--clr-solene-sand);
        }

        /* Stage 3 */
        .stage-3-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: var(--space-6) var(--space-4);
          min-height: 700px;
          position: relative;
        }
        .stage-3-title {
          font-size: var(--text-2xl);
          font-weight: 700;
          margin: 0 0 var(--space-4) 0;
          text-align: center;
        }
        .mood-model-frame {
          width: min(240px, 72vw);
          height: 300px;
          border-radius: var(--radius-4xl) var(--radius-4xl) 0 0;
          overflow: hidden;
          box-shadow: var(--shadow-md);
        }
        .mood-model-photo {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .mood-meta-box {
          text-align: center;
          margin: var(--space-5) 0;
        }
        .mood-meta-box h3 {
          font-size: var(--text-2xl);
          font-weight: 800;
          margin: 0 0 var(--space-2) 0;
        }
        .mood-details {
          display: flex;
          gap: var(--space-4);
          justify-content: center;
          font-size: var(--text-sm);
          font-weight: 700;
          margin-bottom: var(--space-4);
        }
        .mood-actions {
          display: flex;
          flex-wrap: wrap;
          gap: var(--space-3);
          justify-content: center;
        }
        .next-mood-btn {
          background-color: transparent;
          color: var(--clr-solene-ink);
          border: 1px solid var(--clr-solene-ink);
          padding: var(--space-3) var(--space-6);
          border-radius: var(--radius-round);
          font-weight: 700;
          font-size: var(--text-sm);
          cursor: pointer;
        }
        .orbital-wheel-wrap {
          width: 100%;
          height: 165px;
          overflow: hidden;
          margin-top: var(--space-2);
          touch-action: pan-y;
        }
        .orbital-wheel {
          position: relative;
          width: 100%;
          height: 100%;
          display: flex;
          justify-content: center;
          align-items: center;
        }
        .mood-card {
          position: absolute;
          width: 96px;
          height: 124px;
          border: none;
          border-radius: var(--radius-panel);
          display: grid;
          place-items: center;
          font-weight: 800;
          font-size: var(--text-xs);
          color: var(--clr-solene-ink);
          box-shadow: var(--shadow-md);
          cursor: pointer;
        }
        .mood-card.selected {
          border: 2px solid var(--clr-solene-ink);
        }
        .mood-card-label {
          background-color: color-mix(in oklab, var(--clr-solene-sand) 82%, transparent);
          padding: var(--space-1) var(--space-2);
          border-radius: var(--radius-badge);
        }

        /* Look Breakdown Overlay */
        .look-breakdown-overlay {
          position: fixed;
          inset: 0;
          background-color: var(--clr-solene-sand);
          z-index: 100;
          display: flex;
          flex-direction: column;
        }
        .breakdown-header {
          padding: var(--space-4) var(--space-6);
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: var(--space-4);
        }
        .breakdown-header h2 {
          font-size: var(--text-xl);
          font-weight: 700;
          margin: 0;
        }
        .back-ring-btn {
          display: inline-flex;
          align-items: center;
          gap: var(--space-2);
          background-color: transparent;
          color: var(--clr-solene-ink);
          border: 1px solid color-mix(in oklab, var(--clr-solene-ink) 25%, transparent);
          border-radius: var(--radius-round);
          padding: var(--space-2) var(--space-4);
          font-size: var(--text-xs);
          font-weight: 700;
          cursor: pointer;
        }
        .breakdown-content {
          display: flex;
          flex: 1;
          gap: var(--space-8);
          padding: 0 var(--space-8) var(--space-8);
          min-height: 0;
        }
        .main-look-view {
          flex: 1.2;
          position: relative;
          border-radius: var(--radius-panel);
          overflow: hidden;
          box-shadow: var(--shadow-lg);
        }
        .main-look-view img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .hotspot {
          position: absolute;
          width: 24px;
          height: 24px;
          background-color: var(--clr-solene-ink);
          border-radius: var(--radius-round);
          display: grid;
          place-items: center;
          cursor: pointer;
          transform: translate(-50%, -50%);
        }
        .hotspot-pulse {
          position: absolute;
          inset: -6px;
          border: 2px solid var(--clr-solene-ink);
          border-radius: var(--radius-round);
          animation: solene-pulse 1.5s infinite;
        }
        .hotspot-tooltip {
          position: absolute;
          bottom: 120%;
          background-color: var(--clr-solene-ink);
          color: var(--clr-solene-sand);
          padding: var(--space-1) var(--space-2);
          font-size: var(--text-2xs);
          border-radius: var(--radius-badge);
          white-space: nowrap;
        }
        @keyframes solene-pulse {
          0% { transform: scale(1); opacity: 1; }
          100% { transform: scale(1.8); opacity: 0; }
        }
        .items-list-panel {
          flex: 1;
          display: flex;
          flex-direction: column;
          background-color: var(--clr-surface);
          padding: var(--space-6);
          border-radius: var(--radius-panel);
          box-shadow: var(--shadow-md);
          min-height: 0;
        }
        .items-list-panel h3 {
          margin: 0;
          font-size: var(--text-lg);
          font-weight: 700;
        }
        .scroll-area {
          flex: 1;
          overflow-y: auto;
          margin: var(--space-4) 0;
          display: flex;
          flex-direction: column;
          gap: var(--space-3);
        }
        .breakdown-item {
          display: flex;
          gap: var(--space-3);
          padding: var(--space-3);
          background-color: var(--clr-solene-sand);
          border-radius: var(--radius-card);
          align-items: center;
        }
        .breakdown-item img {
          width: 64px;
          height: 84px;
          object-fit: cover;
          border-radius: var(--radius-input);
        }
        .item-details {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: var(--space-1);
          min-width: 0;
        }
        .item-title {
          font-weight: 700;
          font-size: var(--text-sm);
        }
        .item-price {
          font-weight: 600;
          color: var(--clr-muted);
          font-size: var(--text-xs);
        }
        .size-selector {
          display: flex;
          flex-wrap: wrap;
          gap: var(--space-1);
          margin-top: var(--space-1);
        }
        .size-selector button {
          padding: var(--space-1) var(--space-2);
          border: 1px solid var(--clr-solene-ink);
          background-color: transparent;
          color: var(--clr-solene-ink);
          border-radius: var(--radius-badge);
          font-size: var(--text-2xs);
          cursor: pointer;
        }
        .size-selector button.active {
          background-color: var(--clr-solene-ink);
          color: var(--clr-solene-sand);
        }
        .item-add-btn {
          width: 34px;
          height: 34px;
          border-radius: var(--radius-round);
          border: 1px solid var(--clr-solene-ink);
          background-color: transparent;
          color: var(--clr-solene-ink);
          display: grid;
          place-items: center;
          cursor: pointer;
          flex-shrink: 0;
        }
        .item-add-btn.added {
          background-color: var(--clr-solene-ink);
          color: var(--clr-solene-sand);
        }
        .bundle-order-btn {
          width: 100%;
          padding: var(--space-4);
          background-color: var(--clr-solene-ink);
          color: var(--clr-solene-sand);
          border: none;
          border-radius: var(--radius-round);
          font-size: var(--text-md);
          font-weight: 800;
          cursor: pointer;
          box-shadow: var(--shadow-md);
        }

        @media (max-width: 768px) {
          .breakdown-header {
            padding: var(--space-3) var(--space-4);
          }
          .breakdown-content {
            flex-direction: column;
            padding: 0 var(--space-4) var(--space-4);
            gap: var(--space-4);
            overflow-y: auto;
          }
          .main-look-view {
            min-height: 260px;
            max-height: 320px;
            flex: none;
          }
          .items-list-panel {
            padding: var(--space-4);
          }
          .runway-overlay {
            padding: var(--space-4);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .hotspot-pulse {
            animation: none;
          }
        }
      `}</style>
    </div>
  );
};

export default Solene3DRingLookbookMotion;
