import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useMemo, useState } from "react";
import { getProductListView, type ProductList } from "@wocart/storefront";

export interface VitrineShowroomProduct {
  product: ProductList;
  href: string;
}

interface Props {
  products: VitrineShowroomProduct[];
  isRTL: boolean;
  currency: string;
  labels: {
    all: string;
    featured: string;
    newArrivals: string;
    bestSellers: string;
    order: string;
    details: string;
    close: string;
    previous: string;
    next: string;
    quantity: string;
    options: string;
    showroom: string;
  };
}

const wallLabels = ["all", "featured", "newArrivals", "bestSellers"] as const;
const spring = { type: "spring", stiffness: 280, damping: 30, mass: 0.8 } as const;

export default function Vitrine360ShowroomMotion({ products, isRTL, currency, labels }: Props) {
  const reduceMotion = useReducedMotion();
  const [wall, setWall] = useState(0);
  const [selected, setSelected] = useState(-1);
  const [quantity, setQuantity] = useState(1);
  const [zoom, setZoom] = useState(false);
  const [cameraY, setCameraY] = useState(0);
  const [optionSelections, setOptionSelections] = useState<Record<string, string>>({});
  const current = selected >= 0 ? products[selected] : undefined;
  const view = current ? getProductListView(current.product) : null;
  const image = current?.product.coverImage;
  const formatPrice = (amount: number) =>
    `${new Intl.NumberFormat(isRTL ? "ar-DZ" : "fr-DZ").format(amount)} ${currency}`;
  const moveProduct = (delta: number) => {
    if (!products.length) return;
    setSelected((value) => (value + delta + products.length) % products.length);
    setQuantity(1);
    setZoom(false);
    setOptionSelections({});
  };
  const openProduct = (index: number) => {
    setSelected(index);
    setQuantity(1);
    setZoom(false);
    setOptionSelections({});
  };
  const options = useMemo(() => {
    const variantOptions = current?.product.variantOptions ?? [];
    return variantOptions.slice(0, 2).map((option) => ({
      name: option.name,
      values: option.values.slice(0, 8),
    }));
  }, [current]);
  const nextWall = (delta: number) => setWall((value) => (value + delta + 4) % 4);

  if (!products.length) return null;

  return (
    <section className="vitrine-showroom" dir={isRTL ? "rtl" : "ltr"} aria-label={labels.showroom}>
      <div className="vitrine-heading">
        <span>{labels.showroom}</span>
        <div className="vitrine-tabs" role="tablist">
          {wallLabels.map((key, index) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={wall === index}
              onClick={() => setWall(index)}
            >
              {labels[key]}
            </button>
          ))}
        </div>
      </div>

      <div className="vitrine-room" data-wall={wall}>
        <motion.div
          className="vitrine-panorama"
          drag
          dragConstraints={{ left: -120, right: 120, top: -96, bottom: 96 }}
          dragElastic={0.18}
          onDragEnd={(_, info) => {
            if (Math.abs(info.offset.x) > 34) nextWall((info.offset.x < 0 ? 1 : -1) * (isRTL ? -1 : 1));
            if (Math.abs(info.offset.y) > 16) setCameraY((value) => Math.max(-96, Math.min(96, value + info.offset.y)));
          }}
          animate={{ x: `${wall * -25}%`, y: cameraY }}
          transition={reduceMotion ? { duration: 0 } : spring}
          style={{ willChange: "transform", translateZ: 0 }}
        >
          {[0, 1, 2, 3].map((panel) => (
            <div className="vitrine-wall" key={panel} data-active={panel === wall}>
              {products.filter((_, index) => index % 4 === panel).map((entry) => {
                const index = products.indexOf(entry);
                const itemView = getProductListView(entry.product);
                return (
                  <motion.button
                    type="button"
                    className="vitrine-product"
                    key={entry.product.id}
                    whileHover={reduceMotion ? undefined : { y: -5 }}
                    whileFocus={reduceMotion ? undefined : { y: -5 }}
                    transition={spring}
                    onClick={() => openProduct(index)}
                    aria-label={entry.product.name}
                  >
                    <span className="vitrine-product-image">
                      {entry.product.coverImage ? (
                        <img
                          src={entry.product.coverImage.url}
                          alt={entry.product.coverImage.altText ?? entry.product.name}
                          loading="lazy"
                        />
                      ) : (
                        <span aria-hidden="true" />
                      )}
                      <span className="vitrine-price-pill">{formatPrice(itemView.basePrice)}</span>
                    </span>
                    <strong>{entry.product.name}</strong>
                  </motion.button>
                );
              })}
            </div>
          ))}
        </motion.div>
        <div className="vitrine-room-controls">
          <button type="button" onClick={() => nextWall(-1)} aria-label={labels.previous}>‹</button>
          <button type="button" onClick={() => nextWall(1)} aria-label={labels.next}>›</button>
        </div>
      </div>

      <AnimatePresence>
        {current && view && (
          <motion.aside
            className="vitrine-sheet"
            initial={reduceMotion ? false : { y: "110%", opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { y: "110%", opacity: 0 }}
            transition={reduceMotion ? { duration: 0 } : spring}
            aria-label={labels.details}
          >
            <button type="button" className="vitrine-close" onClick={() => setSelected(-1)} aria-label={labels.close}>×</button>
            <button
              type="button"
              className={`vitrine-sheet-image${zoom ? " is-zoomed" : ""}`}
              onClick={() => setZoom((value) => !value)}
              aria-label={labels.details}
            >
              {image && <img src={image.url} alt={image.altText ?? current.product.name} />}
            </button>
            <div className="vitrine-sheet-copy">
              <p>{labels.details}</p>
              <h2>{current.product.name}</h2>
              <strong>{formatPrice(view.basePrice)}</strong>
              {options.map((option, optionIndex) => (
                <fieldset className="vitrine-option" key={option.name}>
                  <legend>{option.name}</legend>
                  <div className="vitrine-option-pills">
                    {option.values.map((value, valueIndex) => (
                      <button
                        type="button"
                        key={value.value}
                         className={optionSelections[option.name] === value.value || (!optionSelections[option.name] && valueIndex === 0) ? "is-selected" : ""}
                         aria-pressed={optionSelections[option.name] === value.value || (!optionSelections[option.name] && valueIndex === 0)}
                         onClick={() => setOptionSelections((current) => ({ ...current, [option.name]: value.value }))}
                        title={value.value}
                      >
                        {optionIndex === 0 && value.hexColor ? (
                          <span className="vitrine-swatch" style={{ backgroundColor: value.hexColor }} aria-hidden="true" />
                        ) : null}
                        <span>{value.value}</span>
                      </button>
                    ))}
                  </div>
                </fieldset>
              ))}
              <div className="vitrine-quantity">
                <span>{labels.quantity}</span>
                <button type="button" onClick={() => setQuantity((value) => Math.max(1, value - 1))} aria-label={labels.previous}>−</button>
                <output aria-live="polite">{quantity}</output>
                <button type="button" onClick={() => setQuantity((value) => value + 1)} aria-label={labels.next}>+</button>
              </div>
              <div className="vitrine-sheet-actions">
                <a className="vitrine-details" href={current.href}>{labels.details}</a>
                <a className="vitrine-order" href={`${current.href}?quickshop=1#order-section`} data-preloaded-order={current.product.id}>
                  {labels.order}
                </a>
              </div>
            </div>
            <div className="vitrine-sheet-nav">
              <button type="button" onClick={() => moveProduct(isRTL ? 1 : -1)} aria-label={labels.previous}>‹</button>
              <button type="button" onClick={() => moveProduct(isRTL ? -1 : 1)} aria-label={labels.next}>›</button>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      <style>{`
        .vitrine-showroom{background:var(--clr-bg);color:var(--clr-ink);padding:clamp(1rem,4vw,3rem) max(1rem,4vw);overflow:hidden}
        .vitrine-heading{display:flex;align-items:center;justify-content:space-between;gap:1rem;flex-wrap:wrap;margin-bottom:1rem}
        .vitrine-heading>span{font-size:clamp(1.25rem,3vw,2.5rem);font-weight:800}
        .vitrine-tabs{display:flex;gap:.35rem;overflow:auto;scrollbar-width:none}
        .vitrine-tabs button,.vitrine-option-pills button{border:1px solid var(--clr-border);border-radius:var(--radius-pill);background:var(--clr-surface);color:var(--clr-ink);padding:.55rem .85rem;white-space:nowrap}
        .vitrine-tabs button[aria-selected=true],.vitrine-option-pills button.is-selected{background:var(--clr-primary);color:var(--clr-on-primary);border-color:var(--clr-primary)}
         .vitrine-room{position:relative;min-height:clamp(25rem,58vw,42rem);background:var(--clr-surface);border:1px solid var(--clr-border);border-radius:var(--radius-card);overflow:hidden;touch-action:none}
        .vitrine-panorama{display:grid;grid-template-columns:repeat(4,minmax(100%,1fr));width:400%;height:100%;min-height:inherit}
        .vitrine-wall{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));align-content:center;gap:clamp(.6rem,2vw,1.5rem);padding:clamp(1rem,5vw,4rem);background:linear-gradient(115deg,transparent 0 48%,color-mix(in srgb,var(--clr-primary) 8%,transparent) 49% 51%,transparent 52%)}
         .vitrine-product{display:grid;gap:.35rem;align-content:start;text-align:start;background:var(--clr-clear);border:0;color:var(--clr-ink);cursor:pointer;min-width:0}
        .vitrine-product-image{position:relative;display:block}
        .vitrine-product img,.vitrine-product-image>span[aria-hidden=true]{display:block;width:100%;height:clamp(10rem,25vw,19rem);object-fit:contain;background:var(--clr-bg);border-radius:var(--radius-card);padding:.5rem}
        .vitrine-product strong{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
        .vitrine-price-pill{position:absolute;inset-inline-start:.75rem;bottom:.75rem!important;width:auto!important;height:auto!important;padding:.35rem .55rem!important;border-radius:var(--radius-pill)!important;background:var(--clr-surface)!important;color:var(--clr-primary);font-size:var(--text-xs);font-weight:800;opacity:0;transform:translateY(.35rem);transition:opacity .2s var(--animate-spring),transform .2s var(--animate-spring)}
        .vitrine-product:hover .vitrine-price-pill,.vitrine-product:focus-visible .vitrine-price-pill{opacity:1;transform:translateY(0)}
        .vitrine-room-controls{position:absolute;inset-inline:1rem;bottom:1rem;display:flex;justify-content:space-between}
        .vitrine-room-controls button,.vitrine-sheet-nav button,.vitrine-close{width:2.5rem;height:2.5rem;border:1px solid var(--clr-border);border-radius:50%;background:var(--clr-surface);color:inherit;font-size:1.5rem;cursor:pointer}
        .vitrine-sheet{position:absolute;z-index:3;inset-inline:1rem;bottom:1rem;display:grid;grid-template-columns:minmax(7rem,20%) 1fr auto;gap:1rem;align-items:center;padding:1rem;background:var(--clr-surface);border:1px solid var(--clr-border);border-radius:var(--radius-card);box-shadow:var(--shadow-lg)}
        .vitrine-sheet-image{border:0;background:var(--clr-bg);padding:0;cursor:zoom-in}
        .vitrine-sheet-image img{display:block;width:100%;height:8rem;object-fit:contain;border-radius:var(--radius-input);transition:transform .25s var(--animate-spring)}
        .vitrine-sheet-image.is-zoomed{cursor:zoom-out}.vitrine-sheet-image.is-zoomed img{transform:scale(1.7)}
        .vitrine-sheet-copy{display:grid;gap:.35rem}.vitrine-sheet-copy p{margin:0;color:var(--clr-muted);font-size:var(--text-xs)}.vitrine-sheet-copy h2{margin:0;font-size:var(--text-lg)}.vitrine-sheet-copy>strong{color:var(--clr-primary);font-size:var(--text-lg)}
        .vitrine-option{border:0;padding:0;margin:.2rem 0 0}.vitrine-option legend{color:var(--clr-muted);font-size:var(--text-xs)}.vitrine-option-pills{display:flex;gap:.35rem;flex-wrap:wrap}.vitrine-option-pills button{display:inline-flex;align-items:center;gap:.3rem;padding:.3rem .55rem;font-size:var(--text-xs);cursor:pointer}.vitrine-swatch{width:.75rem;height:.75rem;border-radius:50%;border:1px solid var(--clr-border)}
        .vitrine-quantity{display:flex;align-items:center;gap:.5rem}.vitrine-quantity button{border:1px solid var(--clr-border);border-radius:var(--radius-input);background:var(--clr-bg);color:inherit;width:2rem;height:2rem;cursor:pointer}.vitrine-quantity output{min-width:1.5rem;text-align:center}
        .vitrine-sheet-actions{display:flex;align-items:center;gap:.8rem;flex-wrap:wrap}.vitrine-details{color:var(--clr-primary);font-size:var(--text-sm);font-weight:700}.vitrine-order{display:inline-block;width:max-content;margin-top:.35rem;background:var(--clr-primary);color:var(--clr-on-primary);border-radius:var(--radius-btn);padding:.7rem 1rem;text-decoration:none;font-weight:800}
        .vitrine-close{position:absolute;inset-inline-end:.5rem;top:.5rem;font-size:var(--text-lg)}.vitrine-sheet-nav{display:flex;gap:.35rem}
        @media(max-width:40rem){.vitrine-sheet{grid-template-columns:4.5rem 1fr;padding:.75rem}.vitrine-sheet-image img{height:6rem}.vitrine-sheet-nav{grid-column:2}.vitrine-sheet-copy h2{font-size:var(--text-base)}}
        @media(prefers-reduced-motion:reduce){.vitrine-price-pill,.vitrine-sheet-image img{transition:none}.vitrine-panorama{transform:none!important}}
      `}</style>
    </section>
  );
}
