import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import React, { useState, useCallback, useEffect } from "react";
import { Gift, ChevronLeft, ChevronRight, Heart, MessageSquare, Palette, Sparkles, Check, X, Ribbon } from "lucide-react";
import { formatAmount } from "../../utils/money";

interface GiftBoxProduct {
  id: string;
  name: string;
  price: number;
  comparePrice?: number;
  images: {
    boxClosed: string;
    boxOpen: string;
    contents: string[];
  };
  contents: Array<{
    id: string;
    name: string;
    image: string;
    price: number;
    quantity: number;
  }>;
  ribbonColors: Array<{ name: string; hex: string; gradient?: string }>;
  boxStyles: Array<{ name: string; image: string }>;
}

interface GiftBoxUnveilMotionProps {
  products: GiftBoxProduct[];
  title?: string;
  content?: Record<string, string>;
  onOrder: (product: GiftBoxProduct, selections: { ribbonColor: string; boxStyle: string; giftMessage: string }) => void;
}

const RIBBON_COLORS = [
  { name: "ذهبي", hex: "var(--clr-motion-ribbon-gold)", gradient: "var(--clr-motion-ribbon-gold-grad)" },
  { name: "أحمر كلاسيكي", hex: "var(--clr-motion-ribbon-red)", gradient: "var(--clr-motion-ribbon-red-grad)" },
  { name: "وردي ذهبي", hex: "var(--clr-motion-ribbon-rose)", gradient: "var(--clr-motion-ribbon-rose-grad)" },
  { name: "أبيض لؤلؤي", hex: "var(--clr-motion-ribbon-pearl)", gradient: "var(--clr-motion-ribbon-pearl-grad)" },
  { name: "أزرق ملكي", hex: "var(--clr-motion-ribbon-blue)", gradient: "var(--clr-motion-ribbon-blue-grad)" },
  { name: "أخضر زمردي", hex: "var(--clr-motion-ribbon-emerald)", gradient: "var(--clr-motion-ribbon-emerald-grad)" },
] as const;

const springConfig = { stiffness: 280, damping: 20, mass: 1 };
const bouncyConfig = { stiffness: 400, damping: 18, mass: 0.8 };

export const GiftBoxUnveilMotion: React.FC<GiftBoxUnveilMotionProps> = ({
  products,
  title = "",
  content,
  onOrder,
}) => {
  const reduceMotion = Boolean(useReducedMotion());
  const [activeIndex, setActiveIndex] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [exploded, setExploded] = useState(false);
  const [selectedRibbon, setSelectedRibbon] = useState<string>(RIBBON_COLORS[0].name);
  const [selectedBoxStyle, setSelectedBoxStyle] = useState<string>("");
  const [giftMessage, setGiftMessage] = useState("");
  const [showMessageInput, setShowMessageInput] = useState(false);
  const [lidRotation, setLidRotation] = useState(0);

  const product = products[activeIndex];

  useEffect(() => {
    setIsOpen(false);
    setExploded(false);
    setLidRotation(0);
  }, [activeIndex]);

  const handleOpen = useCallback(() => {
    setIsOpen(true);
    setTimeout(() => setLidRotation(-90), 100);
    setTimeout(() => setExploded(true), 600);
  }, []);

  const handleClose = useCallback(() => {
    setExploded(false);
    setTimeout(() => {
      setIsOpen(false);
      setLidRotation(0);
    }, 400);
  }, []);

  const handleOrder = useCallback(() => {
    if (product && selectedRibbon && selectedBoxStyle) {
      onOrder(product, {
        ribbonColor: selectedRibbon,
        boxStyle: selectedBoxStyle,
        giftMessage: giftMessage.trim(),
      });
    }
  }, [product, selectedRibbon, selectedBoxStyle, giftMessage, onOrder]);

  const nextProduct = useCallback(() => {
    if (!products.length) return;
    setActiveIndex(i => (i + 1) % products.length);
  }, [products.length]);

  const prevProduct = useCallback(() => {
    if (!products.length) return;
    setActiveIndex(i => (i - 1 + products.length) % products.length);
  }, [products.length]);

  if (!product) return null;

  return (
     <div className="gift-box-unveil">
      <div className="unveil-header">
        <h2 className="unveil-title">{title || content?.giftsTitle || ""}</h2>
        <p className="unveil-subtitle">اختر الصندوق، لون الشريط، وأضف رسالة شخصية</p>
      </div>

      <div className="unveil-stage">
        <div className="navigation">
          <motion.button
            className="nav-btn"
            onClick={prevProduct}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            aria-label={content?.prevBoxAriaLabel ?? ""}
          >
            <ChevronLeft size={24} />
          </motion.button>

          <AnimatePresence mode="wait">
            <motion.div
              key={product.id}
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: -20 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              className="box-container"
              onClick={isOpen ? handleClose : handleOpen}
              role="button"
              tabIndex={0}
              onKeyDown={e => (e.key === "Enter" || e.key === " ") && (isOpen ? handleClose() : handleOpen())}
              aria-label={isOpen ? "إغلاق الصندوق" : "فتح الصندوق"}
            >
              {!isOpen && (
                <motion.div
                  className="box-closed"
                  animate={{ y: [0, -8, 0] }}
                  transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                >
                  <div className="box-body">
                    <img src={product.images.boxClosed} alt={product.name} className="box-image" loading="eager" fetchPriority="high" decoding="async" />
                    <div
                      className="box-lid"
                      style={{
                        background: RIBBON_COLORS.find(c => c.name === selectedRibbon)?.gradient || RIBBON_COLORS[0].gradient,
                      }}
                    >
                      <div className="ribbon-bow">
                        <Ribbon size={32} color="white" />
                      </div>
                    </div>
                  </div>
                  <motion.div
                    className="tap-hint"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: reduceMotion ? 0 : 0.12, duration: reduceMotion ? 0 : 0.35 }}
                  >
                    اضغط لفتح الصندوق
                    <motion.span
                      animate={reduceMotion ? undefined : { scale: [1, 1.2, 1] }}
                      transition={reduceMotion ? { duration: 0 } : { duration: 1, repeat: Infinity }}
                    >
                      🎁
                    </motion.span>
                  </motion.div>
                </motion.div>
              )}

              {isOpen && !exploded && (
                <motion.div
                  className="box-opening"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="box-body">
                    <div
                      className="box-lid opening"
                      style={{
                        transform: `rotateX(${lidRotation}deg)`,
                        background: RIBBON_COLORS.find(c => c.name === selectedRibbon)?.gradient || RIBBON_COLORS[0].gradient,
                      }}
                    >
                      <div className="ribbon-bow">
                        <Ribbon size={32} color="white" />
                      </div>
                    </div>
                    <div className="box-base">
                      <img src={product.images.boxOpen} alt={`${product.name} مفتوح`} className="box-image" />
                    </div>
                  </div>
                </motion.div>
              )}

              {exploded && (
                <motion.div
                  className="box-exploded"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.4 }}
                >
                  <div className="contents-fan">
                    {product.contents.map((item, i) => (
                      <motion.div
                        key={item.id}
                        className="content-card"
                        custom={i}
                        initial={{ opacity: 0, scale: 0.5, rotate: -15, y: 100 }}
                        animate={{ opacity: 1, scale: 1, rotate: 0, y: 0 }}
                        exit={{ opacity: 0, scale: 0.5, rotate: 15, y: -100 }}
                        transition={{ delay: reduceMotion ? 0 : Math.min(i * 0.03, 0.12), ...(reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 300, damping: 22 }) }}
                      >
                        <div className="content-image-wrapper">
                          <img src={item.image} alt={item.name} className="content-image" loading="lazy" />
                          {item.quantity > 1 && (
                            <span className="quantity-badge">×{item.quantity}</span>
                          )}
                        </div>
                        <div className="content-info">
                          <h4 className="content-name">{item.name}</h4>
                          <span className="content-price">{formatAmount(item.price)} دج</span>
                        </div>
                      </motion.div>
                    ))}
                  </div>

                  <motion.div
                    className="box-base-remains"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: reduceMotion ? 0 : 0.12 }}
                  >
                    <img src={product.images.boxOpen} alt="" className="box-image" />
                    <div
                      className="ribbon-bow"
                      style={{
                        background: RIBBON_COLORS.find(c => c.name === selectedRibbon)?.gradient || RIBBON_COLORS[0].gradient,
                      }}
                    >
                      <Ribbon size={28} color="white" />
                    </div>
                  </motion.div>

                  <motion.button
                    className="reassemble-btn"
                    onClick={handleClose}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: reduceMotion ? 0 : 0.15 }}
                  >
                    إعادة تجميع الصندوق
                  </motion.button>
                </motion.div>
              )}
            </motion.div>
          </AnimatePresence>

          <motion.button
            className="nav-btn"
            onClick={nextProduct}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            aria-label={content?.nextBoxAriaLabel ?? ""}
          >
            <ChevronRight size={24} />
          </motion.button>
        </div>

        <div className="customization-panel">
          <div className="panel-section">
            <label className="panel-label">
              <Palette size={16} className="me-1" aria-hidden="true" />
              لون الشريط:
            </label>
            <div className="ribbon-options" role="radiogroup" aria-label="اختر لون الشريط">
              {RIBBON_COLORS.map(ribbon => {
                const varRibbonGrad = ribbon.gradient;
                const varRibbonShadow = selectedRibbon === ribbon.name
                  ? ["0 0 0 3px var(--clr-on-primary), 0 0 0 6px", ribbon.hex].join(" ")
                  : "none";
                return (
                <motion.button
                  key={ribbon.name}
                  role="radio"
                  aria-checked={selectedRibbon === ribbon.name}
                  className={`ribbon-option ${selectedRibbon === ribbon.name ? "selected" : ""}`}
                  style={{
                    ["--ribbon-grad" as string]: varRibbonGrad,
                    boxShadow: varRibbonShadow,
                  } as React.CSSProperties}
                  onClick={() => setSelectedRibbon(ribbon.name)}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  transition={springConfig}
                >
                  {selectedRibbon === ribbon.name && (
                    <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="check">
                      <Check size={20} />
                    </motion.span>
                  )}
                </motion.button>
                );
              })}
            </div>
          </div>

          {product.boxStyles.length > 1 && (
            <div className="panel-section">
              <label className="panel-label">
                <Gift size={16} className="me-1" aria-hidden="true" />
                نمط الصندوق:
              </label>
              <div className="box-style-options" role="radiogroup" aria-label="اختر نمط الصندوق">
                {product.boxStyles.map((style, i) => (
                  <motion.button
                    key={style.name}
                    role="radio"
                    aria-checked={selectedBoxStyle === style.name || (i === 0 && !selectedBoxStyle)}
                    className={`box-style-option ${selectedBoxStyle === style.name || (i === 0 && !selectedBoxStyle) ? "selected" : ""}`}
                    onClick={() => setSelectedBoxStyle(style.name)}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    transition={springConfig}
                  >
                    <img src={style.image} alt={style.name} className="style-thumb" />
                    <span className="style-name">{style.name}</span>
                    {selectedBoxStyle === style.name && (
                      <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="check-overlay">
                        <Check size={20} />
                      </motion.span>
                    )}
                  </motion.button>
                ))}
              </div>
            </div>
          )}

          <div className="panel-section">
            <motion.button
              className="message-toggle"
              onClick={() => setShowMessageInput(!showMessageInput)}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              transition={springConfig}
            >
              <MessageSquare size={18} className="me-1" aria-hidden="true" />
              {showMessageInput ? "تعديل رسالة الإهداء" : "إضافة رسالة إهداء"}
              <Sparkles size={16} className="ms-1" aria-hidden="true" />
            </motion.button>
          </div>

          <AnimatePresence>
            {showMessageInput && (
              <motion.div
                className="message-input-wrapper"
                initial={reduceMotion ? false : { opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
                transition={reduceMotion ? { duration: 0 } : { duration: 0.25 }}
              >
                <label className="message-label">
                  اكتب رسالتك (ستُطبع على بطاقة أنيقة):
                </label>
                <textarea
                  className="message-input"
                  placeholder={content?.giftMessagePlaceholder ?? ""}
                  value={giftMessage}
                  onChange={e => setGiftMessage(e.target.value)}
                  rows={4}
                  maxLength={300}
                  aria-label={content?.giftMessageAriaLabel ?? ""}
                />
                <div className="char-count">
                  {giftMessage.length}/300 حرف
                </div>
                <div className="message-preview" style={{ display: giftMessage.trim() ? "block" : "none" }}>
                  <span className="preview-label">معاينة البطاقة:</span>
                  <div className="preview-card">
                    <p className="preview-text">{giftMessage || "ستظهر رسالتك هنا..."}</p>
                    <div className="preview-footer">
                      <Heart size={14} aria-hidden="true" />
                      <span>مع التحية</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="product-summary">
        <h3 className="summary-name">{product.name}</h3>
        <div className="summary-price">
          <span className="current-price">{formatAmount(product.price)} دج</span>
          {product.comparePrice && (
            <span className="compare-price">{formatAmount(product.comparePrice)} دج</span>
          )}
        </div>
        <div className="summary-contents">
          <span className="contents-label">المحتويات:</span>
          <span className="contents-list">
            {product.contents.map((c, i) => (
              <span key={c.id} className="content-tag">
                {c.name}{c.quantity > 1 && <span> (×{c.quantity})</span>}{i < product.contents.length - 1 && "، "}
              </span>
            ))}
          </span>
        </div>

        <motion.button
          className="order-btn"
          onClick={handleOrder}
          disabled={!selectedRibbon || !selectedBoxStyle}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          transition={springConfig}
        >
          <Gift size={18} className="me-1" aria-hidden="true" />
          اطلب الصندوق · الدفع عند الاستلام
        </motion.button>
      </div>

      <style>{`
        .gift-box-unveil {
          --primary: var(--clr-motion-gifts);
          --accent: var(--clr-motion-gifts-accent);
          background: var(--clr-motion-gifts-bg);
          border-radius: var(--radius-panel);
          padding: 1.5rem;
          position: relative;
          overflow: hidden;
        }
        .gift-box-unveil::before {
          content: "";
          position: absolute;
          top: -30%;
          left: -20%;
          width: 60%;
          height: 60%;
          background: radial-gradient(ellipse, var(--accent) 0%, transparent 70%);
          opacity: 0.1;
          pointer-events: none;
        }
        .unveil-header {
          text-align: center;
          margin-bottom: 1.5rem;
          position: relative;
          z-index: 1;
        }
        .unveil-title {
          font-size: var(--text-2xl);
          font-weight: 800;
          color: var(--clr-motion-gifts-ink);
          margin: 0 0 0.5rem;
        }
        .unveil-subtitle {
          color: var(--clr-motion-gifts-deep);
          font-size: var(--text-md);
          margin: 0;
        }
        .unveil-stage {
          display: grid;
          grid-template-columns: 1fr 380px;
          gap: 2rem;
          align-items: start;
          position: relative;
          z-index: 1;
        }
        .navigation {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 1rem;
        }
        .nav-btn {
          width: 56px;
          height: 56px;
          border-radius: var(--radius-round);
          background: var(--clr-bg);
          border: none;
          box-shadow: 0 8px 24px rgba(190, 24, 93, 0.15);
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--primary);
          cursor: pointer;
          transition: transform 0.2s ease, border-color 0.2s ease, background-color 0.2s ease;
          flex-shrink: 0;
        }
        .nav-btn:hover {
          box-shadow: 0 12px 32px rgba(190, 24, 93, 0.3);
          background: var(--clr-motion-gifts-surface);
        }
        .nav-btn:focus-visible {
          outline: 2px solid var(--primary);
          outline-offset: 2px;
        }
        .box-container {
          flex: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          max-width: 400px;
        }
        .box-closed {
          cursor: pointer;
          perspective: 1000px;
        }
        .box-body {
          position: relative;
          width: 100%;
          aspect-ratio: 1/1;
          max-width: 320px;
          border-radius: var(--radius-card);
          overflow: hidden;
        }
        .box-image {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .box-lid {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 30%;
          border-radius: var(--radius-card);
          border-bottom-left-radius: 0;
          border-bottom-right-radius: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          transform-origin: top center;
          transition: transform 0.6s cubic-bezier(0.68, -0.55, 0.265, 1.55);
          z-index: 10;
        }
        .box-lid.opening {
          transform: rotateX(-90deg);
        }
        .ribbon-bow {
          width: 60px;
          height: 60px;
          border-radius: var(--radius-round);
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 4px 16px rgba(0,0,0,0.2);
        }
        .tap-hint {
          margin-top: 1rem;
          padding: 0.75rem 1.5rem;
          border-radius: var(--radius-round);
          background: var(--clr-motion-gifts-tap-bg);
          color: var(--primary);
          font-weight: 600;
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
        }
        .box-opening {
          width: 100%;
        }
        .box-base {
          border-radius: var(--radius-card);
          overflow: hidden;
        }
        .box-exploded {
          width: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1rem;
        }
        .contents-fan {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 1rem;
          max-width: 100%;
        }
        .content-card {
          width: 140px;
          background: var(--clr-bg);
          border-radius: var(--radius-card);
          overflow: hidden;
          box-shadow: 0 8px 24px rgba(190, 24, 93, 0.15);
        }
        .content-image-wrapper {
          position: relative;
          aspect-ratio: 1/1;
          overflow: hidden;
        }
        .content-image {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.3s ease;
        }
        .content-card:hover .content-image {
          transform: scale(1.05);
        }
        .quantity-badge {
          position: absolute;
          top: 0.5rem;
          right: 0.5rem;
          background: var(--primary);
          color: var(--clr-on-primary);
          padding: 0.125rem 0.5rem;
          border-radius: var(--radius-round);
          font-size: 0.6875rem;
          font-weight: 700;
        }
        .content-info {
          padding: 0.75rem;
        }
        .content-name {
          font-size: 0.8125rem;
          font-weight: 600;
          color: var(--clr-motion-gifts-ink);
          margin: 0 0 0.25rem;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        .content-price {
          font-size: 0.75rem;
          font-weight: 600;
          color: var(--accent);
        }
        .box-base-remains {
          width: 200px;
          aspect-ratio: 1/1;
          border-radius: var(--radius-card);
          overflow: hidden;
          position: relative;
          box-shadow: 0 8px 24px rgba(190, 24, 93, 0.15);
        }
        .box-base-remains .ribbon-bow {
          position: absolute;
          top: 1rem;
          left: 50%;
          transform: translateX(-50%);
          width: 50px;
          height: 50px;
          z-index: 5;
        }
        .reassemble-btn {
          padding: 0.75rem 1.5rem;
          border-radius: var(--radius-round);
          border: 2px solid var(--primary);
          background: transparent;
          color: var(--primary);
          font-weight: 600;
          cursor: pointer;
        }
        .reassemble-btn:hover {
          background: var(--primary);
          color: var(--clr-on-primary);
        }

        .customization-panel {
          background: var(--clr-bg);
          border-radius: var(--radius-panel);
          padding: 1.5rem;
          box-shadow: 0 4px 20px rgba(190, 24, 93, 0.08);
          height: fit-content;
          position: sticky;
          top: 1.5rem;
        }
        .panel-section {
          margin-bottom: 1.5rem;
        }
        .panel-section:last-child {
          margin-bottom: 0;
        }
        .panel-label {
          display: block;
          font-weight: 600;
          color: var(--clr-motion-gifts-ink);
          margin-bottom: 0.75rem;
        }
        .ribbon-options {
          display: flex;
          flex-wrap: wrap;
          gap: 0.5rem;
        }
        .ribbon-option {
          width: 48px;
          height: 48px;
          border-radius: var(--radius-input);
          border: none;
          background: var(--ribbon-grad);
          cursor: pointer;
          position: relative;
          box-shadow: 0 4px 12px rgba(0,0,0,0.1);
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }
        .ribbon-option.selected {
          transform: scale(1.1);
        }
        .ribbon-option .check {
          position: absolute;
          inset: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--clr-on-primary);
          text-shadow: 0 1px 2px rgba(0,0,0,0.3);
        }
        .box-style-options {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }
        .box-style-option {
          position: relative;
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.75rem;
          border-radius: var(--radius-input);
          border: 2px solid var(--clr-border);
          background: var(--clr-bg);
          cursor: pointer;
          overflow: hidden;
        }
        .box-style-option.selected {
          border-color: var(--primary);
          background: var(--clr-plate);
        }
        .box-style-option .check-overlay {
          position: absolute;
          right: 0.75rem;
          color: var(--primary);
        }
        .style-thumb {
          width: 56px;
          height: 56px;
          border-radius: var(--radius-input);
          object-fit: cover;
          flex-shrink: 0;
        }
        .style-name {
          font-weight: 500;
          color: var(--clr-ink);
          flex: 1;
        }
        .message-toggle {
          width: 100%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          padding: 0.875rem;
          border-radius: var(--radius-input);
          border: 2px dashed var(--accent);
          background: var(--clr-motion-gifts-surface-alt);
          color: var(--primary);
          font-weight: 600;
          cursor: pointer;
        }
        .message-toggle:hover {
          background: var(--clr-motion-gifts-surface);
          border-style: solid;
        }
        .message-input-wrapper {
          margin-top: 0.75rem;
        }
        .message-label {
          display: block;
          font-size: 0.875rem;
          font-weight: 500;
          color: var(--clr-ink);
          margin-bottom: 0.5rem;
        }
        .message-input {
          width: 100%;
          padding: 0.875rem;
          border-radius: var(--radius-input);
          border: 2px solid var(--clr-border);
          font-family: var(--font-body);
          font-size: 0.9375rem;
          color: var(--clr-ink);
          resize: vertical;
          background: var(--clr-bg);
        }
        .message-input:focus {
          outline: none;
          border-color: var(--primary);
          box-shadow: 0 0 0 3px color-mix(in oklab, var(--primary) 20%, transparent);
        }
        .char-count {
          text-align: right;
          font-size: 0.75rem;
          color: var(--clr-error);
          margin-top: 0.375rem;
        }
        .message-preview {
          margin-top: 1rem;
          padding-top: 1rem;
          border-top: 1px solid var(--clr-motion-gifts-border);
        }
        .preview-label {
          font-size: 0.75rem;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          color: var(--clr-motion-gifts-deep);
          display: block;
          margin-bottom: 0.5rem;
        }
        .preview-card {
          background: linear-gradient(135deg, var(--clr-bg) 0%, var(--clr-plate) 100%);
          border-radius: var(--radius-input);
          padding: 1rem;
          border: 1px solid var(--clr-border);
          position: relative;
        }
        .preview-card::before {
          content: "";
          position: absolute;
          top: 1rem;
          left: 1rem;
          width: 24px;
          height: 24px;
          background: var(--accent);
          clip-path: polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%);
          opacity: 0.2;
        }
        .preview-text {
          color: var(--clr-motion-gifts-ink);
          line-height: 1.6;
          margin: 0;
          position: relative;
          z-index: 1;
        }
        .preview-footer {
          display: inline-flex;
          align-items: center;
          gap: 0.375rem;
          margin-top: 0.75rem;
          font-size: 0.75rem;
          color: var(--clr-motion-gifts-deep);
          position: relative;
          z-index: 1;
        }

        .product-summary {
          margin-top: 2rem;
          padding-top: 1.5rem;
          border-top: 1px solid var(--clr-motion-gifts-border);
          position: relative;
          z-index: 1;
        }
        .summary-name {
          font-size: var(--text-2xl);
          font-weight: 700;
          color: var(--clr-motion-gifts-ink);
          margin: 0 0 0.75rem;
        }
        .summary-price {
          display: flex;
          align-items: baseline;
          gap: 0.75rem;
          margin-bottom: 1rem;
        }
        .current-price {
          font-size: var(--text-2xl);
          font-weight: 800;
          color: var(--primary);
        }
        .compare-price {
          font-size: var(--text-lg);
          color: var(--clr-motion-gifts-deep);
          text-decoration: line-through;
        }
        .summary-contents {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 0.5rem;
          margin-bottom: 1.5rem;
          color: var(--clr-motion-gifts-muted);
        }
        .contents-label {
          font-weight: 600;
          color: var(--clr-ink);
        }
        .content-tag {
          background: var(--clr-bg);
          border: 1px solid var(--clr-border);
          padding: 0.25rem 0.75rem;
          border-radius: var(--radius-round);
          font-size: 0.8125rem;
          color: var(--clr-ink);
        }
        .order-btn {
          width: 100%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          padding: 1rem;
          border-radius: var(--radius-btn);
          border: none;
          background: var(--clr-motion-gifts-btn);
          color: var(--clr-on-primary);
          font-weight: 700;
          font-size: 1.0625rem;
          cursor: pointer;
          box-shadow: var(--shadow-motion-gifts);
        }
        .order-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
        .order-btn:focus-visible {
          outline: 2px solid var(--accent);
          outline-offset: 2px;
        }

        @media (max-width: 900px) {
          .unveil-stage {
            grid-template-columns: 1fr;
          }
          .customization-panel {
            position: static;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .gift-box-unveil * {
            animation: none !important;
            transition: none !important;
          }
          .box-lid {
            transition: none;
          }
        }
      `}</style>
    </div>
  );
};

export default GiftBoxUnveilMotion;