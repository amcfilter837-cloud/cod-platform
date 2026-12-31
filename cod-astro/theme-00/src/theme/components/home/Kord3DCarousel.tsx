import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Heart,
  Info,
  Layers,
  Lock,
  Minus,
  Plus,
  RotateCw,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import {
  buildKordSlideTransform,
  formatKordPrice,
  KORD_COLORWAY_NAMES,
  KORD_PRODUCTS,
  KORD_SIZES,
  KORD_SVG_PATHS,
  KORD_SVG_TOKENS,
  KORD_VIEW_MODES,
  kordStageVars,
  loadKordStorage,
  saveKordStorage,
  type KordCartItem,
  type KordColorwaySpec,
  type KordGraphicType,
  type KordProductId,
  type KordProductSpec,
  type KordSizeId,
  type KordViewModeId,
} from "@/theme/showcases/kord-3d-data";

export interface KordProductCopy {
  subtitle: string;
  fit: string;
  print: string;
  care: string;
  origin: string;
  description: string;
  modelNote: string;
}

export interface KordLabels {
  brand: string;
  openFavAria: string;
  openBagAria: string;
  prevAria: string;
  nextAria: string;
  views: Record<KordViewModeId, string>;
  productInfoAria: string;
  saveAria: string;
  addToBag: string;
  added: string;
  weightLabel: string;
  organicCotton: string;
  printLabel: string;
  fitLabel: string;
  originLabel: string;
  careLabel: string;
  savedTitle: string;
  savedEmpty: string;
  moveToBag: string;
  bagTitle: string;
  bagEmpty: string;
  subtotal: string;
  checkout: string;
  checkoutSub: string;
  fullName: string;
  email: string;
  address: string;
  total: string;
  placeOrder: string;
  orderConfirmed: string;
  orderConfirmedBody: string;
  backToDrop: string;
  closeAria: string;
  removeAria: string;
  products: Record<KordProductId, KordProductCopy>;
}

function ShirtGraphic({
  type,
  side,
  ink,
  accent,
}: {
  type: KordGraphicType;
  side: "front" | "back";
  ink: string;
  accent: string;
}) {
  if (side === "front") {
    switch (type) {
      case "monolith":
        return (
          <g transform="translate(150, 152)">
            <rect x="2" y="2" width="96" height="58" fill="none" stroke={ink} strokeWidth="1.6" />
            <line x1="2" y1="22" x2="98" y2="22" stroke={ink} strokeWidth="1.2" />
            <line x1="34" y1="2" x2="34" y2="60" stroke={ink} strokeWidth="1.2" />
            <rect x="34" y="22" width="32" height="38" fill={accent} opacity="0.9" />
            <text x="50" y="15" textAnchor="middle" fill={ink} fontSize="8" fontWeight="700" letterSpacing="3">KØRD.01</text>
            <text x="50" y="75" textAnchor="middle" fill={ink} fontSize="6" letterSpacing="2.4" opacity="0.7">MONOLITH</text>
          </g>
        );
      case "nocturne":
        return (
          <g transform="translate(152, 156)">
            <circle cx="48" cy="28" r="24" fill="none" stroke={accent} strokeWidth="2.4" />
            <line x1="12" y1="28" x2="84" y2="28" stroke={ink} strokeWidth="1.6" />
            {[18, 28, 38, 48, 58, 68, 78].map((x, i) => {
              const h = [8, 16, 26, 36, 22, 14, 6][i];
              return <rect key={x} x={x - 1.5} y={28 - h / 2} width="3" height={h} fill={i === 3 ? accent : ink} />;
            })}
            <text x="48" y="68" textAnchor="middle" fill={ink} fontSize="7" fontWeight="700" letterSpacing="3">NOCTURNE</text>
          </g>
        );
      case "terrain":
        return (
          <g transform="translate(148, 150)">
            <rect x="0" y="0" width="104" height="62" rx="2" fill="none" stroke={ink} strokeWidth="1.3" opacity="0.6" />
            <path d="M6,44 Q28,16 52,32 T98,20" fill="none" stroke={ink} strokeWidth="1.6" />
            <path d="M6,52 Q30,28 54,40 T98,32" fill="none" stroke={accent} strokeWidth="1.4" />
            <path d="M12,26 Q42,6 68,20 T96,10" fill="none" stroke={ink} strokeWidth="1.1" opacity="0.65" />
            <circle cx="54" cy="30" r="3" fill={accent} />
            <text x="52" y="76" textAnchor="middle" fill={ink} fontSize="6.5" fontWeight="700" letterSpacing="2.2">36.3650° N · 6.6147° E</text>
          </g>
        );
      case "vector":
        return (
          <g transform="translate(200, 184)">
            <ellipse rx="46" ry="18" fill="none" stroke={ink} strokeWidth="1.6" transform="rotate(-18)" />
            <ellipse rx="46" ry="18" fill="none" stroke={accent} strokeWidth="1.6" transform="rotate(24)" />
            <circle r="10" fill={ink} />
            <circle r="4" fill={accent} />
            <text y="42" textAnchor="middle" fill={ink} fontSize="7" fontWeight="700" letterSpacing="3.5">VECTOR</text>
          </g>
        );
      case "solstice":
        return (
          <g transform="translate(200, 182)">
            <circle r="28" fill={accent} opacity="0.92" />
            <circle cx="9" cy="-6" r="24" fill={ink} opacity="0.16" />
            <line x1="-42" y1="0" x2="42" y2="0" stroke={ink} strokeWidth="1.4" />
            <text y="44" textAnchor="middle" fill={ink} fontSize="7.5" fontWeight="700" letterSpacing="3.5">SOLSTICE</text>
          </g>
        );
      case "static":
        return (
          <g transform="translate(150, 154)">
            <rect x="0" y="0" width="100" height="44" fill={accent} />
            <text x="50" y="29" textAnchor="middle" fill={KORD_SVG_TOKENS.staticInk} fontSize="16" fontWeight="900" letterSpacing="3">STATIC</text>
            <g transform="translate(6, 52)">
              {Array.from({ length: 24 }).map((_, i) => (
                <rect key={i} x={i * 3.8} y="0" width={i % 3 === 0 ? 2.4 : 1.1} height="12" fill={ink} opacity="0.85" />
              ))}
            </g>
          </g>
        );
      case "atelier":
        return (
          <g transform="translate(200, 182)">
            <path d="M-38,-14 Q0,-34 38,-14" fill="none" stroke={accent} strokeWidth="1.8" />
            <text y="2" textAnchor="middle" fill={ink} fontSize="13" fontWeight="800" letterSpacing="3.2">ATELIER</text>
            <text y="16" textAnchor="middle" fill={accent} fontSize="6.5" letterSpacing="3">NO. 07</text>
            <path d="M-28,28 L28,28" stroke={accent} strokeWidth="1.2" />
          </g>
        );
      case "prism":
      default:
        return (
          <g transform="translate(200, 182)">
            <polygon points="0,-32 32,0 0,32 -32,0" fill="none" stroke={ink} strokeWidth="1.8" />
            <polygon points="0,-20 20,0 0,20 -20,0" fill="none" stroke={accent} strokeWidth="1.4" />
            <line x1="-32" y1="0" x2="32" y2="0" stroke={ink} strokeWidth="1" opacity="0.6" />
            <line x1="0" y1="-32" x2="0" y2="32" stroke={ink} strokeWidth="1" opacity="0.6" />
            <text y="48" textAnchor="middle" fill={ink} fontSize="7" fontWeight="700" letterSpacing="3.5">PRISM</text>
          </g>
        );
    }
  }

  switch (type) {
    case "monolith":
      return (
        <g transform="translate(132, 134)">
          <rect x="0" y="0" width="136" height="176" fill="none" stroke={ink} strokeWidth="2" />
          <line x1="0" y1="40" x2="136" y2="40" stroke={ink} strokeWidth="1.4" />
          <line x1="0" y1="136" x2="136" y2="136" stroke={ink} strokeWidth="1.4" />
          <rect x="16" y="54" width="104" height="68" fill={accent} />
          <text x="68" y="27" textAnchor="middle" fill={ink} fontSize="14" fontWeight="900" letterSpacing="4">KØRD.</text>
          <text x="68" y="96" textAnchor="middle" fill={KORD_SVG_TOKENS.white} fontSize="22" fontWeight="900" letterSpacing="3">01</text>
          <text x="68" y="160" textAnchor="middle" fill={ink} fontSize="8" fontWeight="700" letterSpacing="2.8">SERIES 01</text>
        </g>
      );
    case "nocturne":
      return (
        <g transform="translate(200, 215)">
          <circle r="68" fill="none" stroke={accent} strokeWidth="3" />
          <circle r="54" fill="none" stroke={ink} strokeWidth="1.2" strokeDasharray="4 4" />
          <text y="-8" textAnchor="middle" fill={ink} fontSize="18" fontWeight="900" letterSpacing="4">NOCT</text>
          <text y="14" textAnchor="middle" fill={accent} fontSize="18" fontWeight="900" letterSpacing="4">URNE</text>
          <text y="92" textAnchor="middle" fill={ink} fontSize="8" letterSpacing="3">KD-02</text>
        </g>
      );
    case "terrain":
      return (
        <g transform="translate(130, 140)">
          <text x="70" y="16" textAnchor="middle" fill={ink} fontSize="14" fontWeight="900" letterSpacing="4">TERRAIN</text>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <path
              key={i}
              d={"M8," + (46 + i * 18) + " Q" + (45 + i * 4) + "," + (26 + i * 14) + " 72," + (48 + i * 17) + " T132," + (38 + i * 18)}
              fill="none"
              stroke={i % 2 === 0 ? ink : accent}
              strokeWidth="1.8"
            />
          ))}
          <text x="70" y="168" textAnchor="middle" fill={ink} fontSize="8" fontWeight="700" letterSpacing="2.5">KD-03</text>
        </g>
      );
    case "vector":
      return (
        <g transform="translate(200, 218)">
          <ellipse rx="72" ry="26" fill="none" stroke={ink} strokeWidth="2.2" transform="rotate(-24)" />
          <ellipse rx="72" ry="26" fill="none" stroke={accent} strokeWidth="2" transform="rotate(24)" />
          <ellipse rx="72" ry="26" fill="none" stroke={ink} strokeWidth="1.2" opacity="0.6" />
          <circle r="16" fill={accent} />
          <text y="86" textAnchor="middle" fill={ink} fontSize="11" fontWeight="800" letterSpacing="4">KD-04</text>
        </g>
      );
    case "solstice":
      return (
        <g transform="translate(200, 212)">
          <circle r="58" fill={accent} />
          <line x1="-74" y1="-12" x2="74" y2="-12" stroke={ink} strokeWidth="2" />
          <line x1="-74" y1="12" x2="74" y2="12" stroke={ink} strokeWidth="2" />
          <text y="5" textAnchor="middle" fill={KORD_SVG_TOKENS.white} fontSize="12" fontWeight="900" letterSpacing="4">SOLSTICE</text>
          <text y="86" textAnchor="middle" fill={ink} fontSize="8" fontWeight="700" letterSpacing="3">KD-05</text>
        </g>
      );
    case "static":
      return (
        <g transform="translate(128, 136)">
          <rect width="144" height="168" fill="none" stroke={accent} strokeWidth="2" />
          <text x="72" y="42" textAnchor="middle" fill={accent} fontSize="26" fontWeight="900" letterSpacing="4">06</text>
          <line x1="16" y1="60" x2="128" y2="60" stroke={ink} strokeWidth="2" />
          <text x="72" y="96" textAnchor="middle" fill={ink} fontSize="16" fontWeight="900" letterSpacing="3.5">STATIC</text>
          <text x="72" y="118" textAnchor="middle" fill={ink} fontSize="8" letterSpacing="2.4" opacity="0.75">KD-06</text>
          <rect x="24" y="134" width="96" height="18" fill={accent} />
        </g>
      );
    case "atelier":
      return (
        <g transform="translate(200, 210)">
          <rect x="-58" y="-66" width="116" height="132" rx="58" fill="none" stroke={accent} strokeWidth="2.4" />
          <text y="-8" textAnchor="middle" fill={ink} fontSize="16" fontWeight="900" letterSpacing="3.5">KØRD.</text>
          <text y="16" textAnchor="middle" fill={accent} fontSize="10" fontWeight="700" letterSpacing="3">ATELIER</text>
          <text y="92" textAnchor="middle" fill={ink} fontSize="8" letterSpacing="3">KD-07</text>
        </g>
      );
    case "prism":
    default:
      return (
        <g transform="translate(200, 216)">
          <polygon points="0,-72 68,0 0,72 -68,0" fill="none" stroke={ink} strokeWidth="2.4" />
          <polygon points="0,-48 44,0 0,48 -44,0" fill="none" stroke={accent} strokeWidth="2" />
          <polygon points="0,-24 22,0 0,24 -22,0" fill={accent} opacity="0.85" />
          <text y="94" textAnchor="middle" fill={ink} fontSize="10" fontWeight="800" letterSpacing="4">KD-08</text>
        </g>
      );
  }
}

function HeavyTeeSVG({
  product,
  colorway,
  side = "front",
  viewMode = "front",
  className = "",
}: {
  product: KordProductSpec;
  colorway: KordColorwaySpec;
  side?: "front" | "back";
  viewMode?: KordViewModeId;
  className?: string;
}) {
  const uid = product.id + "-" + colorway.id + "-" + side + "-" + viewMode;
  const bodyGradId = "kord-body-" + uid;
  const foldGradId = "kord-fold-" + uid;
  const isModel = viewMode === "on-model";

  return (
    <svg viewBox="0 0 400 440" className={className} role="img" aria-label={product.name}>
      <defs>
        <linearGradient id={bodyGradId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={colorway.shade} />
          <stop offset="28%" stopColor={colorway.highlight} />
          <stop offset="55%" stopColor={colorway.fabric} />
          <stop offset="85%" stopColor={colorway.shade} />
          <stop offset="100%" stopColor={colorway.fabric} />
        </linearGradient>
        <linearGradient id={foldGradId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={KORD_SVG_TOKENS.black} stopOpacity="0.06" />
          <stop offset="50%" stopColor={KORD_SVG_TOKENS.white} stopOpacity="0.05" />
          <stop offset="100%" stopColor={KORD_SVG_TOKENS.black} stopOpacity="0.14" />
        </linearGradient>
      </defs>

      <ellipse cx="200" cy="414" rx="116" ry="11" fill={KORD_SVG_TOKENS.black} opacity="0.14" />

      {isModel && (
        <g opacity="0.22" fill={product.ink}>
          <circle cx="200" cy="36" r="24" />
          <path d="M182,58 L218,58 L224,84 L176,84 Z" />
          <path d="M40,214 L74,218 L66,286 L34,282 Z" />
          <path d="M360,214 L326,218 L334,286 L366,282 Z" />
          <rect x="134" y="382" width="54" height="32" rx="6" />
          <rect x="212" y="382" width="54" height="32" rx="6" />
        </g>
      )}

      <g>
        {side === "front" && <path d={KORD_SVG_PATHS.neckDepth} fill={colorway.shade} />}

        <path d={KORD_SVG_PATHS.teeBody} fill={"url(#" + bodyGradId + ")"} stroke={colorway.shade} strokeWidth="1.6" />
        <path d={KORD_SVG_PATHS.teeFold} fill={"url(#" + foldGradId + ")"} opacity="0.7" />
        <path d="M148,220 Q144,300 136,384" stroke={KORD_SVG_TOKENS.black} strokeWidth="10" fill="none" opacity="0.035" />
        <path d="M254,230 Q260,305 268,384" stroke={KORD_SVG_TOKENS.black} strokeWidth="10" fill="none" opacity="0.045" />

        <path
          d={side === "front" ? KORD_SVG_PATHS.collarFront : KORD_SVG_PATHS.collarBack}
          fill={colorway.collar}
          stroke={colorway.shade}
          strokeWidth="1.3"
        />

        <line x1="106" y1="86" x2="112" y2="188" stroke={colorway.shade} strokeWidth="1.2" opacity="0.6" />
        <line x1="294" y1="86" x2="288" y2="188" stroke={colorway.shade} strokeWidth="1.2" opacity="0.6" />
        <line x1="39" y1="168" x2="82" y2="218" stroke={colorway.shade} strokeWidth="1" strokeDasharray="3 3" opacity="0.65" />
        <line x1="361" y1="168" x2="318" y2="218" stroke={colorway.shade} strokeWidth="1" strokeDasharray="3 3" opacity="0.65" />
        <path d="M114,376 Q200,388 286,376" fill="none" stroke={colorway.shade} strokeWidth="1.3" strokeDasharray="4 3" opacity="0.7" />

        {side === "front" && <rect x="184" y="88" width="32" height="12" rx="1" fill={colorway.ink} opacity="0.16" />}

        <ShirtGraphic type={product.graphicType} side={side} ink={colorway.ink} accent={colorway.accent} />
      </g>
    </svg>
  );
}

export interface Kord3DCarouselProps {
  isRTL: boolean;
  dzdSymbol: string;
  labels: KordLabels;
}

const HEART_SM_FILL = "w-3.5 h-3.5 fill-current";
const HEART_SM_IDLE = "w-3.5 h-3.5";
const HEART_FILL = "w-4 h-4 fill-current";
const HEART_IDLE = "w-4 h-4";

export default function Kord3DCarousel({ isRTL, dzdSymbol, labels }: Kord3DCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [colorwayIdxMap, setColorwayIdxMap] = useState<Record<string, number>>({});
  const [selectedSize, setSelectedSize] = useState<KordSizeId>("L");
  const [viewMode, setViewMode] = useState<KordViewModeId>("front");
  const [currency, setCurrency] = useState<"USD" | "DZD">("USD");
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [reducedMotion, setReducedMotion] = useState(false);

  const dragStartX = useRef<number | null>(null);
  const lastWheelTime = useRef(0);

  const [favorites, setFavorites] = useState<KordProductId[]>(() =>
    loadKordStorage<KordProductId[]>("kord_favorites", ["kord-01-brutalist"]),
  );
  const [cart, setCart] = useState<KordCartItem[]>(() =>
    loadKordStorage<KordCartItem[]>("kord_cart", []),
  );

  const [infoOpen, setInfoOpen] = useState(false);
  const [favOpen, setFavOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [orderComplete, setOrderComplete] = useState(false);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const count = KORD_PRODUCTS.length;
  const activeProduct = KORD_PRODUCTS[activeIndex];
  const activeCopy = labels.products[activeProduct.id];
  const activeColorIdx = colorwayIdxMap[activeProduct.id] || 0;
  const activeColorway = activeProduct.colorways[activeColorIdx] || activeProduct.colorways[0];
  const isFavorited = favorites.includes(activeProduct.id);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    saveKordStorage("kord_favorites", favorites);
  }, [favorites]);

  useEffect(() => {
    saveKordStorage("kord_cart", cart);
  }, [cart]);

  const navigate = useCallback(
    (delta: number) => {
      setActiveIndex((prev) => (prev + delta + count) % count);
      setViewMode((m) => (m === "details" ? "front" : m));
    },
    [count],
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") navigate(isRTL ? -1 : 1);
      if (e.key === "ArrowLeft") navigate(isRTL ? 1 : -1);
      if (e.key === "Escape") {
        setInfoOpen(false);
        setFavOpen(false);
        setCartOpen(false);
        setCheckoutOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [navigate, isRTL]);

  const handleWheel = (e: React.WheelEvent<HTMLElement>) => {
    if (infoOpen || favOpen || cartOpen || checkoutOpen) return;
    const now = Date.now();
    if (now - lastWheelTime.current < 420) return;
    if (Math.abs(e.deltaX) > 30 || Math.abs(e.deltaY) > 40) {
      lastWheelTime.current = now;
      navigate(e.deltaX > 0 || e.deltaY > 0 ? 1 : -1);
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragStartX.current = e.clientX;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartX.current === null) return;
    const diff = e.clientX - dragStartX.current;
    dragStartX.current = null;
    if (Math.abs(diff) > 55) {
      navigate(diff < 0 ? 1 : -1);
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (reducedMotion || typeof window === "undefined") return;
    const nx = (e.clientX / window.innerWidth - 0.5) * 2;
    const ny = (e.clientY / window.innerHeight - 0.5) * 2;
    setTilt({ x: nx, y: ny });
  };

  const toggleFavorite = (id: KordProductId) => {
    setFavorites((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleAddToCart = (
    product: KordProductSpec = activeProduct,
    colorway: KordColorwaySpec = activeColorway,
    size: KordSizeId = selectedSize,
  ) => {
    const key = product.id + "-" + colorway.id + "-" + size;
    setCart((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) => (i.key === key ? { ...i, qty: i.qty + 1 } : i));
      }
      return [
        ...prev,
        {
          key,
          productId: product.id,
          graphicType: product.graphicType,
          colorway,
          size,
          priceUSD: product.priceUSD,
          priceDZD: product.priceDZD,
          qty: 1,
        },
      ];
    });
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1400);
    setCartOpen(true);
  };

  const updateCartQty = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((i) => (i.key === key ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0),
    );
  };

  const cartCount = cart.reduce((sum, i) => sum + i.qty, 0);
  const subtotalUSD = cart.reduce((sum, i) => sum + i.priceUSD * i.qty, 0);
  const subtotalDZD = cart.reduce((sum, i) => sum + i.priceDZD * i.qty, 0);

  const getOffset = (idx: number) => {
    let diff = idx - activeIndex;
    if (diff > count / 2) diff -= count;
    if (diff < -count / 2) diff += count;
    return diff;
  };

  const ghostTransform = reducedMotion
    ? undefined
    : "translate3d(" + -tilt.x * 28 + "px, " + -tilt.y * 18 + "px, 0)";

  const stageStyle = kordStageVars(activeProduct) as React.CSSProperties;

  return (
    <section
      dir={isRTL ? "rtl" : "ltr"}
      onMouseMove={handleMouseMove}
      onWheel={handleWheel}
      style={stageStyle}
      className="relative h-[100svh] w-full overflow-hidden select-none transition-colors duration-700 ease-out flex flex-col justify-between bg-[var(--kord-bg)] text-[var(--kord-ink)]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 flex flex-col items-center justify-center overflow-hidden z-0"
      >
        <div
          style={{
            transform: ghostTransform,
            transition: reducedMotion ? "none" : "transform 0.25s ease-out",
          }}
          className="kord-display-type text-[22vw] sm:text-[18vw] leading-[0.86] tracking-tight opacity-[0.065] whitespace-nowrap uppercase text-[var(--kord-ink)]"
        >
          {activeProduct.name}
        </div>
      </div>

      <header className="relative z-20 flex items-center justify-between px-4 sm:px-8 pt-4 sm:pt-6 gap-2">
        <div className="flex items-center gap-3 sm:gap-4">
          <span className="kord-display-type text-2xl sm:text-3xl tracking-[0.06em]">
            {labels.brand}
          </span>
          <span
            className="text-xs font-medium tabular-nums tracking-[0.2em] text-[var(--kord-muted)]"
            dir="ltr"
          >
            {String(activeIndex + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setCurrency((c) => (c === "USD" ? "DZD" : "USD"))}
            className="min-h-[40px] px-3 rounded-full border backdrop-blur-md text-[11px] font-semibold tracking-wider hover:opacity-80 transition-opacity bg-[var(--kord-surface)] border-[var(--kord-border)]"
          >
            {currency}
          </button>

          <button
            type="button"
            onClick={() => setFavOpen(true)}
            aria-label={labels.openFavAria}
            className="min-h-[40px] px-3 rounded-full border backdrop-blur-md inline-flex items-center gap-1.5 text-xs font-medium hover:opacity-80 transition-opacity bg-[var(--kord-surface)] border-[var(--kord-border)]"
          >
            <Heart className={favorites.length > 0 ? HEART_SM_FILL : HEART_SM_IDLE} />
            <span className="tabular-nums">{favorites.length}</span>
          </button>

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            aria-label={labels.openBagAria}
            className="min-h-[40px] px-3.5 rounded-full inline-flex items-center gap-2 text-xs font-semibold hover:opacity-90 transition-opacity bg-[var(--kord-ink)] text-[var(--kord-bg)]"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span className="tabular-nums">{cartCount}</span>
          </button>
        </div>
      </header>

      <div
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        className="relative z-10 flex-1 flex items-center justify-center cursor-grab active:cursor-grabbing kord-perspective"
      >
        <button
          type="button"
          onClick={() => navigate(isRTL ? 1 : -1)}
          aria-label={labels.prevAria}
          className="absolute start-3 sm:start-8 top-1/2 -translate-y-1/2 z-30 w-11 h-11 rounded-full border backdrop-blur-md inline-flex items-center justify-center hover:scale-105 active:scale-95 transition-transform bg-[var(--kord-surface)] border-[var(--kord-border)]"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={() => navigate(isRTL ? -1 : 1)}
          aria-label={labels.nextAria}
          className="absolute end-3 sm:end-8 top-1/2 -translate-y-1/2 z-30 w-11 h-11 rounded-full border backdrop-blur-md inline-flex items-center justify-center hover:scale-105 active:scale-95 transition-transform bg-[var(--kord-surface)] border-[var(--kord-border)]"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        <div className="relative w-full h-full flex items-center justify-center kord-preserve-3d">
          {KORD_PRODUCTS.map((item, idx) => {
            const offset = getOffset(idx);
            const absOffset = Math.abs(offset);
            if (absOffset > 2) return null;

            const isActive = offset === 0;
            const cIdx = colorwayIdxMap[item.id] || 0;
            const cw = item.colorways[cIdx] || item.colorways[0];

            const tx = offset * 34;
            const tz = isActive ? (viewMode === "details" ? 140 : 40) : -absOffset * 260;
            const ry = isActive ? (reducedMotion ? 0 : tilt.x * 12) : offset * -32;
            const rx = isActive ? (reducedMotion ? 0 : -tilt.y * 8) : 0;
            const scale = isActive
              ? viewMode === "details"
                ? 1.45
                : 1
              : absOffset === 1
                ? 0.68
                : 0.45;
            const opacity = isActive ? 1 : absOffset === 1 ? 0.52 : 0.18;
            const blur = isActive ? 0 : absOffset === 1 ? 1.5 : 4;

            return (
              <div
                key={item.id}
                onClick={() => !isActive && setActiveIndex(idx)}
                style={{
                  transform: buildKordSlideTransform(tx, tz, ry, rx, scale),
                  opacity,
                  filter: blur > 0 ? "blur(" + blur + "px)" : "none",
                  zIndex: isActive ? 20 : 10 - absOffset,
                }}
                className="kord-spring-carousel absolute w-[250px] sm:w-[340px] lg:w-[400px] aspect-[10/11] flex items-center justify-center kord-preserve-3d cursor-pointer"
              >
                <div
                  style={{
                    transform: isActive && viewMode === "back" ? "rotateY(180deg)" : "rotateY(0deg)",
                  }}
                  className="kord-flip-stage relative w-full h-full kord-preserve-3d"
                >
                  <div className="kord-backface-hidden absolute inset-0 flex items-center justify-center">
                    <HeavyTeeSVG
                      product={item}
                      colorway={cw}
                      side="front"
                      viewMode={isActive ? viewMode : "front"}
                      className="w-full h-full object-contain drop-shadow-2xl"
                    />
                  </div>

                  <div
                    style={{ transform: "rotateY(180deg)" }}
                    className="kord-backface-hidden absolute inset-0 flex items-center justify-center"
                  >
                    <HeavyTeeSVG
                      product={item}
                      colorway={cw}
                      side="back"
                      viewMode={isActive ? viewMode : "front"}
                      className="w-full h-full object-contain drop-shadow-2xl"
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="pointer-events-none absolute top-1 sm:top-3 start-1/2 -translate-x-1/2 z-20 text-center space-y-0.5">
          <p
            className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[var(--kord-muted)]"
            dir="ltr"
          >
            {activeProduct.code} · {activeProduct.gsm}
          </p>
          <h1 className="text-lg sm:text-xl font-bold tracking-[0.04em]">{activeProduct.name}</h1>
          <p className="text-sm font-medium tabular-nums" dir="ltr">
            {formatKordPrice(activeProduct.priceUSD, activeProduct.priceDZD, currency, dzdSymbol)}
          </p>
        </div>

        {viewMode === "on-model" && (
          <div className="pointer-events-none absolute bottom-3 start-1/2 -translate-x-1/2 px-3 py-1 rounded-full border backdrop-blur-md text-[11px] font-medium z-20 whitespace-nowrap bg-[var(--kord-surface)] border-[var(--kord-border)]">
            {activeCopy.modelNote}
          </div>
        )}
      </div>

      <footer className="relative z-20 px-3 sm:px-6 pb-4 sm:pb-6 flex justify-center">
        <div className="w-full max-w-5xl rounded-2xl sm:rounded-full border backdrop-blur-xl px-3 py-2.5 sm:px-4 sm:py-2 flex flex-wrap items-center justify-between gap-2.5 shadow-lg bg-[var(--kord-surface)] border-[var(--kord-border)]">
          <div className="flex items-center gap-1 overflow-x-auto">
            {KORD_VIEW_MODES.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setViewMode(m)}
                className={
                  "min-h-[36px] px-2.5 rounded-full text-[11px] font-semibold whitespace-nowrap transition-colors hover:opacity-85 inline-flex items-center gap-1 " +
                  (viewMode === m
                    ? "bg-[var(--kord-ink)] text-[var(--kord-bg)]"
                    : "text-[var(--kord-ink)]")
                }
              >
                {m === "back" && <RotateCw className="w-3 h-3" />}
                <span>{labels.views[m]}</span>
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            {activeProduct.colorways.map((cw, idx) => (
              <button
                key={cw.id}
                type="button"
                onClick={() => setColorwayIdxMap((prev) => ({ ...prev, [activeProduct.id]: idx }))}
                title={KORD_COLORWAY_NAMES[cw.id] ?? cw.id}
                aria-label={KORD_COLORWAY_NAMES[cw.id] ?? cw.id}
                style={{ borderColor: idx === activeColorIdx ? activeProduct.ink : "transparent" }}
                className="w-8 h-8 rounded-full p-0.5 border-2 transition-transform hover:scale-110"
              >
                <span className="block w-full h-full rounded-full border border-black/15" style={{ backgroundColor: cw.fabric }} />
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1">
            {KORD_SIZES.map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => setSelectedSize(sz)}
                className={
                  "min-w-[32px] h-8 px-1.5 rounded-full border text-[10px] font-bold transition-colors " +
                  (selectedSize === sz
                    ? "bg-[var(--kord-ink)] text-[var(--kord-bg)] border-[var(--kord-ink)]"
                    : "border-[var(--kord-border)]")
                }
              >
                {sz}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5 ms-auto sm:ms-0">
            <button
              type="button"
              onClick={() => setInfoOpen(true)}
              aria-label={labels.productInfoAria}
              className="w-10 h-10 rounded-full border border-[var(--kord-border)] inline-flex items-center justify-center hover:opacity-75 transition-opacity"
            >
              <Info className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => toggleFavorite(activeProduct.id)}
              aria-label={labels.saveAria}
              className="w-10 h-10 rounded-full border border-[var(--kord-border)] inline-flex items-center justify-center hover:opacity-75 transition-opacity"
            >
              <Heart className={isFavorited ? HEART_FILL : HEART_IDLE} />
            </button>

            <button
              type="button"
              onClick={() => handleAddToCart()}
              className="min-h-[40px] px-4 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 hover:opacity-90 transition-opacity whitespace-nowrap bg-[var(--kord-ink)] text-[var(--kord-bg)]"
            >
              {addedFeedback ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>{labels.added}</span>
                </>
              ) : (
                <span>{labels.addToBag}</span>
              )}
            </button>
          </div>
        </div>
      </footer>

      {infoOpen && (
        <div className="fixed inset-0 z-50 flex justify-end text-neutral-900">
          <div onClick={() => setInfoOpen(false)} className="absolute inset-0 bg-black/30 backdrop-blur-sm" />
          <div className="relative w-full max-w-md bg-white h-full p-6 flex flex-col justify-between overflow-y-auto">
            <div className="space-y-6">
              <div className="flex items-start justify-between border-b border-neutral-200 pb-4">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-neutral-500" dir="ltr">
                    {activeProduct.code} · {activeProduct.gsm}
                  </p>
                  <h2 className="kord-display-type text-3xl tracking-wide mt-1">{activeProduct.name}</h2>
                  <p className="text-xs text-neutral-500">{activeCopy.subtitle}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setInfoOpen(false)}
                  aria-label={labels.closeAria}
                  className="w-10 h-10 rounded-full hover:bg-neutral-100 inline-flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <p className="text-sm text-neutral-700 leading-relaxed">{activeCopy.description}</p>

              <div className="space-y-3 border-t border-neutral-200 pt-4 text-xs">
                <div className="flex justify-between gap-2">
                  <span className="text-neutral-500 inline-flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5" /> {labels.weightLabel}
                  </span>
                  <span className="font-semibold">
                    {activeProduct.gsm} {labels.organicCotton}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-neutral-500 inline-flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" /> {labels.printLabel}
                  </span>
                  <span className="font-semibold text-end">{activeCopy.print}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-neutral-500 inline-flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5" /> {labels.fitLabel}
                  </span>
                  <span className="font-semibold text-end">{activeCopy.fit}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-neutral-500">{labels.originLabel}</span>
                  <span className="font-semibold text-end">{activeCopy.origin}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-neutral-500">{labels.careLabel}</span>
                  <span className="font-semibold text-end">{activeCopy.care}</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setInfoOpen(false);
                handleAddToCart();
              }}
              className="w-full min-h-[48px] mt-6 rounded-full bg-neutral-900 text-white text-xs font-semibold hover:bg-neutral-800 transition-colors"
            >
              {labels.addToBag} — {formatKordPrice(activeProduct.priceUSD, activeProduct.priceDZD, currency, dzdSymbol)}
            </button>
          </div>
        </div>
      )}

      {favOpen && (
        <div className="fixed inset-0 z-50 flex justify-end text-neutral-900">
          <div onClick={() => setFavOpen(false)} className="absolute inset-0 bg-black/30 backdrop-blur-sm" />
          <div className="relative w-full max-w-sm bg-white h-full p-6 flex flex-col">
            <div className="flex items-center justify-between border-b border-neutral-200 pb-4">
              <h2 className="text-base font-semibold">
                {labels.savedTitle} ({favorites.length})
              </h2>
              <button
                type="button"
                onClick={() => setFavOpen(false)}
                aria-label={labels.closeAria}
                className="w-10 h-10 rounded-full hover:bg-neutral-100 inline-flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto py-4 space-y-4">
              {favorites.length === 0 ? (
                <p className="text-xs text-neutral-500">{labels.savedEmpty}</p>
              ) : (
                favorites.map((id) => {
                  const p = KORD_PRODUCTS.find((x) => x.id === id);
                  if (!p) return null;
                  return (
                    <div key={id} className="flex items-center justify-between gap-3 border-b border-neutral-100 pb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-14 h-16 rounded-xl bg-neutral-100 p-1 shrink-0">
                          <HeavyTeeSVG product={p} colorway={p.colorways[0]} className="w-full h-full object-contain" />
                        </div>
                        <div>
                          <p className="text-xs font-bold">{p.name}</p>
                          <p className="text-[11px] text-neutral-500 tabular-nums" dir="ltr">
                            {formatKordPrice(p.priceUSD, p.priceDZD, currency, dzdSymbol)}
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              handleAddToCart(p, p.colorways[0], "L");
                              setFavOpen(false);
                            }}
                            className="text-[11px] font-semibold underline mt-1"
                          >
                            {labels.moveToBag}
                          </button>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleFavorite(id)}
                        aria-label={labels.removeAria}
                        className="w-10 h-10 inline-flex items-center justify-center text-neutral-400 hover:text-neutral-900"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {cartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end text-neutral-900">
          <div onClick={() => setCartOpen(false)} className="absolute inset-0 bg-black/30 backdrop-blur-sm" />
          <div className="relative w-full max-w-md bg-white h-full p-6 flex flex-col">
            <div className="flex items-center justify-between border-b border-neutral-200 pb-4">
              <h2 className="text-base font-semibold">
                {labels.bagTitle} ({cartCount})
              </h2>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                aria-label={labels.closeAria}
                className="w-10 h-10 rounded-full hover:bg-neutral-100 inline-flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto py-4 space-y-4">
              {cart.length === 0 ? (
                <p className="text-xs text-neutral-500">{labels.bagEmpty}</p>
              ) : (
                cart.map((item) => {
                  const prod = KORD_PRODUCTS.find((p) => p.id === item.productId) || KORD_PRODUCTS[0];
                  const cwName = KORD_COLORWAY_NAMES[item.colorway.id] ?? item.colorway.id;
                  return (
                    <div key={item.key} className="flex items-start justify-between gap-3 border-b border-neutral-100 pb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-14 h-16 rounded-xl bg-neutral-100 p-1 shrink-0">
                          <HeavyTeeSVG product={prod} colorway={item.colorway} className="w-full h-full object-contain" />
                        </div>
                        <div className="space-y-0.5">
                          <p className="text-xs font-bold">{prod.name}</p>
                          <p className="text-[11px] text-neutral-500">
                            {cwName} · {item.size}
                          </p>
                          <div className="flex items-center gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() => updateCartQty(item.key, -1)}
                              aria-label="-"
                              className="w-8 h-8 rounded-full border border-neutral-200 inline-flex items-center justify-center hover:border-neutral-900"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="text-xs tabular-nums w-4 text-center">{item.qty}</span>
                            <button
                              type="button"
                              onClick={() => updateCartQty(item.key, 1)}
                              aria-label="+"
                              className="w-8 h-8 rounded-full border border-neutral-200 inline-flex items-center justify-center hover:border-neutral-900"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      </div>
                      <div className="text-end space-y-2">
                        <p className="text-xs font-semibold tabular-nums" dir="ltr">
                          {formatKordPrice(item.priceUSD * item.qty, item.priceDZD * item.qty, currency, dzdSymbol)}
                        </p>
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.key, -item.qty)}
                          aria-label={labels.removeAria}
                          className="w-8 h-8 inline-flex items-center justify-center text-neutral-400 hover:text-neutral-900"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {cart.length > 0 && (
              <div className="border-t border-neutral-200 pt-4 space-y-3">
                <div className="flex justify-between text-sm font-semibold">
                  <span>{labels.subtotal}</span>
                  <span className="tabular-nums" dir="ltr">
                    {formatKordPrice(subtotalUSD, subtotalDZD, currency, dzdSymbol)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setCartOpen(false);
                    setOrderComplete(false);
                    setCheckoutOpen(true);
                  }}
                  className="w-full min-h-[48px] rounded-full bg-neutral-900 text-white text-xs font-semibold inline-flex items-center justify-center gap-2 hover:bg-neutral-800"
                >
                  <span>{labels.checkout}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {checkoutOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 text-neutral-900">
          <div onClick={() => setCheckoutOpen(false)} className="absolute inset-0 bg-black/35 backdrop-blur-sm" />
          <div className="relative w-full max-w-md bg-white rounded-3xl p-7">
            <button
              type="button"
              onClick={() => setCheckoutOpen(false)}
              aria-label={labels.closeAria}
              className="absolute top-4 end-4 w-10 h-10 rounded-full hover:bg-neutral-100 inline-flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
            {orderComplete ? (
              <div className="py-6 text-center space-y-4">
                <div className="w-11 h-11 rounded-full bg-neutral-900 text-white mx-auto flex items-center justify-center">
                  <Check className="w-5 h-5" />
                </div>
                <h3 className="kord-display-type text-2xl tracking-wide">{labels.orderConfirmed}</h3>
                <p className="text-xs text-neutral-500 max-w-xs mx-auto leading-relaxed">
                  {labels.orderConfirmedBody}
                </p>
                <button
                  type="button"
                  onClick={() => setCheckoutOpen(false)}
                  className="px-6 min-h-[44px] rounded-full bg-neutral-900 text-white text-xs font-semibold"
                >
                  {labels.backToDrop}
                </button>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setCart([]);
                  setOrderComplete(true);
                }}
                className="space-y-4"
              >
                <div>
                  <h3 className="kord-display-type text-2xl tracking-wide">{labels.checkout}</h3>
                  <p className="text-[11px] text-neutral-500 flex items-center gap-1 mt-0.5">
                    <Lock className="w-3 h-3" />
                    <span>{labels.checkoutSub}</span>
                  </p>
                </div>
                <input required placeholder={labels.fullName} className="w-full h-11 px-3.5 rounded-xl bg-neutral-100 border border-neutral-200 text-xs outline-none focus:border-neutral-900" />
                <input required type="email" placeholder={labels.email} className="w-full h-11 px-3.5 rounded-xl bg-neutral-100 border border-neutral-200 text-xs outline-none focus:border-neutral-900" />
                <input required placeholder={labels.address} className="w-full h-11 px-3.5 rounded-xl bg-neutral-100 border border-neutral-200 text-xs outline-none focus:border-neutral-900" />
                <div className="flex justify-between pt-2 text-sm font-semibold">
                  <span className="text-neutral-500">{labels.total}</span>
                  <span className="tabular-nums" dir="ltr">
                    {formatKordPrice(subtotalUSD, subtotalDZD, currency, dzdSymbol)}
                  </span>
                </div>
                <button
                  type="submit"
                  className="w-full min-h-[48px] rounded-full bg-neutral-900 text-white text-xs font-semibold hover:bg-neutral-800"
                >
                  {labels.placeOrder}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
