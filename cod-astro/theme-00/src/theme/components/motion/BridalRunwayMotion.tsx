import { motion, AnimatePresence, MotionConfig, useReducedMotion } from "framer-motion";
import React, { useState, useCallback } from "react";
import { ChevronLeft, ChevronRight, Sparkles, Eye, Ruler, Calendar, MessageSquare } from "lucide-react";
import { formatAmount } from "../../utils/money";

interface BridalProduct {
  id: string;
  name: string;
  price: number;
  images: {
    front: string;
    back: string;
    train: string;
    detail?: string;
  };
  silhouette: "princesse" | "sirene" | "a-line" | "empire" | "ballgown";
  colors: Array<{ name: string; hex: string; label: string }>;
  details: {
    fabric: string;
    neckline: string;
    sleeves: string;
    trainLength: string;
    embellishments: string;
  };
}

interface BridalRunwayMotionProps {
  products: BridalProduct[];
  title?: string;
  content?: Record<string, string>;
  onOrder: (product: BridalProduct, selections: { "color": string; measurements?: string; fittingDate?: string }) => void;
}

const SILHOUETTE_PILLS = [
  { key: "princesse", label: "أميرة", icon: Sparkles, desc: "تنورة واسعة من الخصر" },
  { key: "sirene", label: "حورية", icon: Sparkles, desc: "ضيقة حتى الركبة ثم تنساب" },
  { key: "a-line", label: "قصة A", icon: Sparkles, desc: "كلاسيكية تناسب كل القامات" },
  { key: "empire", label: "إمباير", icon: Sparkles, desc: "خصر مرتفع تحت الصدر" },
  { key: "ballgown", label: "فستان كرة", icon: Sparkles, desc: "تنورة ضخمة جداً" },
] as const;

const VIEWS = [
  { key: "front", label: "الواجهة", icon: Eye },
  { key: "back", label: "الظهر", icon: Eye },
  { key: "train", label: "الذيل", icon: Sparkles },
] as const;

const springConfig = { stiffness: 300, damping: 22, mass: 0.9 };

export const BridalRunwayMotion: React.FC<BridalRunwayMotionProps> = ({
  products,
  title = "",
  content,
  onOrder,
}) => {
  const reduceMotion = Boolean(useReducedMotion());
  const [activeIndex, setActiveIndex] = useState(0);
  const [activeView, setActiveView] = useState<"front" | "back" | "train">("front");
  const [focused, setFocused] = useState(false);
  const [selectedColor, setSelectedColor] = useState<string>("");
  const [measurements, setMeasurements] = useState("");
  const [fittingDate, setFittingDate] = useState("");

  const product = products[activeIndex];
  const currentImage = product ? product.images[activeView] : "";
  const activeViewLabel = VIEWS.find(v => v.key === activeView)?.label ?? "";

  const handleOrder = useCallback(() => {
    if (product && selectedColor) {
      onOrder(product, { ["color"]: selectedColor, measurements: measurements || undefined, fittingDate: fittingDate || undefined });
    }
  }, [product, selectedColor, measurements, fittingDate, onOrder]);

  const nextProduct = useCallback(() => {
    if (!products.length) return;
    setActiveIndex(i => (i + 1) % products.length);
    setFocused(false);
  }, [products.length]);

  const prevProduct = useCallback(() => {
    if (!products.length) return;
    setActiveIndex(i => (i - 1 + products.length) % products.length);
    setFocused(false);
  }, [products.length]);

  if (!product) return null;

  return (
     <MotionConfig reducedMotion="user">
     <div className="bridal-runway">
      <div className="runway-header">
        <h2 className="runway-title">{title || content?.bridalTitle || ""}</h2>
        <div className="silhouette-filter" role="tablist" aria-label="فلترة حسب القصة">
          {SILHOUETTE_PILLS.map(s => (
            <motion.button
              key={s.key}
              role="tab"
              aria-selected={product.silhouette === s.key}
              className={`silhouette-pill ${product.silhouette === s.key ? "active" : ""}`}
              onClick={() => {
                const idx = products.findIndex(p => p.silhouette === s.key);
                if (idx !== -1) setActiveIndex(idx);
              }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              transition={springConfig}
            >
              <s.icon size={14} className="me-1" aria-hidden="true" />
              {s.label}
              <span className="silhouette-desc">{s.desc}</span>
            </motion.button>
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {focused ? (
          <motion.div
            key="focused"
            initial={{ opacity: 0, scale: 0.92, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: -30 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            className="focused-modal"
          >
            <div className="modal-backdrop" onClick={() => setFocused(false)} />
            <div className="modal-content">
              <button className="modal-close" onClick={() => setFocused(false)} aria-label="إغلاق">
                ×
              </button>

              <div className="modal-gallery">
                <motion.div
                  className="gallery-viewport"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.3 }}
                >
                  <motion.img
                    src={currentImage}
                    alt={activeViewLabel ? [product.name, activeViewLabel].join(" - ") : product.name}
                    className="gallery-image"
                    initial={{ scale: 1.05 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 0.6, ease: "easeOut" }}
                  />
                </motion.div>

                <div className="view-pills" role="tablist" aria-label="اختيار زاوية العرض">
                  {VIEWS.map(v => (
                    <motion.button
                      key={v.key}
                      role="tab"
                      aria-selected={activeView === v.key}
                      className={`view-pill ${activeView === v.key ? "active" : ""}`}
                      onClick={() => setActiveView(v.key)}
                      whileHover={{ scale: 1.08 }}
                      whileTap={{ scale: 0.92 }}
                      transition={springConfig}
                    >
                      <v.icon size={14} className="me-1" aria-hidden="true" />
                      {v.label}
                    </motion.button>
                  ))}
                </div>
              </div>

              <div className="modal-details">
                <h3 className="modal-name">{product.name}</h3>
                <div className="modal-silhouette">
                  <span className="silhouette-badge" style={{ background: "var(--gold)" }}>
                    قصة {SILHOUETTE_PILLS.find(s => s.key === product.silhouette)?.label}
                  </span>
                </div>

                <div className="modal-price">
                  <span className="price-value">{formatAmount(product.price)} دج</span>
                  <span className="price-note">السعر يشمل الفستان فقط — الإكسسوارات تباع منفصلة</span>
                </div>

                <div className="color-selector" role="group" aria-label="اختيار لون الفستان">
                  <label className="selector-label">
                    <Sparkles size={16} className="me-1" aria-hidden="true" />
                    اختر اللون:
                  </label>
                  <div className="color-options">
                    {product.colors.map(c => (
                      <motion.button
                        key={c.name}
                        className={`bridal-color ${selectedColor === c.name ? "selected" : ""}`}
                        style={{ backgroundColor: c.hex }}
                        onClick={() => setSelectedColor(c.name)}
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        transition={springConfig}
                        aria-label={c.label}
                        aria-pressed={selectedColor === c.name}
                      >
                        {selectedColor === c.name && <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="check">✓</motion.span>}
                      </motion.button>
                    ))}
                  </div>
                  {selectedColor && (
                    <p className="selected-color-name">
                      اللون المحدد: <strong>{product.colors.find(c => c.name === selectedColor)?.label}</strong>
                    </p>
                  )}
                </div>

                <div className="details-grid">
                  {Object.entries(product.details).map(([key, value]) => (
                    <div key={key} className="detail-item">
                      <span className="detail-label">{key}</span>
                      <span className="detail-value">{value}</span>
                    </div>
                  ))}
                </div>

                <div className="custom-measurements">
                  <label className="section-label">
                    <Ruler size={18} className="me-1" aria-hidden="true" />
                    قياسات مخصصة (اختياري)
                  </label>
                  <textarea
                    className="measurements-input"
                    placeholder={content?.measurementsPlaceholder ?? ""}
                    value={measurements}
                    onChange={e => setMeasurements(e.target.value)}
                    rows={3}
                    aria-label={content?.measurementsAriaLabel ?? ""}
                  />
                  <p className="measurements-note">سيتواصل معك فريق التفصيل لتأكيد القياسات قبل القص.</p>
                </div>

                <div className="fitting-scheduler">
                  <label className="section-label">
                    <Calendar size={18} className="me-1" aria-hidden="true" />
                    حجز موعد قياس (اختياري)
                  </label>
                  <input
                    type="date"
                    className="fitting-input"
                    value={fittingDate}
                    onChange={e => setFittingDate(e.target.value)}
                    min={new Date().toISOString().split("T")[0]}
                    aria-label={content?.fittingDateAriaLabel ?? ""}
                  />
                </div>

                <motion.button
                  className="modal-order-btn"
                  onClick={handleOrder}
                  disabled={!selectedColor}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  transition={springConfig}
                >
                  تأكيد الطلب · الدفع عند الاستلام
                </motion.button>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="runway"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="runway-view"
            onClick={() => setFocused(true)}
          >
            <div className="runway-stage">
              <motion.div
                className="runway-spotlight"
                animate={{ x: [0, 10, 0], y: [0, -5, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              />

              <motion.div
                className="product-showcase"
                initial={{ y: 50, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.6, ease: "easeOut" }}
                key={product.id}
              >
                <div className="showcase-image-wrapper">
                  <img
                    src={product.images.front}
                    alt={product.name}
                    className="showcase-image"
                    loading="eager"
                    fetchPriority="high"
                    decoding="async"
                  />
                  <div className="silhouette-tag" style={{ background: "var(--gold)" }}>
                    {SILHOUETTE_PILLS.find(s => s.key === product.silhouette)?.label}
                  </div>
                </div>

                <div className="showcase-info">
                  <h3 className="showcase-name">{product.name}</h3>
                  <div className="showcase-price">{formatAmount(product.price)} دج</div>
                  <div className="showcase-colors">
                    {product.colors.slice(0, 5).map(c => (
                      <span
                        key={c.name}
                        className="mini-swatch"
                        style={{ backgroundColor: c.hex }}
                        title={c.label}
                      />
                    ))}
                  </div>
                </div>
              </motion.div>

              <div className="runway-controls">
                <motion.button
                  className="nav-btn prev"
                  onClick={prevProduct}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  aria-label={content?.prevDressAriaLabel ?? ""}
                >
                  <ChevronLeft size={24} />
                </motion.button>
                <motion.button
                  className="nav-btn next"
                  onClick={nextProduct}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  aria-label={content?.nextDressAriaLabel ?? ""}
                >
                  <ChevronRight size={24} />
                </motion.button>
              </div>
            </div>

            <motion.p className="runway-hint" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: reduceMotion ? 0 : 0.12 }}>
              اضغط على الفستان لعرض التفاصيل، تدوير الزوايا، واختيار القياسات
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        .bridal-runway {
          --gold: var(--clr-motion-bridal);
          --wine: var(--clr-motion-bridal-deep);
          background: var(--clr-motion-bridal-bg);
          border-radius: var(--radius-panel);
          padding: 2rem;
          position: relative;
          overflow: hidden;
          font-family: var(--font-heading);
        }
        .bridal-runway::before {
          content: "";
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 1px;
          background: linear-gradient(90deg, transparent, var(--gold), transparent);
        }

        .runway-header {
          margin-bottom: 2rem;
          position: relative;
          z-index: 1;
        }
        .runway-title {
          font-size: var(--text-3xl);
          font-weight: 700;
          color: var(--clr-motion-bridal-ink);
          margin: 0 0 1.5rem;
          text-align: center;
        }
        .silhouette-filter {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 0.75rem;
        }
        .silhouette-pill {
          display: inline-flex;
          flex-direction: column;
          align-items: center;
          gap: 0.25rem;
          padding: 0.75rem 1.25rem;
          border-radius: var(--radius-card);
          border: 2px solid var(--clr-border);
          background: var(--clr-bg);
          color: var(--clr-muted);
          font-family: var(--font-body);
          cursor: pointer;
          transition: all 0.2s ease;
        }
        .silhouette-pill .silhouette-desc {
          font-size: 0.625rem;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }
        .silhouette-pill.active {
          border-color: var(--gold);
          background: var(--clr-plate);
          color: var(--wine);
          box-shadow: var(--shadow-motion-bridal);
        }
        .silhouette-pill:focus-visible {
          outline: 2px solid var(--gold);
          outline-offset: 2px;
        }

        .runway-view {
          position: relative;
          z-index: 1;
        }
        .runway-stage {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1.5rem;
        }
        .runway-spotlight {
          position: absolute;
          top: 0;
          left: 50%;
          transform: translateX(-50%);
          width: 60%;
          height: 100%;
          background: var(--clr-motion-bridal-spotlight);
          pointer-events: none;
          z-index: 0;
        }
        .product-showcase {
          position: relative;
          z-index: 1;
          text-align: center;
        }
        .showcase-image-wrapper {
          position: relative;
          aspect-ratio: 3/4.5;
          max-width: 400px;
          margin: 0 auto 1.5rem;
          border-radius: var(--radius-panel);
          overflow: hidden;
          box-shadow: 0 20px 60px rgba(0,0,0,0.12);
        }
        .showcase-image {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.4s ease;
        }
        .product-showcase:hover .showcase-image {
          transform: scale(1.03);
        }
        .silhouette-tag {
          position: absolute;
          bottom: 1rem;
          left: 50%;
          transform: translateX(-50%);
          padding: 0.5rem 1.25rem;
          border-radius: var(--radius-round);
          font-size: 0.75rem;
          font-weight: 600;
          color: var(--clr-motion-bridal-ink);
          backdrop-filter: blur(8px);
        }
        .showcase-name {
          font-size: var(--text-2xl);
          font-weight: 600;
          color: var(--clr-motion-bridal-ink);
          margin: 0 0 0.5rem;
        }
        .showcase-price {
          font-size: var(--text-xl);
          font-weight: 700;
          color: var(--wine);
          margin-bottom: 1rem;
        }
        .showcase-colors {
          display: flex;
          justify-content: center;
          gap: 0.5rem;
        }
        .mini-swatch {
          width: 24px;
          height: 24px;
          border-radius: var(--radius-round);
          border: 2px solid var(--clr-on-primary);
          box-shadow: var(--shadow-sm);
        }
        .runway-controls {
          display: flex;
          justify-content: center;
          gap: 2rem;
          margin-top: 1rem;
        }
        .nav-btn {
          width: 56px;
          height: 56px;
          border-radius: var(--radius-round);
          background: var(--clr-bg);
          border: none;
          box-shadow: 0 8px 24px rgba(0,0,0,0.12);
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--clr-motion-bridal-ink);
          cursor: pointer;
          transition: all 0.2s ease;
        }
        .nav-btn:hover {
          box-shadow: 0 12px 32px rgba(197,160,89,0.3);
          background: var(--clr-motion-bridal-surface);
        }
        .nav-btn:focus-visible {
          outline: 2px solid var(--gold);
          outline-offset: 2px;
        }
        .runway-hint {
          text-align: center;
          color: var(--clr-motion-bridal-muted);
          font-size: 0.9375rem;
          margin-top: 1.5rem;
          font-family: var(--font-body);
        }

        .focused-modal {
          position: fixed;
          inset: 0;
          z-index: 100;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 1rem;
          overflow-y: auto;
        }
        .modal-backdrop {
          position: absolute;
          inset: 0;
          background: var(--clr-motion-modal-backdrop);
          backdrop-filter: blur(4px);
        }
        .modal-content {
          position: relative;
          background: var(--clr-bg);
          border-radius: var(--radius-panel);
          max-width: 900px;
          width: 100%;
          max-height: 90vh;
          overflow-y: auto;
          z-index: 1;
        }
        .modal-close {
          position: absolute;
          top: 1rem;
          right: 1rem;
          width: 48px;
          height: 48px;
          border-radius: var(--radius-round);
          background: var(--clr-bg);
          border: none;
          font-size: var(--text-2xl);
          color: var(--clr-motion-bridal-ink);
          cursor: pointer;
          box-shadow: 0 4px 20px rgba(0,0,0,0.15);
          z-index: 10;
        }
        .modal-gallery {
          position: relative;
        }
        .gallery-viewport {
          aspect-ratio: 3/4.5;
          overflow: hidden;
          border-radius: var(--radius-panel);
          border-bottom-left-radius: 0;
          border-bottom-right-radius: 0;
        }
        .gallery-image {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .view-pills {
          display: flex;
          justify-content: center;
          gap: 0.5rem;
          padding: 1rem;
          background: var(--clr-motion-bridal-surface);
          border-bottom: 1px solid var(--clr-motion-bridal-border);
        }
        .view-pill {
          display: inline-flex;
          align-items: center;
          gap: 0.375rem;
          padding: 0.5rem 1rem;
          border-radius: var(--radius-round);
          border: 2px solid var(--clr-border);
          background: var(--clr-bg);
          color: var(--clr-muted);
          font-weight: 600;
          cursor: pointer;
        }
        .view-pill.active {
          border-color: var(--gold);
          background: var(--gold);
          color: var(--clr-ink);
        }
        .modal-details {
          padding: 2rem;
        }
        .modal-name {
          font-size: var(--text-2xl);
          font-weight: 700;
          color: var(--clr-motion-bridal-ink);
          margin: 0 0 0.5rem;
        }
        .modal-silhouette {
          margin-bottom: 1rem;
        }
        .silhouette-badge {
          display: inline-block;
          padding: 0.375rem 1rem;
          border-radius: var(--radius-round);
          font-size: 0.875rem;
          font-weight: 600;
          color: var(--clr-motion-bridal-ink);
        }
        .modal-price {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
          margin-bottom: 2rem;
          padding-bottom: 1.5rem;
          border-bottom: 1px solid var(--clr-motion-bridal-border);
        }
        .price-value {
          font-size: var(--text-3xl);
          font-weight: 800;
          color: var(--wine);
        }
        .price-note {
          font-size: 0.875rem;
          color: var(--clr-motion-bridal-muted);
        }
        .selector-label {
          display: block;
          font-weight: 600;
          color: var(--clr-motion-bridal-ink);
          margin-bottom: 0.75rem;
        }
        .color-options {
          display: flex;
          flex-wrap: wrap;
          gap: 0.75rem;
          margin-bottom: 0.75rem;
        }
        .bridal-color {
          width: 48px;
          height: 48px;
          border-radius: var(--radius-card);
          border: 3px solid var(--clr-clear);
          cursor: pointer;
          position: relative;
          box-shadow: var(--shadow-sm);
        }
        .bridal-color.selected {
          border-color: var(--gold);
          box-shadow: 0 0 0 3px white, 0 0 0 6px var(--gold), var(--shadow-sm);
        }
        .bridal-color .check {
          position: absolute;
          inset: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--clr-on-primary);
          font-weight: bold;
          text-shadow: 0 1px 2px var(--clr-overlay);
        }
        .selected-color-name {
          font-size: 0.875rem;
          color: var(--clr-muted);
          margin: 0;
        }
        .selected-color-name strong {
          color: var(--clr-motion-bridal-ink);
        }
        .details-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
          gap: 1rem;
          margin: 1.5rem 0;
          padding: 1.5rem;
          background: var(--clr-motion-bridal-surface);
          border-radius: var(--radius-card);
        }
        .detail-item {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
        }
        .detail-label {
          font-size: 0.75rem;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          color: var(--clr-motion-bridal-muted);
        }
        .detail-value {
          font-weight: 600;
          color: var(--clr-motion-bridal-ink);
        }
        .section-label {
          display: inline-flex;
          align-items: center;
          font-weight: 600;
          color: var(--clr-motion-bridal-ink);
          margin-bottom: 0.75rem;
        }
        .custom-measurements,
        .fitting-scheduler {
          margin-bottom: 1.5rem;
        }
        .measurements-input,
        .fitting-input {
          width: 100%;
          padding: 0.875rem 1rem;
          border-radius: var(--radius-input);
          border: 2px solid var(--clr-border);
          font-family: var(--font-body);
          font-size: 0.9375rem;
          color: var(--clr-ink);
          background: var(--clr-bg);
        }
        .measurements-input:focus,
        .fitting-input:focus {
          outline: none;
          border-color: var(--gold);
          box-shadow: 0 0 0 3px color-mix(in oklab, var(--gold) 20%, transparent);
        }
        .measurements-note {
          font-size: 0.8125rem;
          color: var(--clr-muted);
          margin: 0.5rem 0 0;
        }
        .modal-order-btn {
          width: 100%;
          padding: 1.125rem;
          border-radius: var(--radius-btn);
          border: none;
          background: var(--clr-motion-bridal-btn);
          color: var(--clr-on-primary);
          font-weight: 700;
          font-size: 1.0625rem;
          font-family: var(--font-body);
          cursor: pointer;
          box-shadow: var(--shadow-motion-bridal);
        }
        .modal-order-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
        .modal-order-btn:focus-visible {
          outline: 2px solid var(--gold);
          outline-offset: 2px;
        }

        @media (prefers-reduced-motion: reduce) {
          .bridal-runway *,
          .focused-modal * {
            animation: none !important;
            transition: none !important;
          }
          .runway-spotlight {
            animation: none;
          }
        }
      `}</style>
    </div>
    </MotionConfig>
  );
};

export default BridalRunwayMotion;