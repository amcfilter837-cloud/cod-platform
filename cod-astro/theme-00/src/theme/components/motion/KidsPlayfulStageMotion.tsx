import { motion, AnimatePresence, MotionConfig, useReducedMotion } from "framer-motion";
import React, { useState, useCallback } from "react";
import { ChevronLeft, ChevronRight, Palette, Ruler, Baby } from "lucide-react";
import { formatAmount } from "../../utils/money";

interface ProductForShowcase {
  id: string;
  name: string;
  price: number;
  comparePrice?: number;
  images: string[];
  colors: Array<{ name: string; hex: string; imageIndex: number }>;
  sizes: Array<{ label: string; ageRange: string; heightCm: string; stock: number }>;
  ageGroup: "0-12m" | "1-3y" | "4-7y" | "8-12y";
}

interface KidsPlayfulStageMotionProps {
  products: ProductForShowcase[];
  title?: string;
  content?: Record<string, string>;
  onOrder: (product: ProductForShowcase, selections: { "color": string; size: string }) => void;
}

const AGE_GROUPS = [
  { key: "0-12m", label: "0-12 شهر", icon: Baby, ["color"]: "var(--clr-motion-kids-age-0)" },
  { key: "1-3y", label: "1-3 سنوات", icon: Baby, ["color"]: "var(--clr-motion-kids-age-1)" },
  { key: "4-7y", label: "4-7 سنوات", icon: Baby, ["color"]: "var(--clr-motion-kids-age-4)" },
  { key: "8-12y", label: "8-12 سنوات", icon: Baby, ["color"]: "var(--clr-motion-kids-age-8)" },
] as const;

const springConfig = { stiffness: 350, damping: 24, mass: 0.8 };

export const KidsPlayfulStageMotion: React.FC<KidsPlayfulStageMotionProps> = ({
  products,
  title = "",
  content,
  onOrder,
}) => {
  const reduceMotion = Boolean(useReducedMotion());
  const [activeAgeGroup, setActiveAgeGroup] = useState<"0-12m" | "1-3y" | "4-7y" | "8-12y">("0-12m");
  const [focusedProduct, setFocusedProduct] = useState<ProductForShowcase | null>(null);
  const [selectedColor, setSelectedColor] = useState<string>("");
  const [selectedSize, setSelectedSize] = useState<string>("");
  const [viewMode, setViewMode] = useState<"front" | "back">("front");
  const [colorWipeProgress, setColorWipeProgress] = useState(0);

  const filteredProducts = products.filter(p => p.ageGroup === activeAgeGroup);
  const displayProduct = focusedProduct || filteredProducts[0];

  const handleColorChange = useCallback((colorName: string, imageIndex: number) => {
    setSelectedColor(colorName);
    setColorWipeProgress(0);
    setTimeout(() => setColorWipeProgress(1), 50);
  }, []);

  const handleSizeChange = useCallback((sizeLabel: string) => {
    setSelectedSize(sizeLabel);
  }, []);

  const handleOrder = useCallback(() => {
    if (displayProduct && selectedColor && selectedSize) {
      onOrder(displayProduct, { ["color"]: selectedColor, size: selectedSize });
    }
  }, [displayProduct, selectedColor, selectedSize, onOrder]);

  const closeFocus = useCallback(() => {
    setFocusedProduct(null);
    setSelectedColor("");
    setSelectedSize("");
    setViewMode("front");
  }, []);

  if (!displayProduct) return null;

  const currentImage = displayProduct.images[viewMode === "back" && displayProduct.images.length > 1 ? 1 : 0];
  const viewLabel = viewMode === "front" ? content?.frontViewLabel : content?.backViewLabel;

  return (
    <MotionConfig reducedMotion="user">
    <div className="kids-playful-stage" style={{ "--age-color": AGE_GROUPS.find(g => g.key === activeAgeGroup)?.color } as React.CSSProperties}>
      <div className="stage-header">
        <h2 className="stage-title">{title || content?.kidsTitle || ""}</h2>
        <div className="age-group-pills" role="tablist" aria-label="فلترة حسب الفئة العمرية">
          {AGE_GROUPS.map(group => (
            <motion.button
              key={group.key}
              role="tab"
              aria-selected={activeAgeGroup === group.key}
              className={`age-pill ${activeAgeGroup === group.key ? "active" : ""}`}
              style={{ "--pill-color": group.color } as React.CSSProperties}
              onClick={() => {
                setActiveAgeGroup(group.key);
                setFocusedProduct(null);
              }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              transition={springConfig}
            >
              <group.icon size={14} className="me-1" aria-hidden="true" />
              {group.label}
            </motion.button>
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {focusedProduct ? (
          <motion.div
            key="focused"
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: -20 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="focused-view"
          >
            <button className="close-focus" onClick={closeFocus} aria-label="إغلاق العرض المركز">
              ×
            </button>

            <div className="focused-content">
              <div className="focused-gallery">
                <div className="gallery-main" style={{ "--wipe-progress": colorWipeProgress } as React.CSSProperties}>
                  <motion.img
                    src={currentImage}
                    alt={[displayProduct.name, viewLabel].filter(Boolean).join(" - ")}
                    className="product-image"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.3 }}
                    style={{
                      clipPath: `polygon(0 0, calc(${colorWipeProgress} * 100%) 0, calc(${colorWipeProgress} * 100%) 100%, 0 100%)`
                    }}
                  />
                  <div className="color-wipe-overlay" style={{ opacity: colorWipeProgress }} />
                </div>

                <div className="gallery-controls">
                  <motion.button
                    className="view-toggle"
                    onClick={() => setViewMode(v => v === "front" ? "back" : "front")}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    aria-label={viewMode === "front" ? "عرض الظهر" : "عرض الواجهة"}
                  >
                    <motion.span
                      animate={{ rotate: viewMode === "front" ? 0 : 180 }}
                      transition={springConfig}
                    >
                      <ChevronRight size={20} />
                    </motion.span>
                    <span>{viewMode === "front" ? "الظهر" : "الواجهة"}</span>
                  </motion.button>
                </div>
              </div>

              <div className="focused-info">
                <h3 className="focused-name">{displayProduct.name}</h3>

                <div className="focused-price">
                  <span className="current-price">{formatAmount(displayProduct.price)} دج</span>
                  {displayProduct.comparePrice && (
                    <span className="compare-price">{formatAmount(displayProduct.comparePrice)} دج</span>
                  )}
                </div>

                <div className="color-swatches" role="group" aria-label="اختيار اللون">
                  <Palette size={16} className="me-1" aria-hidden="true" />
                  <span className="swatch-label">اللون:</span>
                  <div className="swatch-row">
                    {displayProduct.colors.map((c, i) => (
                      <motion.button
                        key={c.name}
                        className={`color-swatch ${selectedColor === c.name ? "selected" : ""}`}
                        style={{
                          backgroundColor: c.hex,
                          borderColor: selectedColor === c.name ? c.hex : "transparent"
                        }}
                        onClick={() => handleColorChange(c.name, c.imageIndex)}
                        whileHover={{ scale: 1.15 }}
                        whileTap={{ scale: 0.9 }}
                        transition={springConfig}
                        aria-label={c.name}
                        aria-pressed={selectedColor === c.name}
                      >
                        {selectedColor === c.name && <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="check">✓</motion.span>}
                      </motion.button>
                    ))}
                  </div>
                </div>

                <div className="size-guide" role="group" aria-label="اختيار المقاس">
                  <div className="size-header">
                    <Ruler size={16} className="me-1" aria-hidden="true" />
                    <span>دليل المقاسات (الطول / العمر)</span>
                  </div>
                  <div className="size-pills">
                    {displayProduct.sizes.map(size => (
                      <motion.button
                        key={size.label}
                        className={`size-pill ${selectedSize === size.label ? "selected" : size.stock === 0 ? "out-of-stock" : ""}`}
                        onClick={() => size.stock > 0 && handleSizeChange(size.label)}
                        disabled={size.stock === 0}
                        whileHover={{ scale: 1.08 }}
                        whileTap={{ scale: 0.92 }}
                        transition={springConfig}
                        aria-label={[size.label, size.ageRange, size.heightCm].filter(Boolean).join(" - ")}
                        aria-pressed={selectedSize === size.label}
                      >
                        <span className="size-main">{size.label}</span>
                        <span className="size-sub">{size.ageRange} • {size.heightCm} سم</span>
                        {size.stock === 0 && <span className="stock-badge">نفد</span>}
                      </motion.button>
                    ))}
                  </div>
                </div>

                <motion.button
                  className="order-btn"
                  onClick={handleOrder}
                  disabled={!selectedColor || !selectedSize}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  transition={springConfig}
                >
                  اطلب الآن · الدفع عند الاستلام
                </motion.button>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="rail"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="rail-view"
          >
            <div className="rail-track" role="list" aria-label="منتجات الأطفال">
              {filteredProducts.slice(0, 8).map((product, index) => (
                <motion.div
                  key={product.id}
                  role="listitem"
                  className="rail-card"
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: reduceMotion ? 0 : Math.min(index * 0.03, 0.12), ...(reduceMotion ? { duration: 0 } : springConfig) }}
                  whileHover={{ y: -8, scale: 1.02 }}
                  onClick={() => {
                    setSelectedColor(product.colors[0]?.name || "");
                    setSelectedSize(product.sizes[0]?.label || "");
                    setFocusedProduct(product);
                  }}
                >
                  <div className="card-image">
                    <img src={product.images[0]} alt={product.name} loading="lazy" />
                    <span className="age-badge" style={{ backgroundColor: AGE_GROUPS.find(g => g.key === product.ageGroup)?.color }}>
                      {AGE_GROUPS.find(g => g.key === product.ageGroup)?.label}
                    </span>
                  </div>
                  <div className="card-info">
                    <h4 className="card-name">{product.name}</h4>
                    <div className="card-price">
                      <span className="current">{formatAmount(product.price)} دج</span>
                      {product.comparePrice && <span className="compare">{formatAmount(product.comparePrice)} دج</span>}
                    </div>
                    <div className="card-colors">
                      {product.colors.slice(0, 4).map(c => (
                        <span key={c.name} className="mini-swatch" style={{ backgroundColor: c.hex }} title={c.name} />
                      ))}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            <motion.p className="rail-hint" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: reduceMotion ? 0 : 0.12 }}>
              اضغط على أي منتج لعرض التفاصيل والمقاسات
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        .kids-playful-stage {
          background: var(--clr-motion-kids-bg);
          border-radius: var(--radius-panel);
          padding: 1.5rem;
          position: relative;
          overflow: hidden;
        }
        .kids-playful-stage::before {
          content: "";
          position: absolute;
          top: -50%;
          right: -20%;
          width: 80%;
          height: 80%;
          background: radial-gradient(ellipse, var(--age-color) 0%, transparent 70%);
          opacity: 0.08;
          pointer-events: none;
          z-index: 0;
        }
        .stage-header {
          display: flex;
          flex-direction: column;
          gap: 1rem;
          position: relative;
          z-index: 1;
        }
        .stage-title {
          font-size: var(--text-2xl);
          font-weight: 800;
          color: var(--clr-motion-kids-ink);
          margin: 0;
        }
        .age-group-pills {
          display: flex;
          flex-wrap: wrap;
          gap: 0.5rem;
        }
        .age-pill {
          display: inline-flex;
          align-items: center;
          gap: 0.375rem;
          padding: 0.5rem 1rem;
          border-radius: var(--radius-round);
          border: 2px solid var(--pill-color);
          background: var(--clr-bg);
          color: var(--pill-color);
          font-weight: 600;
          font-size: 0.875rem;
          cursor: pointer;
          transition: all 0.2s ease;
        }
        .age-pill.active {
          background: var(--pill-color);
          color: var(--clr-on-primary);
          box-shadow: 0 4px 14px color-mix(in srgb, var(--pill-color) 40%, transparent);
        }
        .age-pill:focus-visible {
          outline: 2px solid var(--pill-color);
          outline-offset: 2px;
        }

        .rail-view {
          position: relative;
          z-index: 1;
        }
        .rail-track {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
          gap: 1rem;
        }
        .rail-card {
          background: var(--clr-bg);
          border-radius: var(--radius-card);
          overflow: hidden;
          box-shadow: 0 4px 20px rgba(0,0,0,0.08);
          cursor: pointer;
          transition: box-shadow 0.2s ease;
        }
        .rail-card:hover {
          box-shadow: 0 12px 32px rgba(0,0,0,0.12);
        }
        .card-image {
          position: relative;
          aspect-ratio: 3/4;
          overflow: hidden;
        }
        .card-image img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.3s ease;
        }
        .rail-card:hover .card-image img {
          transform: scale(1.05);
        }
        .age-badge {
          position: absolute;
          top: 0.5rem;
          left: 0.5rem;
          padding: 0.25rem 0.5rem;
          border-radius: var(--radius-round);
          font-size: 0.625rem;
          font-weight: 700;
          color: var(--clr-on-primary);
          text-transform: uppercase;
        }
        .card-info {
          padding: 1rem;
        }
        .card-name {
          font-size: 0.875rem;
          font-weight: 600;
          color: var(--clr-motion-kids-ink);
          margin: 0 0 0.5rem;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        .card-price {
          display: flex;
          align-items: baseline;
          gap: 0.5rem;
          margin-bottom: 0.5rem;
        }
        .card-price .current {
          font-weight: 700;
          color: var(--clr-motion-kids-price);
        }
        .card-price .compare {
          font-size: 0.75rem;
          color: var(--clr-motion-kids-faint);
          text-decoration: line-through;
        }
        .card-colors {
          display: flex;
          gap: 0.375rem;
        }
        .mini-swatch {
          width: 16px;
          height: 16px;
          border-radius: var(--radius-round);
          border: 2px solid var(--clr-on-primary);
          box-shadow: var(--shadow-sm);
        }
        .rail-hint {
          text-align: center;
          color: var(--clr-muted);
          font-size: 0.875rem;
          margin-top: 1.5rem;
        }

        .focused-view {
          position: fixed;
          inset: 0;
          z-index: 100;
          background: var(--clr-overlay);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 1rem;
          overflow-y: auto;
        }
        .close-focus {
          position: absolute;
          top: 1rem;
          right: 1rem;
          width: 44px;
          height: 44px;
          border-radius: var(--radius-round);
          background: var(--clr-bg);
          border: none;
          font-size: var(--text-2xl);
          cursor: pointer;
          box-shadow: 0 4px 14px rgba(0,0,0,0.15);
          z-index: 10;
        }
        .focused-content {
          background: var(--clr-bg);
          border-radius: var(--radius-panel);
          max-width: 900px;
          width: 100%;
          max-height: 90vh;
          overflow-y: auto;
          position: relative;
          z-index: 1;
        }
        .focused-gallery {
          position: relative;
          aspect-ratio: 3/4;
          overflow: hidden;
        }
        .gallery-main {
          width: 100%;
          height: 100%;
          position: relative;
        }
        .product-image {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .color-wipe-overlay {
          position: absolute;
          inset: 0;
          background: var(--selected-color, currentColor);
          mix-blend-mode: color;
          pointer-events: none;
        }
        .gallery-controls {
          position: absolute;
          bottom: 1rem;
          left: 50%;
          transform: translateX(-50%);
        }
        .view-toggle {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.5rem 1rem;
          border-radius: var(--radius-round);
          background: var(--clr-bg);
          border: none;
          box-shadow: 0 4px 14px rgba(0,0,0,0.15);
          font-weight: 600;
          color: var(--clr-motion-kids-ink);
          cursor: pointer;
        }
        .focused-info {
          padding: 1.5rem;
        }
        .focused-name {
          font-size: var(--text-2xl);
          font-weight: 700;
          color: var(--clr-motion-kids-ink);
          margin: 0 0 1rem;
        }
        .focused-price {
          display: flex;
          align-items: baseline;
          gap: 0.75rem;
          margin-bottom: 1.5rem;
        }
        .current-price {
          font-size: var(--text-2xl);
          font-weight: 800;
          color: var(--clr-motion-kids-price);
        }
        .compare-price {
          font-size: var(--text-md);
          color: var(--clr-motion-kids-faint);
          text-decoration: line-through;
        }
        .swatch-label {
          font-weight: 600;
          color: var(--clr-motion-kids-ink);
          margin-bottom: 0.5rem;
          display: block;
        }
        .swatch-row {
          display: flex;
          flex-wrap: wrap;
          gap: 0.5rem;
        }
        .color-swatch {
          width: 40px;
          height: 40px;
          border-radius: var(--radius-input);
          border: 3px solid var(--clr-clear);
          cursor: pointer;
          position: relative;
          overflow: hidden;
        }
        .color-swatch.selected {
          border-color: currentColor;
          box-shadow: 0 0 0 3px white, 0 0 0 6px currentColor;
        }
        .color-swatch .check {
          position: absolute;
          inset: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--clr-on-primary);
          font-weight: bold;
          text-shadow: 0 1px 2px var(--clr-overlay);
        }
        .size-guide {
          margin-top: 1.5rem;
          padding-top: 1.5rem;
          border-top: 1px solid var(--clr-border);
        }
        .size-header {
          display: inline-flex;
          align-items: center;
          font-weight: 600;
          color: var(--clr-motion-kids-ink);
          margin-bottom: 0.75rem;
        }
        .size-pills {
          display: flex;
          flex-wrap: wrap;
          gap: 0.5rem;
        }
        .size-pill {
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 0.75rem 1rem;
          border-radius: var(--radius-input);
          border: 2px solid var(--clr-border);
          background: var(--clr-bg);
          cursor: pointer;
          min-width: 80px;
          transition: all 0.2s ease;
        }
        .size-pill:hover:not(.out-of-stock) {
          border-color: var(--clr-motion-kids);
          background: var(--clr-motion-kids-accent);
        }
        .size-pill.selected {
          border-color: var(--clr-motion-kids);
          background: var(--clr-motion-kids-accent);
          box-shadow: var(--shadow-motion-kids);
        }
        .size-pill.out-of-stock {
          opacity: 0.5;
          cursor: not-allowed;
        }
        .size-main {
          font-weight: 700;
          color: var(--clr-ink);
        }
        .size-sub {
          font-size: 0.7rem;
          color: var(--clr-motion-kids-muted);
        }
        .stock-badge {
          font-size: 0.625rem;
          color: var(--clr-motion-kids-danger);
          font-weight: 600;
        }
        .order-btn {
          width: 100%;
          margin-top: 1.5rem;
          padding: 1rem;
          border-radius: var(--radius-btn);
          border: none;
          background: var(--clr-motion-kids-btn);
          color: var(--clr-on-primary);
          font-weight: 800;
          font-size: var(--text-md);
          cursor: pointer;
          box-shadow: var(--shadow-motion-kids);
        }
        .order-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
        .order-btn:focus-visible {
          outline: 2px solid var(--clr-motion-kids);
          outline-offset: 2px;
        }

        @media (prefers-reduced-motion: reduce) {
          .kids-playful-stage *,
          .focused-view * {
            animation: none !important;
            transition: none !important;
          }
        }
      `}</style>
    </div>
    </MotionConfig>
  );
};

export default KidsPlayfulStageMotion;