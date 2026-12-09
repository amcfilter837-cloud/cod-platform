import { motion, AnimatePresence, MotionConfig, useReducedMotion } from "framer-motion";
import React, { useState, useCallback } from "react";
import { Sparkles, Palette, Layers, Check, ShoppingBag, Eye, Wand2 } from "lucide-react";
import { formatAmount } from "../../utils/money";

interface CosmeticsProduct {
  id: string;
  name: string;
  price: number;
  comparePrice?: number;
  category: "lipstick" | "foundation" | "palette" | "blush" | "eyeshadow";
  shades: Array<{
    name: string;
    hex: string;
    swatchImage: string;
    modelImages: {
      light: string;
      medium: string;
      dark: string;
    };
    finish: "mat" | "glossy" | "satin" | "velvet" | "shimmer";
    description: string;
  }>;
  bundleOffer?: {
    title: string;
    discountPercent: number;
    itemsIncluded: string[];
    bundlePrice: number;
  };
}

interface CosmeticsSwatchStudioMotionProps {
  products: CosmeticsProduct[];
  title?: string;
  content?: Record<string, string>;
  onOrder: (product: CosmeticsProduct, selections: { shade: string; skinTone: string; isBundle?: boolean }) => void;
}

const SKIN_TONES = [
  { key: "light", label: "فاتحة", ["color"]: "var(--clr-motion-tone-light)", bg: "var(--clr-motion-tone-light-bg)" },
  { key: "medium", label: "حنطية", ["color"]: "var(--clr-motion-tone-medium)", bg: "var(--clr-motion-tone-medium-bg)" },
  { key: "dark", label: "سمراء", ["color"]: "var(--clr-motion-tone-dark)", bg: "var(--clr-motion-tone-dark-bg)" },
] as const;

const FINISH_BADGES = {
  mat: { label: "مطفي · Matte", ["color"]: "var(--clr-motion-cosmetics-ink)", bg: "var(--clr-motion-finish-mat-bg)" },
  glossy: { label: "لامع · Glossy", ["color"]: "var(--clr-motion-cosmetics)", bg: "var(--clr-motion-finish-glossy-bg)" },
  satin: { label: "ساتان · Satin", ["color"]: "var(--clr-motion-finish-satin)", bg: "var(--clr-motion-finish-satin-bg)" },
  velvet: { label: "مخمل · Velvet", ["color"]: "var(--clr-motion-finish-velvet)", bg: "var(--clr-motion-finish-velvet-bg)" },
  shimmer: { label: "برّاق · Shimmer", ["color"]: "var(--clr-motion-finish-shimmer)", bg: "var(--clr-motion-finish-shimmer-bg)" },
} as const;

const springConfig = { stiffness: 320, damping: 22, mass: 0.8 };

export const CosmeticsSwatchStudioMotion: React.FC<CosmeticsSwatchStudioMotionProps> = ({
  products,
  title = "",
  content,
  onOrder,
}) => {
  const reduceMotion = Boolean(useReducedMotion());
  const [activeProductIndex, setActiveProductIndex] = useState(0);
  const [selectedShadeIndex, setSelectedShadeIndex] = useState(0);
  const [activeSkinTone, setActiveSkinTone] = useState<"light" | "medium" | "dark">("medium");
  const [isBundleSelected, setIsBundleSelected] = useState(false);
  const [swatchAnimKey, setSwatchAnimKey] = useState(0);

  const product = products[activeProductIndex];
  const currentShade = product?.shades[selectedShadeIndex] || product?.shades[0];
  const modelImage = currentShade?.modelImages[activeSkinTone];

  const handleShadeSelect = useCallback((index: number) => {
    setSelectedShadeIndex(index);
    setSwatchAnimKey(k => k + 1);
  }, []);

  const handleOrder = useCallback(() => {
    if (product && currentShade) {
      onOrder(product, {
        shade: currentShade.name,
        skinTone: activeSkinTone,
        isBundle: isBundleSelected,
      });
    }
  }, [product, currentShade, activeSkinTone, isBundleSelected, onOrder]);

  if (!product || !currentShade) return null;

  const currentPrice = isBundleSelected && product.bundleOffer
    ? product.bundleOffer.bundlePrice
    : product.price;
  const activeSkinLabel = SKIN_TONES.find(t => t.key === activeSkinTone)?.label ?? "";
  const varFinishColor = FINISH_BADGES[currentShade.finish].color;

  return (
     <MotionConfig reducedMotion="user">
     <div className="cosmetics-swatch-studio" data-reduced-motion={reduceMotion ? "true" : undefined}>
      <div className="studio-header">
        <div className="header-titles">
          <h2 className="studio-title">{title || content?.cosmeticsTitle || ""}</h2>
          <p className="studio-subtitle">اختر درجتك المناسبة واختبرها على 3 درجات بشرة مختلفة</p>
        </div>

        {products.length > 1 && (
          <div className="product-tabs" role="tablist" aria-label="اختر المنتج">
            {products.map((p, i) => (
              <motion.button
                key={p.id}
                role="tab"
                aria-selected={activeProductIndex === i}
                className={`product-tab ${activeProductIndex === i ? "active" : ""}`}
                onClick={() => {
                  setActiveProductIndex(i);
                  setSelectedShadeIndex(0);
                  setIsBundleSelected(false);
                }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                transition={springConfig}
              >
                {p.name}
              </motion.button>
            ))}
          </div>
        )}
      </div>

      <div className="studio-main">
        <div className="preview-pane">
          <div className="model-preview">
            <AnimatePresence mode="wait">
              <motion.img
                key={`${currentShade.name}-${activeSkinTone}`}
                src={modelImage}
                alt={[product.name, currentShade.name, activeSkinLabel].filter(Boolean).join(" - ")}
                className="model-image"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.02 }}
                transition={{ duration: 0.35, ease: "easeOut" }}
              />
            </AnimatePresence>

            <div className="swatch-brushstroke-overlay">
              <motion.div
                key={swatchAnimKey}
                className="brushstroke"
                initial={{ scaleX: 0, opacity: 0 }}
                animate={{ scaleX: 1, opacity: 1 }}
                transition={{ duration: 0.5, ease: "anticipate" }}
                style={{
                  background: `linear-gradient(90deg, ${currentShade.hex} 0%, color-mix(in srgb, ${currentShade.hex} 80%, white) 100%)`,
                }}
              />
            </div>

            <div className="finish-tag" style={{
              backgroundColor: FINISH_BADGES[currentShade.finish].bg,
              ["--finish-color" as string]: varFinishColor,
            } as React.CSSProperties}>
              {FINISH_BADGES[currentShade.finish].label}
            </div>
          </div>

          <div className="skin-tone-selector">
            <span className="selector-label">معاينة على لون البشرة:</span>
            <div className="tone-pills" role="radiogroup" aria-label="اختيار درجة البشرة">
              {SKIN_TONES.map(tone => (
                <motion.button
                  key={tone.key}
                  role="radio"
                  aria-checked={activeSkinTone === tone.key}
                  className={`tone-pill ${activeSkinTone === tone.key ? "active" : ""}`}
                  onClick={() => setActiveSkinTone(tone.key)}
                  whileHover={{ scale: 1.08 }}
                  whileTap={{ scale: 0.92 }}
                  transition={springConfig}
                  style={{ "--tone-color": tone.color } as React.CSSProperties}
                >
                  <span className="tone-dot" style={{ backgroundColor: tone.color }} />
                  <span>{tone.label}</span>
                </motion.button>
              ))}
            </div>
          </div>
        </div>

        <div className="shades-pane">
          <div className="product-identity">
            <h3 className="product-title">{product.name}</h3>
            <p className="shade-description">{currentShade.description}</p>
          </div>

          <div className="shades-section">
            <div className="shades-header">
              <Palette size={18} className="me-1" aria-hidden="true" />
              <span>اختر الدرجة ({selectedShadeIndex + 1} من {product.shades.length}):</span>
              <strong className="current-shade-name">{currentShade.name}</strong>
            </div>

            <div className="shades-grid" role="radiogroup" aria-label="درجات الألوان المتاحة">
              {product.shades.map((shade, i) => (
                <motion.button
                  key={shade.name}
                  role="radio"
                  aria-checked={selectedShadeIndex === i}
                  className={`shade-circle ${selectedShadeIndex === i ? "selected" : ""}`}
                  style={{ backgroundColor: shade.hex }}
                  onClick={() => handleShadeSelect(i)}
                  whileHover={{ scale: 1.15 }}
                  whileTap={{ scale: 0.9 }}
                  transition={springConfig}
                  aria-label={shade.name}
                >
                  {selectedShadeIndex === i && (
                    <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="shade-check">
                      <Check size={16} />
                    </motion.span>
                  )}
                </motion.button>
              ))}
            </div>
          </div>

          {product.bundleOffer && (
            <motion.div
              className={`bundle-banner ${isBundleSelected ? "active" : ""}`}
              onClick={() => setIsBundleSelected(!isBundleSelected)}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              transition={springConfig}
            >
              <div className="bundle-checkbox">
                <input
                  type="checkbox"
                  checked={isBundleSelected}
                  onChange={() => {}}
                  aria-label={content?.cosmeticsBundleAriaLabel ?? ""}
                />
              </div>
              <div className="bundle-info">
                <div className="bundle-badge">
                  <Wand2 size={14} className="me-1" aria-hidden="true" />
                  وفر {product.bundleOffer.discountPercent}%
                </div>
                <h4 className="bundle-title">{product.bundleOffer.title}</h4>
                <p className="bundle-includes">
                  يشمل: {product.bundleOffer.itemsIncluded.join(" + ")}
                </p>
              </div>
              <div className="bundle-price-tag">
                <span className="bundle-price">{formatAmount(product.bundleOffer.bundlePrice)} دج</span>
                <span className="single-price">{formatAmount(product.price)} دج</span>
              </div>
            </motion.div>
          )}

          <div className="checkout-section">
            <div className="price-display">
              <span className="final-price">{formatAmount(currentPrice)} دج</span>
              {!isBundleSelected && product.comparePrice && (
                <span className="compare-price">{formatAmount(product.comparePrice)} دج</span>
              )}
            </div>

            <motion.button
              className="order-btn"
              onClick={handleOrder}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              transition={springConfig}
            >
              <ShoppingBag size={18} className="me-1" aria-hidden="true" />
              {isBundleSelected ? "اطلب الطقم الكامل بخصم" : "اطلب الدرجة المختارة"} · COD
            </motion.button>
          </div>
        </div>
      </div>

      <style>{`
        .cosmetics-swatch-studio {
          --pink: var(--clr-motion-cosmetics);
          --accent: var(--clr-motion-cosmetics-accent);
          background: var(--clr-motion-cosmetics-bg);
          border-radius: var(--radius-panel);
          padding: 2rem;
          position: relative;
          overflow: hidden;
        }
        .studio-header {
          display: flex;
          flex-direction: column;
          gap: 1.25rem;
          margin-bottom: 2rem;
        }
        .studio-title {
          font-size: var(--text-2xl);
          font-weight: 800;
          color: var(--clr-motion-cosmetics-ink);
          margin: 0 0 0.375rem;
        }
        .studio-subtitle {
          color: var(--clr-motion-cosmetics-muted);
          font-size: 0.9375rem;
          margin: 0;
        }
        .product-tabs {
          display: flex;
          flex-wrap: wrap;
          gap: 0.5rem;
        }
        .product-tab {
          padding: 0.625rem 1.25rem;
          border-radius: var(--radius-round);
          border: 2px solid var(--clr-border);
          background: var(--clr-bg);
          color: var(--clr-muted);
          font-weight: 600;
          font-size: 0.875rem;
          cursor: pointer;
        }
        .product-tab.active {
          border-color: var(--pink);
          background: var(--pink);
          color: var(--clr-on-primary);
          box-shadow: var(--shadow-motion-cosmetics);
        }

        .studio-main {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 2.5rem;
          align-items: start;
        }

        .preview-pane {
          display: flex;
          flex-direction: column;
          gap: 1.25rem;
        }
        .model-preview {
          position: relative;
          aspect-ratio: 4/5;
          border-radius: var(--radius-panel);
          overflow: hidden;
          box-shadow: var(--shadow-lg);
          background: var(--clr-plate);
        }
        .model-image {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .swatch-brushstroke-overlay {
          position: absolute;
          bottom: 1.5rem;
          left: 1.5rem;
          right: 1.5rem;
          height: 36px;
          pointer-events: none;
        }
        .brushstroke {
          width: 100%;
          height: 100%;
          border-radius: var(--radius-round);
          transform-origin: left center;
          box-shadow: 0 4px 14px rgba(0,0,0,0.2);
        }
        .finish-tag {
          position: absolute;
          top: 1rem;
          right: 1rem;
          padding: 0.375rem 0.875rem;
          border-radius: var(--radius-round);
          font-size: 0.75rem;
          font-weight: 700;
          color: var(--finish-color);
          backdrop-filter: blur(8px);
        }

        .skin-tone-selector {
          display: flex;
          flex-direction: column;
          gap: 0.625rem;
        }
        .selector-label {
          font-size: 0.875rem;
          font-weight: 600;
          color: var(--clr-motion-cosmetics-text);
        }
        .tone-pills {
          display: flex;
          gap: 0.625rem;
        }
        .tone-pill {
          flex: 1;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          padding: 0.625rem;
          border-radius: var(--radius-input);
          border: 2px solid var(--clr-border);
          background: var(--clr-bg);
          color: var(--clr-ink);
          font-size: 0.875rem;
          font-weight: 600;
          cursor: pointer;
        }
        .tone-pill.active {
          border-color: var(--tone-color);
          background: var(--tone-color);
          color: var(--clr-on-primary);
          box-shadow: var(--shadow-sm);
        }
        .tone-dot {
          width: 16px;
          height: 16px;
          border-radius: var(--radius-round);
          border: 1px solid var(--clr-border);
        }

        .shades-pane {
          display: flex;
          flex-direction: column;
          gap: 1.75rem;
        }
        .product-identity .product-title {
          font-size: var(--text-2xl);
          font-weight: 800;
          color: var(--clr-motion-cosmetics-ink);
          margin: 0 0 0.5rem;
        }
        .shade-description {
          color: var(--clr-motion-cosmetics-subtext);
          font-size: 0.9375rem;
          line-height: 1.6;
          margin: 0;
        }

        .shades-section {
          background: var(--clr-bg);
          border-radius: var(--radius-card);
          padding: 1.25rem;
          box-shadow: 0 4px 20px rgba(0,0,0,0.04);
        }
        .shades-header {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.9375rem;
          color: var(--clr-motion-cosmetics-text);
          margin-bottom: 1rem;
        }
        .current-shade-name {
          color: var(--pink);
          margin-right: auto;
        }
        .shades-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(44px, 1fr));
          gap: 0.75rem;
        }
        .shade-circle {
          aspect-ratio: 1/1;
          border-radius: var(--radius-round);
          border: 3px solid var(--clr-clear);
          cursor: pointer;
          position: relative;
          box-shadow: var(--shadow-sm);
        }
        .shade-circle.selected {
          border-color: var(--pink);
          box-shadow: 0 0 0 3px white, 0 0 0 6px var(--pink);
        }
        .shade-check {
          position: absolute;
          inset: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--clr-on-primary);
          text-shadow: 0 1px 2px var(--clr-overlay);
        }

        .bundle-banner {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 1.25rem;
          border-radius: var(--radius-card);
          border: 2px solid var(--clr-motion-cosmetics-accent);
          background: var(--clr-plate);
          cursor: pointer;
        }
        .bundle-banner.active {
          border-color: var(--pink);
          background: var(--clr-bg);
          box-shadow: var(--shadow-motion-cosmetics);
        }
        .bundle-checkbox input {
          width: 20px;
          height: 20px;
          accent-color: var(--pink);
        }
        .bundle-info {
          flex: 1;
        }
        .bundle-badge {
          display: inline-flex;
          align-items: center;
          padding: 0.25rem 0.625rem;
          border-radius: var(--radius-round);
          background: var(--pink);
          color: var(--clr-on-primary);
          font-size: 0.6875rem;
          font-weight: 700;
          margin-bottom: 0.375rem;
        }
        .bundle-title {
          font-size: 0.9375rem;
          font-weight: 700;
          color: var(--clr-motion-cosmetics-bundle-title);
          margin: 0 0 0.25rem;
        }
        .bundle-includes {
          font-size: 0.8125rem;
          color: var(--clr-motion-cosmetics-bundle-sub);
          margin: 0;
        }
        .bundle-price-tag {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
        }
        .bundle-price {
          font-size: var(--text-lg);
          font-weight: 800;
          color: var(--pink);
        }
        .single-price {
          font-size: 0.75rem;
          color: var(--clr-motion-cosmetics-faint);
          text-decoration: line-through;
        }

        .checkout-section {
          display: flex;
          flex-direction: column;
          gap: 1rem;
          margin-top: auto;
        }
        .price-display {
          display: flex;
          align-items: baseline;
          gap: 0.75rem;
        }
        .final-price {
          font-size: var(--text-3xl);
          font-weight: 800;
          color: var(--clr-motion-cosmetics-ink);
        }
        .compare-price {
          font-size: var(--text-lg);
          color: var(--clr-motion-cosmetics-faint);
          text-decoration: line-through;
        }
        .order-btn {
          width: 100%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 1.125rem;
          border-radius: var(--radius-btn);
          border: none;
          background: var(--clr-motion-cosmetics-btn);
          color: var(--clr-on-primary);
          font-weight: 800;
          font-size: 1.0625rem;
          cursor: pointer;
          box-shadow: var(--shadow-motion-cosmetics);
        }

        @media (max-width: 850px) {
          .studio-main {
            grid-template-columns: 1fr;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .cosmetics-swatch-studio * {
            animation: none !important;
            transition: none !important;
          }
          .brushstroke {
            transform: none !important;
          }
        }
      `}</style>
    </div>
    </MotionConfig>
  );
};

export default CosmeticsSwatchStudioMotion;