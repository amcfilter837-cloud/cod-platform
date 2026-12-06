import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useState, type TouchEvent } from "react";
import type { StoreFrontContent } from "@/theme/content";

type HaleCopy = Pick<
  StoreFrontContent,
  | "railEyebrow"
  | "railHeadline"
  | "railFabricDefault"
  | "railQuickViewOrderCta"
  | "railBackToRail"
  | "railSwipeFrontHint"
  | "auraStageEyebrow"
  | "auraStageHeadline"
  | "auraOrderCta"
  | "auraPrevAria"
  | "auraNextAria"
  | "lookbookTitle"
  | "lookbookSubtitle"
  | "lookbookPrefix"
  | "lookbookInThisLook"
  | "staircaseViewDetails"
  | "staircasePrevAria"
  | "staircaseNextAria"
  | "lpValueDelivery"
  | "lpValueCod"
  | "lpValueExchange"
>;

export interface HaleEditorialProduct {
  id: string;
  name: string;
  price: string;
  currency: string;
  images: string[];
}

interface Props {
  product: HaleEditorialProduct;
  content: HaleCopy;
  isRTL: boolean;
}

const spring = { type: "spring", stiffness: 260, damping: 28, mass: 0.8 } as const;

export default function HaleEditorialTryOnMotion({ product, content, isRTL }: Props) {
  const reduceMotion = useReducedMotion();
  const images = product.images.filter(Boolean);
  const [active, setActive] = useState(0);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const image = images[active] ?? images[0] ?? "";
  const previous = () => setActive((value) => (value - 1 + Math.max(images.length, 1)) % Math.max(images.length, 1));
  const next = () => setActive((value) => (value + 1) % Math.max(images.length, 1));
  const swipeStart = (event: TouchEvent<HTMLElement>) => setTouchStart(event.touches[0]?.clientX ?? null);
  const swipeEnd = (event: TouchEvent<HTMLElement>) => {
    if (touchStart === null) return;
    const delta = (event.changedTouches[0]?.clientX ?? touchStart) - touchStart;
    if (Math.abs(delta) > 42) (delta < 0 ? next : previous)();
    setTouchStart(null);
  };
  const goToOrder = () => document.getElementById("order-section")?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });

  return (
    <section className="hale" dir={isRTL ? "rtl" : "ltr"} aria-labelledby="hale-title">
      <div className="hale-rail" onTouchStart={swipeStart} onTouchEnd={swipeEnd}>
        <div className="hale-rail-copy">
          <span className="hale-kicker">{content.railEyebrow}</span>
          <h1 id="hale-title">{content.railHeadline}</h1>
          <p>{content.railFabricDefault}</p>
          <span className="hale-count">{String(active + 1).padStart(2, "0")} / {String(Math.max(images.length, 1)).padStart(2, "0")}</span>
        </div>
        <div className="hale-rail-image" aria-hidden="true">
          {image && <img src={image} alt="" />}
        </div>
        <div className="hale-rail-controls">
          <button type="button" onClick={previous} aria-label={content.staircasePrevAria}>←</button>
          <button type="button" onClick={next} aria-label={content.staircaseNextAria}>→</button>
        </div>
        <button type="button" className="hale-detail" onClick={goToOrder}>{content.staircaseViewDetails}</button>
      </div>

      <div className="hale-stage" onTouchStart={swipeStart} onTouchEnd={swipeEnd}>
        <div className="hale-watermark" aria-hidden="true">{content.lookbookTitle}</div>
        <div className="hale-stage-head">
          <span className="hale-kicker">{content.auraStageEyebrow}</span>
          <p>{content.auraStageHeadline}</p>
        </div>
        <div className="hale-stage-canvas">
          <div className="hale-orbit hale-orbit-one" />
          <div className="hale-orbit hale-orbit-two" />
          <AnimatePresence initial={false} mode="sync">
            <motion.div
              key={`${product.id}-${active}`}
              className="hale-garment"
              initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.94, rotate: -3 }}
              animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -18, scale: 1.03, rotate: 3 }}
              transition={reduceMotion ? { duration: 0.01 } : spring}
            >
              {image && <img src={image} alt={product.name} loading="eager" fetchPriority="high" decoding="async" />}
            </motion.div>
          </AnimatePresence>
          <span className="hale-stage-index">{String(active + 1).padStart(2, "0")}</span>
        </div>
        <div className="hale-stage-footer">
          <div>
            <strong>{product.name}</strong>
            <span>{product.price} {product.currency}</span>
          </div>
          <button type="button" className="hale-cta" onClick={goToOrder}>{content.auraOrderCta}</button>
        </div>
        <div className="hale-thumbs" aria-label={content.lookbookInThisLook}>
          {images.slice(0, 8).map((src, index) => (
            <button type="button" key={`${src}-${index}`} className={index === active ? "is-active" : ""} onClick={() => setActive(index)} aria-label={`${content.lookbookPrefix} ${String(index + 1).padStart(2, "0")}`}>
              <img src={src} alt="" loading="lazy" />
            </button>
          ))}
        </div>
      </div>

      <div className="hale-story">
        <div className="hale-story-intro">
          <span className="hale-kicker">{content.lookbookPrefix}</span>
          <h2>{content.lookbookTitle}</h2>
          <p>{content.lookbookSubtitle}</p>
        </div>
        <div className="hale-mosaic">
          {images.slice(0, 5).map((src, index) => (
            <article key={`${src}-story-${index}`} className={`hale-story-card hale-story-card-${index + 1}`}>
              <img src={src} alt={product.name} loading="lazy" />
              <span>{content.lookbookPrefix} {String(index + 1).padStart(2, "0")}</span>
            </article>
          ))}
        </div>
        <div className="hale-guarantees">
          {[content.lpValueDelivery, content.lpValueCod, content.lpValueExchange].map((label, index) => (
            <div key={label}><b>0{index + 1}</b><span>{label}</span></div>
          ))}
        </div>
      </div>

      <style>{`
        .hale { color: var(--clr-ink); background: var(--clr-bg); overflow: hidden; }
        .hale button { font: inherit; color: inherit; cursor: pointer; }
        .hale-kicker { color: var(--clr-primary); font-size: var(--text-xs); font-weight: 900; letter-spacing: .16em; text-transform: uppercase; }
        .hale-rail { position: relative; display: grid; grid-template-columns: minmax(8rem, .8fr) minmax(0, 1.8fr) auto; align-items: center; min-height: clamp(19rem, 48vw, 37rem); padding: clamp(1.5rem, 5vw, 4.5rem) max(1rem, calc((100vw - 84rem) / 2)); background: var(--clr-surface); isolation: isolate; }
        .hale-rail::before { content: ""; position: absolute; inset: 15% -12% auto; height: 70%; background: var(--clr-accent); opacity: .12; transform: rotate(-7deg); z-index: -1; }
        .hale-rail-copy { z-index: 1; }
        .hale-rail-copy h1 { max-width: 16rem; margin: .75rem 0; font-family: var(--font-heading); font-size: clamp(2rem, 5vw, 5rem); line-height: .92; }
        .hale-rail-copy p { max-width: 13rem; color: var(--clr-muted); font-size: var(--text-sm); }
        .hale-count { display: block; margin-top: 2rem; font-size: var(--text-xs); font-weight: 900; letter-spacing: .12em; }
        .hale-rail-image { justify-self: center; width: min(45vw, 25rem); aspect-ratio: 4 / 5; transform: rotate(-7deg) skewY(-2deg); filter: drop-shadow(var(--shadow-lg)); }
        .hale-rail-image img, .hale-garment img, .hale-story-card img { width: 100%; height: 100%; object-fit: contain; }
        .hale-rail-controls { display: grid; gap: .5rem; align-self: end; }
        .hale-rail-controls button { border: 1px solid var(--clr-border); background: var(--clr-bg); width: 2.75rem; aspect-ratio: 1; border-radius: var(--radius-pill); }
        .hale-detail { position: absolute; inset-inline-end: max(1rem, calc((100vw - 84rem) / 2)); bottom: clamp(1.5rem, 5vw, 4.5rem); border: 0; border-bottom: 1px solid currentColor; background: transparent; padding: .3rem 0; font-size: var(--text-sm); font-weight: 800; }
        .hale-stage { position: relative; min-height: clamp(35rem, 70vw, 52rem); padding: clamp(2rem, 7vw, 6rem) max(1rem, calc((100vw - 76rem) / 2)); background: var(--clr-bg); }
        .hale-watermark { position: absolute; inset: 13% auto auto 50%; color: var(--clr-border); font-family: var(--font-heading); font-size: clamp(4rem, 16vw, 15rem); font-weight: 900; line-height: .8; opacity: .5; transform: translateX(-50%); white-space: nowrap; pointer-events: none; }
        .hale-stage-head, .hale-stage-footer, .hale-thumbs { position: relative; z-index: 1; }
        .hale-stage-head p { margin-top: .5rem; font-family: var(--font-heading); font-size: clamp(1.5rem, 3vw, 3rem); }
        .hale-stage-canvas { position: relative; display: grid; place-items: center; height: clamp(19rem, 48vw, 35rem); }
        .hale-orbit { position: absolute; width: min(65vw, 27rem); aspect-ratio: 1; border: 1px solid var(--clr-border); border-radius: 50%; transform: rotate(-22deg) scaleY(.35); }
        .hale-orbit-two { transform: rotate(58deg) scaleY(.35); border-color: var(--clr-primary); opacity: .35; }
        .hale-garment { width: min(48vw, 23rem); height: min(52vw, 27rem); filter: drop-shadow(var(--shadow-xl)); }
        .hale-stage-index { position: absolute; inset-inline-end: 8%; top: 42%; font-size: clamp(3rem, 8vw, 6rem); font-family: var(--font-heading); font-weight: 900; color: var(--clr-primary); opacity: .65; }
        .hale-stage-footer { display: flex; justify-content: space-between; align-items: end; gap: 1rem; }
        .hale-stage-footer div { display: grid; gap: .25rem; }
        .hale-stage-footer span { color: var(--clr-muted); font-size: var(--text-sm); }
        .hale-cta { border: 0; border-radius: var(--radius-pill); background: var(--clr-primary); color: var(--clr-on-primary); padding: .8rem 1.25rem; font-weight: 900; }
        .hale-thumbs { display: flex; gap: .5rem; margin-top: 1.5rem; overflow-x: auto; scrollbar-width: none; }
        .hale-thumbs button { flex: 0 0 3.5rem; height: 4rem; padding: .2rem; border: 1px solid var(--clr-border); background: var(--clr-surface); opacity: .65; }
        .hale-thumbs button.is-active { border-color: var(--clr-primary); opacity: 1; }
        .hale-story { padding: clamp(3rem, 8vw, 8rem) max(1rem, calc((100vw - 76rem) / 2)); background: var(--clr-surface); }
        .hale-story-intro { display: grid; gap: .5rem; max-width: 32rem; }
        .hale-story-intro h2 { margin: 0; font-family: var(--font-heading); font-size: clamp(2.5rem, 7vw, 6rem); line-height: .9; }
        .hale-story-intro p { color: var(--clr-muted); }
        .hale-mosaic { display: grid; grid-template-columns: repeat(12, 1fr); gap: .75rem; margin-top: 3rem; }
        .hale-story-card { position: relative; min-height: 12rem; overflow: hidden; background: var(--clr-bg); }
        .hale-story-card img { transition: transform .5s var(--animate-spring); }
        .hale-story-card:hover img { transform: scale(1.05); }
        .hale-story-card span { position: absolute; inset: .75rem auto auto .75rem; padding: .25rem .45rem; background: var(--clr-bg); font-size: var(--text-xs); font-weight: 900; }
        .hale-story-card-1 { grid-column: span 5; grid-row: span 2; min-height: 30rem; }
        .hale-story-card-2 { grid-column: span 7; }
        .hale-story-card-3, .hale-story-card-4, .hale-story-card-5 { grid-column: span 7; }
        .hale-guarantees { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; margin-top: 4rem; border-top: 1px solid var(--clr-border); padding-top: 1rem; }
        .hale-guarantees div { display: grid; gap: .5rem; }
        .hale-guarantees b { color: var(--clr-primary); font-family: var(--font-heading); font-size: var(--text-2xl); }
        @media (max-width: 42rem) { .hale-rail { grid-template-columns: 1fr auto; min-height: 27rem; } .hale-rail-image { position: absolute; inset-inline-end: 5%; bottom: 2rem; width: 48vw; opacity: .75; } .hale-rail-controls { grid-column: 2; grid-row: 1; } .hale-detail { inset-inline-start: 1rem; inset-inline-end: auto; } .hale-story-card-1 { min-height: 20rem; } .hale-story-card-1, .hale-story-card-2, .hale-story-card-3, .hale-story-card-4, .hale-story-card-5 { grid-column: span 12; } .hale-guarantees { grid-template-columns: 1fr; gap: 1.25rem; } }
        @media (prefers-reduced-motion: reduce) { .hale-story-card img { transition: none; } }
      `}</style>
    </section>
  );
}
