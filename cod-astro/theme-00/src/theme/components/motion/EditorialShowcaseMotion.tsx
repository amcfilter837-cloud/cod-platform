import { motion, AnimatePresence } from "framer-motion";
import React, { useState, useCallback } from "react";
import { Maximize2, ShoppingCart, ChevronLeft, ChevronRight, Share2, Heart, ShieldCheck, Zap } from "lucide-react";
import { formatAmount } from "../../utils/money";

interface ProductForShowcase {
  id: string;
  name: string;
  price: number;
  comparePrice?: number;
  images: string[];
  description?: string;
  variants?: Array<{
    id: string;
    name: string;
    options: Record<string, string>;
    price: number;
    inventory: number;
  }>;
}

interface EditorialShowcaseMotionProps {
  product: ProductForShowcase;
  onOrder: (product: ProductForShowcase, selections?: Record<string, string>) => void;
  className?: string;
}

const springConfig = { stiffness: 350, damping: 25, mass: 0.8 };

export const EditorialShowcaseMotion: React.FC<EditorialShowcaseMotionProps> = ({
  product,
  onOrder,
  className = "",
}) => {
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);
  const [direction, setDirection] = useState(0);

  const images = product.images.length > 0 ? product.images : ["/placeholder.png"];
  const hasMultipleImages = images.length > 1;

  const nextImage = useCallback(() => {
    if (!hasMultipleImages) {
      setIsZoomed(prev => !prev);
      return;
    }
    setDirection(1);
    setActiveImageIndex(prev => (prev + 1) % images.length);
  }, [hasMultipleImages, images.length]);

  const prevImage = useCallback(() => {
    if (!hasMultipleImages) {
      setIsZoomed(prev => !prev);
      return;
    }
    setDirection(-1);
    setActiveImageIndex(prev => (prev - 1 + images.length) % images.length);
  }, [hasMultipleImages, images.length]);

  const variants = {
    enter: (direction: number) => ({
      x: direction > 0 ? 300 : -300,
      opacity: 0,
      scale: 0.95
    }),
    center: {
      zIndex: 1,
      x: 0,
      opacity: 1,
      scale: 1
    },
    exit: (direction: number) => ({
      zIndex: 0,
      x: direction < 0 ? 300 : -300,
      opacity: 0,
      scale: 0.95
    })
  };

  return (
    <div className={`editorial-showcase-container ${className}`}>
      <div className="editorial-grid">
        <div className="media-section">
          <div className="main-display">
            <AnimatePresence initial={false} custom={direction}>
              <motion.div
                key={activeImageIndex}
                custom={direction}
                variants={variants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{
                  x: { type: "spring", stiffness: 300, damping: 30 },
                  opacity: { duration: 0.2 }
                }}
                className="image-wrapper"
                onClick={() => setIsZoomed(!isZoomed)}
              >
                <motion.img
                  src={images[activeImageIndex]}
                  alt={product.name}
                  animate={{ scale: isZoomed ? 1.18 : 1 }}
                  transition={springConfig}
                  className="product-image"
                />
              </motion.div>
            </AnimatePresence>

            <div className="overlay-controls">
              {hasMultipleImages && (
                <>
                  <button onClick={prevImage} className="nav-btn left" aria-label="الصورة السابقة">
                    <ChevronLeft size={20} />
                  </button>
                  <button onClick={nextImage} className="nav-btn right" aria-label="الصورة التالية">
                    <ChevronRight size={20} />
                  </button>
                </>
              )}
              {!hasMultipleImages && (
                 <button onClick={() => setIsZoomed(!isZoomed)} className="nav-btn zoom" aria-label="تكبير">
                    <Maximize2 size={20} />
                 </button>
              )}
            </div>

            <div className="image-counter">
               {activeImageIndex + 1} / {images.length}
            </div>
          </div>

          {hasMultipleImages && (
            <div className="thumbnail-strip">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setDirection(idx > activeImageIndex ? 1 : -1);
                    setActiveImageIndex(idx);
                  }}
                  className={`thumb-btn ${idx === activeImageIndex ? "active" : ""}`}
                >
                  <img src={img} alt="" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="info-section">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <div className="badge-row">
              <span className="stock-badge">
                <Zap size={12} className="me-1" />
                متوفر حالياً
              </span>
              <span className="guarantee-badge">
                <ShieldCheck size={12} className="me-1" />
                ضمان الجودة
              </span>
            </div>

            <h1 className="product-title">{product.name}</h1>

            <div className="price-container">
              <span className="current-price">{formatAmount(product.price)} دج</span>
              {product.comparePrice && (
                <span className="compare-price">{formatAmount(product.comparePrice)} دج</span>
              )}
            </div>

            {product.description && (
              <div className="description-box">
                <p>{product.description}</p>
              </div>
            )}

            <div className="action-footer">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => onOrder(product)}
                className="order-button"
              >
                <ShoppingCart size={20} className="me-2" />
                اطلب الآن · الدفع عند الاستلام
              </motion.button>

              <div className="social-actions">
                <button className="icon-action" aria-label="إضافة للمفضلة">
                  <Heart size={20} />
                </button>
                <button className="icon-action" aria-label="مشاركة">
                  <Share2 size={20} />
                </button>
              </div>
            </div>

            <div className="trust-strip">
              <div className="trust-item">
                <span className="dot" />
                توصيل سريع لكل الولايات
              </div>
              <div className="trust-item">
                <span className="dot" />
                الدفع عند الاستلام
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      <style>{`
        .editorial-showcase-container {
          padding: 1.5rem;
          background: var(--clr-motion-editorial-bg);
          border-radius: var(--radius-panel);
          box-shadow: 0 20px 50px rgba(0,0,0,0.05);
          max-width: 1100px;
          margin: 0 auto;
        }
        .editorial-grid {
          display: grid;
          grid-template-columns: 1.2fr 1fr;
          gap: 3rem;
          align-items: start;
        }
        @media (max-width: 900px) {
          .editorial-grid {
            grid-template-columns: 1fr;
            gap: 2rem;
          }
        }
        .main-display {
          position: relative;
          aspect-ratio: 1/1;
          background: var(--clr-motion-editorial-surface);
          border-radius: var(--radius-panel);
          overflow: hidden;
          cursor: crosshair;
        }
        .image-wrapper {
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .product-image {
          width: 100%;
          height: 100%;
          object-fit: contain;
          padding: 2rem;
        }
        .overlay-controls {
          position: absolute;
          inset: 0;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 1rem;
          pointer-events: none;
        }
        .nav-btn {
          pointer-events: auto;
          width: 44px;
          height: 44px;
          border-radius: var(--radius-round);
          background: var(--clr-bg);
          border: none;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 4px 12px rgba(0,0,0,0.1);
          color: var(--clr-motion-editorial-ink);
          cursor: pointer;
          transition: all 0.2s;
        }
        .nav-btn:hover {
          background: var(--clr-motion-editorial-ink);
          color: var(--clr-on-primary);
          transform: scale(1.1);
        }
        .nav-btn.zoom {
          position: absolute;
          bottom: 1rem;
          right: 1rem;
        }
        .image-counter {
          position: absolute;
          top: 1rem;
          right: 1rem;
          background: var(--clr-motion-editorial-counter-bg);
          color: var(--clr-on-primary);
          padding: 0.25rem 0.75rem;
          border-radius: var(--radius-round);
          font-size: 0.75rem;
          font-weight: 600;
        }
        .thumbnail-strip {
          display: flex;
          gap: 0.75rem;
          margin-top: 1rem;
          overflow-x: auto;
          padding-bottom: 0.5rem;
        }
        .thumb-btn {
          flex-shrink: 0;
          width: 70px;
          height: 70px;
          border-radius: 0.75rem;
          border: 2px solid var(--clr-clear);
          background: var(--clr-plate);
          overflow: hidden;
          padding: 0.25rem;
          cursor: pointer;
          transition: all 0.2s;
        }
        .thumb-btn.active {
          border-color: var(--clr-ink);
        }
        .thumb-btn img {
          width: 100%;
          height: 100%;
          object-fit: contain;
        }

        .badge-row {
          display: flex;
          gap: 0.75rem;
          margin-bottom: 1rem;
        }
        .stock-badge, .guarantee-badge {
          display: inline-flex;
          align-items: center;
          font-size: 0.7rem;
          font-weight: 700;
          text-transform: uppercase;
          padding: 0.35rem 0.75rem;
          border-radius: 0.5rem;
        }
        .stock-badge {
          background: var(--clr-motion-editorial-stock-bg);
          color: var(--clr-motion-editorial-stock-ink);
        }
        .guarantee-badge {
          background: var(--clr-motion-editorial-guarantee-bg);
          color: var(--clr-motion-editorial-guarantee-ink);
        }

        .product-title {
          font-size: var(--text-3xl);
          font-weight: 900;
          color: var(--clr-motion-editorial-ink);
          line-height: 1.2;
          margin-bottom: 1rem;
        }
        .price-container {
          display: flex;
          align-items: baseline;
          gap: 1rem;
          margin-bottom: 2rem;
        }
        .current-price {
          font-size: var(--text-3xl);
          font-weight: 800;
          color: var(--clr-motion-editorial-ink);
        }
        .compare-price {
          font-size: var(--text-xl);
          color: var(--clr-motion-editorial-compare);
          text-decoration: line-through;
        }
        .description-box {
          color: var(--clr-motion-editorial-text);
          line-height: 1.7;
          margin-bottom: 2.5rem;
          font-size: var(--text-md);
        }

        .action-footer {
          display: flex;
          gap: 1rem;
          margin-bottom: 2rem;
        }
        .order-button {
          flex: 1;
          background: var(--clr-motion-editorial-ink);
          color: var(--clr-on-primary);
          border: none;
          padding: 1.125rem;
          border-radius: var(--radius-btn);
          font-weight: 700;
          font-size: var(--text-lg);
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          box-shadow: 0 10px 30px rgba(0,0,0,0.15);
        }
        .social-actions {
          display: flex;
          gap: 0.5rem;
        }
        .icon-action {
          width: 56px;
          height: 56px;
          border-radius: var(--radius-btn);
          border: 1.5px solid var(--clr-border);
          background: var(--clr-bg);
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--clr-muted);
          cursor: pointer;
          transition: all 0.2s;
        }
        .icon-action:hover {
          border-color: var(--clr-ink);
          color: var(--clr-ink);
          background: var(--clr-plate);
        }

        .trust-strip {
          display: flex;
          flex-wrap: wrap;
          gap: 1.5rem;
          border-top: 1px solid var(--clr-border);
          padding-top: 1.5rem;
        }
        .trust-item {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.85rem;
          font-weight: 600;
          color: var(--clr-motion-editorial-muted);
        }
        .dot {
          width: 6px;
          height: 6px;
          border-radius: var(--radius-round);
          background: var(--clr-motion-editorial-stock-ink);
        }
      `}</style>
    </div>
  );
};

export default EditorialShowcaseMotion;