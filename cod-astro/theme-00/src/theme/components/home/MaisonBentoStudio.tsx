import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Check,
  Heart,
  Layers,
  Lock,
  Maximize2,
  Minus,
  Plus,
  Ruler,
  Search,
  ShieldCheck,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  Star,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import {
  buildMaisonGarmentPath,
  cloneMaisonCatalog,
  formatMaisonPrice,
  loadMaisonStorage,
  MAISON_CATEGORIES,
  MAISON_COLORWAY_NAMES,
  MAISON_FREE_SHIPPING_USD,
  MAISON_SIZE_GUIDE_ROWS,
  MAISON_SIZES,
  MAISON_SVG_PATHS,
  MAISON_SVG_TOKENS,
  MAISON_VIEW_MODES,
  saveMaisonStorage,
  type MaisonCartItem,
  type MaisonCategoryId,
  type MaisonColorwaySpec,
  type MaisonFitId,
  type MaisonProductId,
  type MaisonProductSpec,
  type MaisonSilhouetteId,
  type MaisonSizeId,
  type MaisonViewModeId,
} from "@/theme/showcases/maison-studio-data";

export interface MaisonProductCopy {
  name: string;
  fabric: string;
  description: string;
  fitNote: string;
  modelNote: string;
  origin: string;
  care: string;
}

export interface MaisonStudioLabels {
  brand: string;
  searchPlaceholder: string;
  clearSearchAria: string;
  openFavAria: string;
  openBagAria: string;
  collectionLabel: string;
  sortAria: string;
  sortFeatured: string;
  sortPriceAsc: string;
  sortPriceDesc: string;
  sortRating: string;
  inStock: string;
  newArrival: string;
  emptyFilter: string;
  fullscreenAria: string;
  closeEsc: string;
  colorLabel: string;
  sizeLabel: string;
  sizeGuide: string;
  sizeGuideTitle: string;
  bustLabel: string;
  waistLabel: string;
  hipLabel: string;
  addToBag: string;
  addedToBag: string;
  save: string;
  saved: string;
  freeOver: string;
  fitFeedback: string;
  runsSmall: string;
  trueToSize: string;
  runsLarge: string;
  reviewsTitle: string;
  yourName: string;
  reviewPlaceholder: string;
  writeReview: string;
  justNow: string;
  favTitle: string;
  favEmpty: string;
  moveToBag: string;
  bagTitle: string;
  bagEmpty: string;
  freeShipUnlocked: string;
  freeShipPrefix: string;
  freeShipSuffix: string;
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
  continueBrowsing: string;
  closeAria: string;
  removeAria: string;
  macroCaption: string;
  categories: Record<MaisonCategoryId, string>;
  views: Record<MaisonViewModeId, string>;
  products: Record<MaisonProductId, MaisonProductCopy>;
}

const CAT_ACTIVE = "bg-[var(--theme-stage-ink)] text-white";
const CAT_IDLE = "text-neutral-500 hover:text-[var(--theme-stage-ink)] hover:bg-[var(--theme-stage-bg)]";
const CAT_MOBILE_ACTIVE = "bg-[var(--theme-stage-ink)] text-white border-[var(--theme-stage-ink)]";
const CAT_MOBILE_IDLE = "bg-white text-neutral-500 border-[var(--theme-stage-border)]";
const STOCK_ACTIVE = "bg-[var(--theme-stage-ink)] text-white border-[var(--theme-stage-ink)]";
const STOCK_IDLE = "bg-[var(--theme-stage-bg)] text-neutral-500 border-[var(--theme-stage-border)]";
const NEW_ACTIVE = "bg-[var(--theme-stage-accent)] text-white border-[var(--theme-stage-accent)]";
const TILE_ACTIVE = "bg-stone-50 border-[var(--theme-stage-ink)]";
const TILE_IDLE = "bg-white border-[var(--theme-stage-border)] hover:border-[var(--theme-stage-accent)]";
const SWATCH_ACTIVE = "border-[var(--theme-stage-ink)] scale-105";
const SWATCH_IDLE = "border-[var(--theme-stage-border)] hover:border-[var(--theme-stage-accent)]";
const SIZE_OOS = "bg-[var(--theme-stage-bg)] text-neutral-400 border-[var(--theme-stage-border)] line-through cursor-not-allowed";
const SIZE_ACTIVE = "bg-[var(--theme-stage-ink)] text-white border-[var(--theme-stage-ink)]";
const SIZE_IDLE = "bg-white border-[var(--theme-stage-border)] hover:border-[var(--theme-stage-ink)]";
const HEART_FILLED = "w-3.5 h-3.5 fill-stone-900 text-stone-900";
const HEART_OUTLINE = "w-3.5 h-3.5";
const HEART_LG_FILLED = "w-4 h-4 fill-stone-900 text-stone-900";
const HEART_LG_OUTLINE = "w-4 h-4 text-stone-900";
const STAR_FILLED = "w-3 h-3 fill-stone-900 text-stone-900";
const STAR_EMPTY = "w-3 h-3 text-stone-300";
const STAR_LG_FILLED = "w-4 h-4 fill-stone-900 text-stone-900";
const STAR_LG_EMPTY = "w-4 h-4 text-stone-300";

function GhostMannequinSVG({
  silhouette,
  colorway,
  view = "front",
  className = "",
  label,
  macroCaption,
}: {
  silhouette: MaisonSilhouetteId;
  colorway: MaisonColorwaySpec;
  view?: MaisonViewModeId;
  className?: string;
  label: string;
  macroCaption?: string;
}) {
  const { primary, shade, light, lining, button, stitch } = colorway;
  const uid = silhouette + "-" + view;
  const weaveId = "maison-weave-" + uid;
  const clipId = "maison-clip-" + uid;

  if (view === "detail") {
    return (
      <svg viewBox="0 0 360 440" className={className} role="img" aria-label={label}>
        <defs>
          <pattern id={weaveId} width="16" height="16" patternUnits="userSpaceOnUse">
            <rect width="16" height="16" fill={primary} />
            <path d="M0 4 L16 4 M0 12 L16 12" stroke={shade} strokeWidth="1.5" opacity="0.45" />
            <path d="M4 0 L4 16 M12 0 L12 16" stroke={light} strokeWidth="1.5" opacity="0.35" />
            <path d="M0 0 L16 16 M16 0 L0 16" stroke={stitch} strokeWidth="0.6" opacity="0.2" />
          </pattern>
          <clipPath id={clipId}>
            <circle cx="180" cy="220" r="142" />
          </clipPath>
        </defs>
        <circle cx="180" cy="220" r="148" fill={MAISON_SVG_TOKENS.white} stroke={MAISON_SVG_TOKENS.border} strokeWidth="2" />
        <g clipPath={"url(#" + clipId + ")"}>
          <rect x="20" y="60" width="320" height="320" fill={"url(#" + weaveId + ")"} />
          <path d="M20,60 L215,60 L150,380 L20,380 Z" fill={shade} opacity="0.22" />
          <path d="M180,60 L128,380" fill="none" stroke={stitch} strokeWidth="2.2" strokeDasharray="5 5" opacity="0.7" />
          <path d="M208,60 L156,380" fill="none" stroke={light} strokeWidth="1.5" opacity="0.55" />
          {silhouette !== "turtleneck" && silhouette !== "dress" && (
            <g transform="translate(196, 218)">
              <circle r="34" fill={MAISON_SVG_TOKENS.black} opacity="0.16" cy="4" />
              <circle r="32" fill={button} stroke={stitch} strokeWidth="2" />
              <circle r="24" fill="none" stroke={light} strokeWidth="1" opacity="0.25" />
              <circle cx="-7" cy="-7" r="3" fill={primary} opacity="0.6" />
              <circle cx="7" cy="-7" r="3" fill={primary} opacity="0.6" />
              <circle cx="-7" cy="7" r="3" fill={primary} opacity="0.6" />
              <circle cx="7" cy="7" r="3" fill={primary} opacity="0.6" />
              <line x1="-7" y1="-7" x2="7" y2="7" stroke={stitch} strokeWidth="2" />
              <line x1="7" y1="-7" x2="-7" y2="7" stroke={stitch} strokeWidth="2" />
            </g>
          )}
          {silhouette === "turtleneck" && (
            <g opacity="0.4">
              {Array.from({ length: 14 }).map((_, i) => (
                <rect key={i} x={30 + i * 24} y="60" width="8" height="320" rx="4" fill={shade} />
              ))}
            </g>
          )}
          {silhouette === "dress" && (
            <path d="M60,80 Q160,180 110,360 L190,360 Q250,180 170,80 Z" fill={light} opacity="0.32" />
          )}
        </g>
        {macroCaption && (
          <text x="180" y="394" textAnchor="middle" fill={MAISON_SVG_TOKENS.muted} fontSize="10" letterSpacing="2">
            {macroCaption}
          </text>
        )}
      </svg>
    );
  }

  const studioShadow = <ellipse cx="180" cy="406" rx="92" ry="9" fill={MAISON_SVG_TOKENS.ink} opacity="0.06" />;

  const modelSilhouette = view === "on-model" && (
    <g opacity="0.16" fill={MAISON_SVG_TOKENS.ink}>
      <circle cx="180" cy="36" r="19" />
      <path d="M167,56 L193,56 L196,76 L164,76 Z" />
      <rect x="150" y="352" width="14" height="52" rx="7" />
      <rect x="196" y="352" width="14" height="52" rx="7" />
    </g>
  );

  if (view === "side") {
    const isBottom = silhouette === "trousers";
    const isLong = silhouette === "coat" || silhouette === "dress";
    return (
      <svg viewBox="0 0 360 440" className={className} role="img" aria-label={label}>
        {studioShadow}
        {modelSilhouette}
        {isBottom ? (
          <g>
            <path d="M150,74 L212,74 L224,386 L142,386 Z" fill={primary} stroke={shade} strokeWidth="1.4" />
            <rect x="150" y="74" width="62" height="22" fill={shade} opacity="0.6" />
            <path d="M180,96 L186,386" stroke={stitch} strokeWidth="1.4" opacity="0.55" />
          </g>
        ) : (
          <g>
            <ellipse cx="180" cy="76" rx="26" ry="9" fill={lining} />
            <path
              d={isLong ? MAISON_SVG_PATHS.sideLong : MAISON_SVG_PATHS.sideShort}
              fill={primary}
              stroke={shade}
              strokeWidth="1.4"
            />
            <path
              d="M168,108 C186,112 200,150 204,258 L174,258 C170,192 164,136 168,108 Z"
              fill={light}
              stroke={shade}
              strokeWidth="1.2"
              opacity="0.92"
            />
            {(silhouette === "coat" || silhouette === "trench") && (
              <rect x="138" y="196" width="84" height="12" rx="4" fill={shade} opacity="0.85" />
            )}
          </g>
        )}
      </svg>
    );
  }

  if (silhouette === "trousers") {
    return (
      <svg viewBox="0 0 360 440" className={className} role="img" aria-label={label}>
        {studioShadow}
        {modelSilhouette}
        <path d="M116,74 C116,64 244,64 244,74 L240,94 L120,94 Z" fill={lining} />
        <path d="M114,74 L246,74 L250,104 L110,104 Z" fill={shade} />
        {view !== "back" && <circle cx="180" cy="89" r="5" fill={button} />}
        <path d="M110,104 L180,104 L176,392 L92,392 Z" fill={primary} stroke={shade} strokeWidth="1.2" />
        <path d="M180,104 L250,104 L268,392 L184,392 Z" fill={primary} stroke={shade} strokeWidth="1.2" />
        <path d="M144,104 L134,392" stroke={light} strokeWidth="2.2" opacity="0.55" />
        <path d="M216,104 L226,392" stroke={light} strokeWidth="2.2" opacity="0.55" />
        {view === "back" ? (
          <g stroke={stitch} strokeWidth="2.2" fill="none">
            <line x1="126" y1="138" x2="162" y2="138" />
            <line x1="198" y1="138" x2="234" y2="138" />
            <line x1="180" y1="104" x2="180" y2="176" stroke={shade} strokeWidth="1.4" />
          </g>
        ) : (
          <g stroke={shade} strokeWidth="1.4" fill="none" opacity="0.65">
            <path d="M144,104 L140,152" />
            <path d="M216,104 L220,152" />
            <path d="M180,104 L180,168" />
          </g>
        )}
      </svg>
    );
  }

  if (silhouette === "dress") {
    return (
      <svg viewBox="0 0 360 440" className={className} role="img" aria-label={label}>
        {studioShadow}
        {modelSilhouette}
        <path d="M142,68 L138,128 M218,68 L222,128" stroke={shade} strokeWidth="3" strokeLinecap="round" />
        <path d="M138,128 Q180,108 222,128 L220,142 Q180,156 140,142 Z" fill={lining} />
        <path
          d={view === "back" ? MAISON_SVG_PATHS.dressBack : MAISON_SVG_PATHS.dressFront}
          fill={primary}
          stroke={shade}
          strokeWidth="1.2"
        />
        <path d="M148,154 Q138,260 124,382" stroke={light} strokeWidth="6" fill="none" opacity="0.4" strokeLinecap="round" />
        <path d="M196,176 Q208,278 218,384" stroke={shade} strokeWidth="5" fill="none" opacity="0.22" strokeLinecap="round" />
        <path d="M174,168 Q170,270 166,388" stroke={light} strokeWidth="4" fill="none" opacity="0.3" strokeLinecap="round" />
      </svg>
    );
  }

  if (silhouette === "turtleneck") {
    return (
      <svg viewBox="0 0 360 440" className={className} role="img" aria-label={label}>
        {studioShadow}
        {modelSilhouette}
        <ellipse cx="180" cy="64" rx="34" ry="8" fill={lining} />
        <path d="M146,64 L214,64 L220,108 L140,108 Z" fill={shade} />
        <path d="M142,84 L218,84" stroke={light} strokeWidth="1.4" opacity="0.4" />
        <path
          d="M140,108 L82,130 L52,292 L92,300 L114,178 L112,334 L248,334 L246,178 L268,300 L308,292 L278,130 L220,108 Z"
          fill={primary}
          stroke={shade}
          strokeWidth="1.2"
        />
        <g stroke={shade} strokeWidth="1.2" opacity="0.26">
          {[126, 140, 154, 168, 180, 192, 206, 220, 234].map((x) => (
            <line key={x} x1={x} y1="112" x2={x} y2="332" />
          ))}
        </g>
        <rect x="112" y="308" width="136" height="26" fill={shade} opacity="0.3" />
        <path d="M52,292 L92,300 L96,278 L56,270 Z" fill={shade} opacity="0.35" />
        <path d="M308,292 L268,300 L264,278 L304,270 Z" fill={shade} opacity="0.35" />
      </svg>
    );
  }

  const isCoat = silhouette === "coat";
  const isTrench = silhouette === "trench";
  const bottomY = isCoat ? 386 : isTrench ? 266 : 292;
  const garmentPath = buildMaisonGarmentPath(bottomY);
  const backVentPath = "M180," + (bottomY - 76) + " L180," + bottomY;

  return (
    <svg viewBox="0 0 360 440" className={className} role="img" aria-label={label}>
      {studioShadow}
      {modelSilhouette}
      <path d="M138,76 Q180,62 222,76 L210,126 L150,126 Z" fill={lining} />
      <path d={garmentPath} fill={primary} stroke={shade} strokeWidth="1.2" />

      {view === "back" ? (
        <g>
          {isTrench && (
            <path d="M98,104 L262,104 L244,174 Q180,188 116,174 Z" fill={light} stroke={shade} strokeWidth="1" opacity="0.9" />
          )}
          <line x1="180" y1="88" x2="180" y2={bottomY - 60} stroke={stitch} strokeWidth="1.4" opacity="0.65" />
          <path d={backVentPath} stroke={shade} strokeWidth="2.4" />
          {isCoat && <rect x="108" y="198" width="144" height="15" rx="3" fill={shade} opacity="0.85" />}
        </g>
      ) : (
        <g>
          <path d="M140,78 L118,128 L148,144 L178,196 L156,112 Z" fill={light} stroke={shade} strokeWidth="1" />
          <path d="M220,78 L242,128 L212,144 L182,196 L204,112 Z" fill={light} stroke={shade} strokeWidth="1" />
          <line x1="180" y1="196" x2="180" y2={bottomY} stroke={shade} strokeWidth="1.6" />
          {silhouette === "blazer" && (
            <>
              <circle cx="172" cy="216" r="5" fill={button} />
              <circle cx="172" cy="242" r="5" fill={button} />
            </>
          )}
          {isTrench && (
            <>
              <circle cx="164" cy="186" r="4.5" fill={button} />
              <circle cx="196" cy="186" r="4.5" fill={button} />
              <circle cx="164" cy="222" r="4.5" fill={button} />
              <circle cx="196" cy="222" r="4.5" fill={button} />
            </>
          )}
          {isCoat && (
            <g>
              <rect x="104" y="202" width="152" height="14" rx="3" fill={shade} />
              <path d="M168,216 L158,284 L172,282 L180,216 Z" fill={primary} stroke={shade} strokeWidth="1" />
              <path d="M192,216 L202,272 L188,270 L180,216 Z" fill={shade} />
            </g>
          )}
          <line x1="126" y1={isCoat ? 256 : 236} x2="156" y2={isCoat ? 256 : 236} stroke={shade} strokeWidth="2" strokeLinecap="round" />
          <line x1="204" y1={isCoat ? 256 : 236} x2="234" y2={isCoat ? 256 : 236} stroke={shade} strokeWidth="2" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
}

export interface MaisonBentoStudioProps {
  isRTL: boolean;
  dzdSymbol: string;
  labels: MaisonStudioLabels;
}

export default function MaisonBentoStudio({ isRTL, dzdSymbol, labels }: MaisonBentoStudioProps) {
  const [catalog, setCatalog] = useState<MaisonProductSpec[]>(() => cloneMaisonCatalog());
  const [selectedId, setSelectedId] = useState<MaisonProductId>(catalog[0].id);
  const [colorwayIdx, setColorwayIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState<MaisonSizeId>("S");
  const [viewMode, setViewMode] = useState<MaisonViewModeId>("front");
  const [currency, setCurrency] = useState<"USD" | "DZD">("USD");

  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<MaisonCategoryId>("All");
  const [onlyNew, setOnlyNew] = useState(false);
  const [onlyInStock, setOnlyInStock] = useState(true);
  const [sortBy, setSortBy] = useState<"featured" | "price-asc" | "price-desc" | "rating">("featured");

  const [favorites, setFavorites] = useState<MaisonProductId[]>(() =>
    loadMaisonStorage<MaisonProductId[]>("maison_favorites", ["wool-coat"]),
  );
  const [cart, setCart] = useState<MaisonCartItem[]>(() =>
    loadMaisonStorage<MaisonCartItem[]>("maison_cart", []),
  );

  const [cartOpen, setCartOpen] = useState(false);
  const [favOpen, setFavOpen] = useState(false);
  const [fullscreenOpen, setFullscreenOpen] = useState(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [orderComplete, setOrderComplete] = useState(false);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const [reviewAuthor, setReviewAuthor] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewFit, setReviewFit] = useState<MaisonFitId>("True to Size");
  const [reviewComment, setReviewComment] = useState("");

  useEffect(() => {
    saveMaisonStorage("maison_favorites", favorites);
  }, [favorites]);

  useEffect(() => {
    saveMaisonStorage("maison_cart", cart);
  }, [cart]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setFullscreenOpen(false);
        setCartOpen(false);
        setFavOpen(false);
        setSizeGuideOpen(false);
        setCheckoutOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const activeProduct = useMemo(
    () => catalog.find((p) => p.id === selectedId) || catalog[0],
    [catalog, selectedId],
  );
  const activeCopy = labels.products[activeProduct.id];
  const activeColorway = activeProduct.colorways[colorwayIdx] || activeProduct.colorways[0];
  const activeColorName = MAISON_COLORWAY_NAMES[activeColorway.id] ?? activeColorway.id;
  const isFavorited = favorites.includes(activeProduct.id);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return catalog
      .filter((item) => {
        if (activeCategory !== "All" && item.category !== activeCategory) return false;
        if (onlyNew && !item.isNew) return false;
        if (onlyInStock && !item.inStock) return false;
        if (q) {
          const copy = labels.products[item.id];
          const inName = copy.name.toLowerCase().includes(q);
          const inFabric = copy.fabric.toLowerCase().includes(q);
          const inCat = labels.categories[item.category].toLowerCase().includes(q);
          const inColor = item.colorways.some((c) =>
            (MAISON_COLORWAY_NAMES[c.id] ?? c.id).toLowerCase().includes(q),
          );
          return inName || inFabric || inCat || inColor;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === "price-asc") return a.priceUSD - b.priceUSD;
        if (sortBy === "price-desc") return b.priceUSD - a.priceUSD;
        if (sortBy === "rating") return b.rating - a.rating;
        return 0;
      });
  }, [catalog, activeCategory, onlyNew, onlyInStock, searchQuery, sortBy, labels.products, labels.categories]);

  const handleSelectProduct = (item: MaisonProductSpec) => {
    setSelectedId(item.id);
    setColorwayIdx(0);
    setViewMode("front");
    if (item.outOfStockSizes.includes(selectedSize)) {
      const available = MAISON_SIZES.find((s) => !item.outOfStockSizes.includes(s)) || "S";
      setSelectedSize(available);
    }
  };

  const toggleFavorite = (id: MaisonProductId) => {
    setFavorites((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleAddToCart = (
    product: MaisonProductSpec = activeProduct,
    colorway: MaisonColorwaySpec = activeColorway,
    size: MaisonSizeId = selectedSize,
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
          silhouette: product.silhouette,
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

  const fitLabel = (fit: MaisonFitId) => {
    if (fit === "Runs Small") return labels.runsSmall;
    if (fit === "Runs Large") return labels.runsLarge;
    return labels.trueToSize;
  };

  const cartCount = cart.reduce((sum, i) => sum + i.qty, 0);
  const subtotalUSD = cart.reduce((sum, i) => sum + i.priceUSD * i.qty, 0);
  const subtotalDZD = cart.reduce((sum, i) => sum + i.priceDZD * i.qty, 0);
  const freeShippingProgress = Math.min(100, Math.round((subtotalUSD / MAISON_FREE_SHIPPING_USD) * 100));

  const handleSubmitReview = (e: React.SyntheticEvent) => {
    e.preventDefault();
    if (!reviewAuthor.trim() || !reviewComment.trim()) return;
    const newRev = {
      id: "rev-" + Date.now(),
      author: reviewAuthor.trim(),
      rating: reviewRating,
      fit: reviewFit,
      date: labels.justNow,
      comment: reviewComment.trim(),
    };
    setCatalog((prev) =>
      prev.map((p) => {
        if (p.id !== activeProduct.id) return p;
        const nextRevs = [newRev, ...p.reviews];
        const avg = nextRevs.reduce((s, r) => s + r.rating, 0) / nextRevs.length;
        return {
          ...p,
          reviews: nextRevs,
          reviewCount: p.reviewCount + 1,
          rating: Number(avg.toFixed(1)),
        };
      }),
    );
    setReviewAuthor("");
    setReviewComment("");
    setReviewRating(5);
    setReviewFit("True to Size");
  };

  const fitMarkerStyle = { insetInlineStart: "calc(" + activeProduct.fitScore + "% - 7px)" };

  return (
    <section
      dir={isRTL ? "rtl" : "ltr"}
      className="min-h-[100svh] w-full bg-[var(--theme-stage-bg)] text-[var(--theme-stage-ink)] p-3 sm:p-4 lg:p-5 flex flex-col gap-3.5 overflow-x-clip"
    >
      <header className="bg-white border border-[var(--theme-stage-border)] rounded-2xl px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        <div className="flex items-center gap-6 shrink-0">
          <button
            type="button"
            onClick={() => {
              setActiveCategory("All");
              setSearchQuery("");
              setOnlyNew(false);
            }}
            className="text-base sm:text-lg font-medium tracking-[0.26em] min-h-[44px] inline-flex items-center"
          >
            {labels.brand}
          </button>

          <nav className="hidden lg:flex items-center gap-1">
            {MAISON_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={
                  "min-h-[36px] px-3 rounded-full text-xs font-medium transition-colors " +
                  (activeCategory === cat ? CAT_ACTIVE : CAT_IDLE)
                }
              >
                {labels.categories[cat]}
              </button>
            ))}
          </nav>
        </div>

        <div className="flex-1 max-w-sm relative hidden sm:block">
          <Search className="w-3.5 h-3.5 text-neutral-500 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={labels.searchPlaceholder}
            className="w-full h-10 ps-9 pe-8 rounded-full bg-[var(--theme-stage-bg)] border border-[var(--theme-stage-border)] focus:border-[var(--theme-stage-ink)] outline-none text-xs transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label={labels.clearSearchAria}
              className="absolute end-1 top-1/2 -translate-y-1/2 w-8 h-8 inline-flex items-center justify-center text-neutral-500 hover:text-[var(--theme-stage-ink)]"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setCurrency((c) => (c === "USD" ? "DZD" : "USD"))}
            className="min-h-[40px] px-3 rounded-full border border-[var(--theme-stage-border)] hover:border-[var(--theme-stage-ink)] text-[11px] font-medium text-neutral-600 transition-colors"
          >
            {currency}
          </button>

          <button
            type="button"
            onClick={() => setFavOpen(true)}
            aria-label={labels.openFavAria}
            className="min-h-[40px] px-3 rounded-full border border-[var(--theme-stage-border)] hover:border-[var(--theme-stage-ink)] inline-flex items-center gap-1.5 text-xs font-medium transition-colors"
          >
            <Heart className={favorites.length > 0 ? HEART_FILLED : HEART_OUTLINE} />
            <span className="tabular-nums">{favorites.length}</span>
          </button>

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            aria-label={labels.openBagAria}
            className="min-h-[40px] px-3.5 rounded-full bg-[var(--theme-stage-ink)] hover:opacity-90 text-white inline-flex items-center gap-2 text-xs font-medium transition-opacity"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span className="tabular-nums">{cartCount}</span>
          </button>
        </div>
      </header>

      <div className="flex flex-col gap-2 lg:hidden">
        <div className="relative sm:hidden">
          <Search className="w-3.5 h-3.5 text-neutral-500 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={labels.searchPlaceholder}
            className="w-full h-10 ps-9 pe-8 rounded-full bg-white border border-[var(--theme-stage-border)] text-xs outline-none"
          />
        </div>
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
          {MAISON_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={
                "min-h-[40px] px-3.5 rounded-full text-xs font-medium whitespace-nowrap border transition-colors " +
                (activeCategory === cat ? CAT_MOBILE_ACTIVE : CAT_MOBILE_IDLE)
              }
            >
              {labels.categories[cat]}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch">
        <aside className="lg:col-span-3 bg-white border border-[var(--theme-stage-border)] rounded-3xl p-4 sm:p-5 flex flex-col gap-3.5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xs font-medium uppercase tracking-[0.16em] text-neutral-500">
              {labels.collectionLabel} ({filteredProducts.length})
            </h2>
            <div className="flex items-center gap-1 bg-[var(--theme-stage-bg)] border border-[var(--theme-stage-border)] rounded-full px-2.5 h-8">
              <SlidersHorizontal className="w-3 h-3 text-neutral-500" />
              <select
                value={sortBy}
                onChange={(e) =>
                  setSortBy(e.target.value as "featured" | "price-asc" | "price-desc" | "rating")
                }
                aria-label={labels.sortAria}
                className="bg-transparent text-[11px] font-medium outline-none cursor-pointer"
              >
                <option value="featured">{labels.sortFeatured}</option>
                <option value="price-asc">{labels.sortPriceAsc}</option>
                <option value="price-desc">{labels.sortPriceDesc}</option>
                <option value="rating">{labels.sortRating}</option>
              </select>
            </div>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              type="button"
              onClick={() => setOnlyInStock((v) => !v)}
              className={
                "min-h-[36px] px-3 rounded-full text-[11px] font-medium border transition-colors " +
                (onlyInStock ? STOCK_ACTIVE : STOCK_IDLE)
              }
            >
              {labels.inStock}
            </button>
            <button
              type="button"
              onClick={() => setOnlyNew((v) => !v)}
              className={
                "min-h-[36px] px-3 rounded-full text-[11px] font-medium border inline-flex items-center gap-1 transition-colors " +
                (onlyNew ? NEW_ACTIVE : STOCK_IDLE)
              }
            >
              <Sparkles className="w-3 h-3" />
              <span>{labels.newArrival}</span>
            </button>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-1 gap-2 overflow-y-auto lg:max-h-[460px] pe-0.5">
            {filteredProducts.length === 0 ? (
              <p className="col-span-2 text-xs text-neutral-500 py-6 text-center">
                {labels.emptyFilter}
              </p>
            ) : (
              filteredProducts.map((item) => {
                const active = item.id === activeProduct.id;
                const copy = labels.products[item.id];
                const displayColor = active ? activeColorway : item.colorways[0];
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectProduct(item)}
                    className={
                      "group p-2.5 rounded-2xl border transition-all flex items-center gap-3 text-start " +
                      (active ? TILE_ACTIVE : TILE_IDLE)
                    }
                  >
                    <div className="w-12 h-14 shrink-0 rounded-xl bg-[var(--theme-stage-bg)] p-1 flex items-center justify-center">
                      <GhostMannequinSVG
                        silhouette={item.silhouette}
                        colorway={displayColor}
                        view="front"
                        label={copy.name}
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <p className="text-xs font-medium truncate">{copy.name}</p>
                        {item.isNew && (
                          <span className="w-1.5 h-1.5 rounded-full bg-[var(--theme-stage-accent)] shrink-0" />
                        )}
                      </div>
                      <p className="text-[11px] text-neutral-500 truncate mt-0.5">
                        {labels.categories[item.category]}
                      </p>
                      <p className="text-xs font-medium tabular-nums mt-1" dir="ltr">
                        {formatMaisonPrice(item.priceUSD, item.priceDZD, currency, dzdSymbol)}
                      </p>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        <div className="lg:col-span-5 bg-stone-50 border border-[var(--theme-stage-border)] rounded-3xl relative min-h-[420px] lg:min-h-[540px] flex flex-col items-center justify-between p-4 sm:p-5 overflow-hidden">
          <div className="w-full flex items-center justify-between z-10">
            <div className="flex items-center gap-2">
              <span
                className="w-2.5 h-2.5 rounded-full border border-black/20"
                style={{ backgroundColor: activeColorway.primary }}
              />
              <span className="text-xs text-neutral-500 font-medium">
                {activeColorName} · {labels.views[viewMode]}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => toggleFavorite(activeProduct.id)}
                aria-label={labels.openFavAria}
                className="w-10 h-10 rounded-full bg-white border border-[var(--theme-stage-border)] hover:border-[var(--theme-stage-ink)] inline-flex items-center justify-center transition-colors"
              >
                <Heart className={isFavorited ? HEART_LG_FILLED : HEART_LG_OUTLINE} />
              </button>
              <button
                type="button"
                onClick={() => setFullscreenOpen(true)}
                aria-label={labels.fullscreenAria}
                className="w-10 h-10 rounded-full bg-white border border-[var(--theme-stage-border)] hover:border-[var(--theme-stage-ink)] inline-flex items-center justify-center transition-colors"
              >
                <Maximize2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="flex-1 w-full flex flex-col items-center justify-center py-2">
            <GhostMannequinSVG
              silhouette={activeProduct.silhouette}
              colorway={activeColorway}
              view={viewMode}
              label={activeCopy.name}
              macroCaption={labels.macroCaption}
              className="w-full max-w-[340px] h-[340px] sm:h-[400px] object-contain transition-all duration-300"
            />
            {viewMode === "on-model" && (
              <p className="text-[11px] text-neutral-500 mt-1 text-center">{activeCopy.modelNote}</p>
            )}
          </div>

          <div className="flex items-center gap-1 p-1 rounded-full bg-white border border-[var(--theme-stage-border)] max-w-full overflow-x-auto z-10">
            {MAISON_VIEW_MODES.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setViewMode(m)}
                className={
                  "min-h-[36px] px-3 rounded-full text-[11px] font-medium whitespace-nowrap transition-colors " +
                  (viewMode === m ? CAT_ACTIVE : CAT_IDLE)
                }
              >
                {labels.views[m]}
              </button>
            ))}
          </div>
        </div>

        <aside className="lg:col-span-4 bg-white border border-[var(--theme-stage-border)] rounded-3xl p-5 sm:p-6 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="uppercase tracking-[0.16em] text-neutral-500">
                  {labels.categories[activeProduct.category]}
                </span>
                <span className="inline-flex items-center gap-1 font-medium">
                  <Star className={STAR_FILLED} />
                  {activeProduct.rating}
                  <span className="text-neutral-500 font-normal">({activeProduct.reviewCount})</span>
                </span>
              </div>

              <div className="flex items-baseline justify-between gap-3">
                <h1 className="text-xl sm:text-2xl font-medium tracking-tight">{activeCopy.name}</h1>
                <span className="text-lg font-medium tabular-nums shrink-0" dir="ltr">
                  {formatMaisonPrice(activeProduct.priceUSD, activeProduct.priceDZD, currency, dzdSymbol)}
                </span>
              </div>

              <p className="text-xs text-[var(--theme-stage-accent)] font-medium">{activeCopy.fabric}</p>
              <p className="text-xs text-neutral-500 leading-relaxed pt-1">{activeCopy.description}</p>
            </div>

            <div className="space-y-2 pt-3 border-t border-[var(--theme-stage-border)]">
              <div className="flex items-center justify-between text-[11px]">
                <span className="uppercase tracking-[0.14em] text-neutral-500">{labels.colorLabel}</span>
                <span className="font-medium">{activeColorName}</span>
              </div>
              <div className="flex items-center gap-2">
                {activeProduct.colorways.map((cw, idx) => (
                  <button
                    key={cw.id}
                    type="button"
                    onClick={() => setColorwayIdx(idx)}
                    title={MAISON_COLORWAY_NAMES[cw.id] ?? cw.id}
                    aria-label={MAISON_COLORWAY_NAMES[cw.id] ?? cw.id}
                    className="w-11 h-11 inline-flex items-center justify-center rounded-full"
                  >
                    <span
                      className={
                        "w-8 h-8 rounded-full p-0.5 border transition-all block " +
                        (idx === colorwayIdx ? SWATCH_ACTIVE : SWATCH_IDLE)
                      }
                    >
                      <span className="block w-full h-full rounded-full" style={{ backgroundColor: cw.primary }} />
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-[11px]">
                <span className="uppercase tracking-[0.14em] text-neutral-500">{labels.sizeLabel}</span>
                <button
                  type="button"
                  onClick={() => setSizeGuideOpen(true)}
                  className="inline-flex items-center gap-1 hover:underline font-medium min-h-[32px]"
                >
                  <Ruler className="w-3 h-3" />
                  <span>{labels.sizeGuide}</span>
                </button>
              </div>
              <div className="grid grid-cols-5 gap-1.5">
                {MAISON_SIZES.map((sz) => {
                  const oos = activeProduct.outOfStockSizes.includes(sz);
                  const active = selectedSize === sz && !oos;
                  return (
                    <button
                      key={sz}
                      type="button"
                      disabled={oos}
                      onClick={() => setSelectedSize(sz)}
                      className={
                        "min-h-[44px] rounded-xl text-xs font-medium border transition-colors " +
                        (oos ? SIZE_OOS : active ? SIZE_ACTIVE : SIZE_IDLE)
                      }
                    >
                      {sz}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-2">
              <button
                type="button"
                onClick={() => handleAddToCart()}
                className="flex-1 min-h-[48px] rounded-xl bg-[var(--theme-stage-ink)] hover:opacity-90 text-white text-xs font-medium tracking-wide inline-flex items-center justify-center gap-2 transition-opacity"
              >
                {addedFeedback ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>{labels.addedToBag}</span>
                  </>
                ) : (
                  <span>{labels.addToBag}</span>
                )}
              </button>
              <button
                type="button"
                onClick={() => toggleFavorite(activeProduct.id)}
                className="min-h-[48px] px-4 rounded-xl border border-[var(--theme-stage-border)] hover:border-[var(--theme-stage-ink)] text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors"
              >
                <Heart className={isFavorited ? HEART_FILLED : HEART_OUTLINE} />
                <span>{isFavorited ? labels.saved : labels.save}</span>
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-3 border-t border-[var(--theme-stage-border)] text-[10px] text-neutral-500">
              <div className="flex items-start gap-1.5">
                <Layers className="w-3.5 h-3.5 shrink-0 text-[var(--theme-stage-accent)] mt-0.5" />
                <span>{activeCopy.origin}</span>
              </div>
              <div className="flex items-start gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 shrink-0 text-[var(--theme-stage-accent)] mt-0.5" />
                <span>{activeCopy.care}</span>
              </div>
              <div className="flex items-start gap-1.5">
                <Truck className="w-3.5 h-3.5 shrink-0 text-[var(--theme-stage-accent)] mt-0.5" />
                <span>{labels.freeOver}</span>
              </div>
            </div>
          </div>
        </aside>

        <div className="lg:col-span-12 grid grid-cols-1 lg:grid-cols-12 gap-3.5">
          <div className="lg:col-span-4 bg-white border border-[var(--theme-stage-border)] rounded-3xl p-5 flex flex-col justify-between gap-4">
            <div>
              <h2 className="text-xs font-medium uppercase tracking-[0.16em] text-neutral-500">
                {labels.fitFeedback}
              </h2>
              <p className="text-sm font-medium mt-1">{activeCopy.fitNote}</p>
            </div>

            <div className="space-y-2">
              <div className="relative h-2 rounded-full bg-[var(--theme-stage-bg)] border border-[var(--theme-stage-border)]">
                <div
                  className="absolute top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-[var(--theme-stage-ink)] border-2 border-white transition-all duration-300"
                  style={fitMarkerStyle}
                />
              </div>
              <div className="flex items-center justify-between text-[11px] text-neutral-500">
                <span>{labels.runsSmall}</span>
                <span className="font-medium text-[var(--theme-stage-ink)]">{labels.trueToSize}</span>
                <span>{labels.runsLarge}</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-8 bg-white border border-[var(--theme-stage-border)] rounded-3xl p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-[var(--theme-stage-border)] pb-3">
              <h2 className="text-xs font-medium uppercase tracking-[0.16em] text-neutral-500">
                {labels.reviewsTitle} ({activeProduct.reviewCount})
              </h2>
              <span className="inline-flex items-center gap-1 text-xs font-medium" dir="ltr">
                <Star className={STAR_FILLED} /> {activeProduct.rating} / 5.0
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-3 max-h-48 overflow-y-auto pe-1">
                {activeProduct.reviews.map((rev) => (
                  <div key={rev.id} className="p-3 rounded-2xl bg-[var(--theme-stage-bg)] space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium">{rev.author}</span>
                      <span className="text-[10px] text-neutral-500">
                        {fitLabel(rev.fit)} · {rev.date}
                      </span>
                    </div>
                    <div className="flex items-center gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className={i < rev.rating ? STAR_FILLED : STAR_EMPTY} />
                      ))}
                    </div>
                    <p className="text-xs text-neutral-600 leading-relaxed">{rev.comment}</p>
                  </div>
                ))}
              </div>

              <form onSubmit={handleSubmitReview} className="space-y-2.5">
                <div className="flex items-center gap-2">
                  <input
                    required
                    value={reviewAuthor}
                    onChange={(e) => setReviewAuthor(e.target.value)}
                    placeholder={labels.yourName}
                    className="flex-1 h-10 px-3 rounded-xl bg-[var(--theme-stage-bg)] border border-[var(--theme-stage-border)] text-xs outline-none focus:border-[var(--theme-stage-ink)]"
                  />
                  <select
                    value={reviewFit}
                    onChange={(e) => setReviewFit(e.target.value as MaisonFitId)}
                    className="h-10 px-2.5 rounded-xl bg-[var(--theme-stage-bg)] border border-[var(--theme-stage-border)] text-[11px] outline-none"
                  >
                    <option value="Runs Small">{labels.runsSmall}</option>
                    <option value="True to Size">{labels.trueToSize}</option>
                    <option value="Runs Large">{labels.runsLarge}</option>
                  </select>
                </div>

                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      type="button"
                      key={n}
                      onClick={() => setReviewRating(n)}
                      aria-label={String(n)}
                      className="w-9 h-9 inline-flex items-center justify-center"
                    >
                      <Star className={n <= reviewRating ? STAR_LG_FILLED : STAR_LG_EMPTY} />
                    </button>
                  ))}
                </div>

                <textarea
                  required
                  rows={2}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder={labels.reviewPlaceholder}
                  className="w-full p-2.5 rounded-xl bg-[var(--theme-stage-bg)] border border-[var(--theme-stage-border)] text-xs outline-none focus:border-[var(--theme-stage-ink)] resize-none"
                />
                <button
                  type="submit"
                  className="w-full min-h-[44px] rounded-xl bg-[var(--theme-stage-ink)] hover:opacity-90 text-white text-xs font-medium transition-opacity"
                >
                  {labels.writeReview}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>

      {fullscreenOpen && (
        <div className="fixed inset-0 z-50 bg-[var(--theme-stage-bg)] flex flex-col p-6">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-medium">{activeCopy.name}</h2>
              <p className="text-xs text-neutral-500">
                {activeColorName} · {labels.views[viewMode]}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setFullscreenOpen(false)}
              className="min-h-[44px] px-4 rounded-full bg-[var(--theme-stage-ink)] text-white text-xs font-medium inline-flex items-center gap-2"
            >
              <X className="w-4 h-4" />
              <span>{labels.closeEsc}</span>
            </button>
          </div>
          <div className="flex-1 flex items-center justify-center p-4">
            <GhostMannequinSVG
              silhouette={activeProduct.silhouette}
              colorway={activeColorway}
              view={viewMode}
              label={activeCopy.name}
              macroCaption={labels.macroCaption}
              className="w-full max-w-md max-h-[75vh] object-contain"
            />
          </div>
          <div className="flex justify-center">
            <div className="flex items-center gap-1 p-1 rounded-full bg-white border border-[var(--theme-stage-border)]">
              {MAISON_VIEW_MODES.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setViewMode(m)}
                  className={
                    "min-h-[36px] px-3.5 rounded-full text-xs font-medium " +
                    (viewMode === m ? CAT_ACTIVE : CAT_IDLE)
                  }
                >
                  {labels.views[m]}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {sizeGuideOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div onClick={() => setSizeGuideOpen(false)} className="absolute inset-0 bg-black/25 backdrop-blur-sm" />
          <div className="relative w-full max-w-md bg-white rounded-3xl p-6 border border-[var(--theme-stage-border)] space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-medium">{labels.sizeGuideTitle}</h3>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(false)}
                aria-label={labels.closeAria}
                className="w-10 h-10 rounded-full hover:bg-[var(--theme-stage-bg)] inline-flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <table className="w-full text-xs text-start border-collapse">
              <thead>
                <tr className="border-b border-[var(--theme-stage-border)] text-neutral-500">
                  <th className="py-2 font-medium">{labels.sizeLabel}</th>
                  <th className="py-2 font-medium">{labels.bustLabel}</th>
                  <th className="py-2 font-medium">{labels.waistLabel}</th>
                  <th className="py-2 font-medium">{labels.hipLabel}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--theme-stage-border)] tabular-nums" dir="ltr">
                {MAISON_SIZE_GUIDE_ROWS.map(([s, b, w, h]) => (
                  <tr key={s}>
                    <td className="py-2.5 font-medium">{s}</td>
                    <td className="py-2.5 text-neutral-500">{b}</td>
                    <td className="py-2.5 text-neutral-500">{w}</td>
                    <td className="py-2.5 text-neutral-500">{h}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {favOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div onClick={() => setFavOpen(false)} className="absolute inset-0 bg-black/20 backdrop-blur-sm" />
          <div className="relative w-full max-w-sm bg-white h-full p-6 flex flex-col border-s border-[var(--theme-stage-border)]">
            <div className="flex items-center justify-between border-b border-[var(--theme-stage-border)] pb-4">
              <h2 className="text-base font-medium">
                {labels.favTitle} ({favorites.length})
              </h2>
              <button
                type="button"
                onClick={() => setFavOpen(false)}
                aria-label={labels.closeAria}
                className="w-10 h-10 rounded-full hover:bg-[var(--theme-stage-bg)] inline-flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto py-4 space-y-4">
              {favorites.length === 0 ? (
                <p className="text-xs text-neutral-500">{labels.favEmpty}</p>
              ) : (
                favorites.map((id) => {
                  const p = catalog.find((x) => x.id === id);
                  if (!p) return null;
                  const copy = labels.products[p.id];
                  return (
                    <div key={id} className="flex items-center justify-between gap-3 border-b border-[var(--theme-stage-border)] pb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-14 rounded-xl bg-[var(--theme-stage-bg)] p-1 flex items-center justify-center shrink-0">
                          <GhostMannequinSVG silhouette={p.silhouette} colorway={p.colorways[0]} label={copy.name} className="w-full h-full object-contain" />
                        </div>
                        <div>
                          <p className="text-xs font-medium">{copy.name}</p>
                          <p className="text-[11px] text-neutral-500 tabular-nums" dir="ltr">
                            {formatMaisonPrice(p.priceUSD, p.priceDZD, currency, dzdSymbol)}
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              handleAddToCart(p, p.colorways[0], "S");
                              setFavOpen(false);
                            }}
                            className="text-[11px] font-medium underline mt-1"
                          >
                            {labels.moveToBag}
                          </button>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleFavorite(id)}
                        aria-label={labels.removeAria}
                        className="w-10 h-10 inline-flex items-center justify-center text-neutral-500 hover:text-[var(--theme-stage-ink)]"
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
        <div className="fixed inset-0 z-50 flex justify-end">
          <div onClick={() => setCartOpen(false)} className="absolute inset-0 bg-black/20 backdrop-blur-sm" />
          <div className="relative w-full max-w-md bg-white h-full p-6 flex flex-col border-s border-[var(--theme-stage-border)]">
            <div className="flex items-center justify-between border-b border-[var(--theme-stage-border)] pb-4">
              <h2 className="text-base font-medium">
                {labels.bagTitle} ({cartCount})
              </h2>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                aria-label={labels.closeAria}
                className="w-10 h-10 rounded-full hover:bg-[var(--theme-stage-bg)] inline-flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="py-3 border-b border-[var(--theme-stage-border)] space-y-1.5">
              <p className="text-[11px] text-neutral-500">
                {subtotalUSD >= MAISON_FREE_SHIPPING_USD
                  ? labels.freeShipUnlocked
                  : labels.freeShipPrefix + " $" + (MAISON_FREE_SHIPPING_USD - subtotalUSD) + " " + labels.freeShipSuffix}
              </p>
              <div className="h-1.5 rounded-full bg-[var(--theme-stage-bg)] overflow-hidden">
                <div
                  className="h-full bg-[var(--theme-stage-accent)] transition-all duration-300"
                  style={{ width: freeShippingProgress + "%" }}
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto py-4 space-y-4">
              {cart.length === 0 ? (
                <p className="text-xs text-neutral-500">{labels.bagEmpty}</p>
              ) : (
                cart.map((item) => {
                  const copy = labels.products[item.productId];
                  const cwName = MAISON_COLORWAY_NAMES[item.colorway.id] ?? item.colorway.id;
                  return (
                    <div key={item.key} className="flex items-start justify-between gap-3 border-b border-[var(--theme-stage-border)] pb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-14 rounded-xl bg-[var(--theme-stage-bg)] p-1 shrink-0">
                          <GhostMannequinSVG silhouette={item.silhouette} colorway={item.colorway} label={copy.name} className="w-full h-full object-contain" />
                        </div>
                        <div className="space-y-0.5">
                          <p className="text-xs font-medium">{copy.name}</p>
                          <p className="text-[11px] text-neutral-500">
                            {cwName} · {item.size}
                          </p>
                          <div className="flex items-center gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() => updateCartQty(item.key, -1)}
                              aria-label="-"
                              className="w-8 h-8 rounded-lg border border-[var(--theme-stage-border)] inline-flex items-center justify-center hover:border-[var(--theme-stage-ink)]"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="text-xs tabular-nums w-4 text-center">{item.qty}</span>
                            <button
                              type="button"
                              onClick={() => updateCartQty(item.key, 1)}
                              aria-label="+"
                              className="w-8 h-8 rounded-lg border border-[var(--theme-stage-border)] inline-flex items-center justify-center hover:border-[var(--theme-stage-ink)]"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      </div>
                      <div className="text-end space-y-2">
                        <p className="text-xs font-medium tabular-nums" dir="ltr">
                          {formatMaisonPrice(item.priceUSD * item.qty, item.priceDZD * item.qty, currency, dzdSymbol)}
                        </p>
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.key, -item.qty)}
                          aria-label={labels.removeAria}
                          className="w-8 h-8 inline-flex items-center justify-center text-neutral-500 hover:text-[var(--theme-stage-ink)]"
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
              <div className="border-t border-[var(--theme-stage-border)] pt-4 space-y-3">
                <div className="flex justify-between text-sm font-medium">
                  <span>{labels.subtotal}</span>
                  <span className="tabular-nums" dir="ltr">
                    {formatMaisonPrice(subtotalUSD, subtotalDZD, currency, dzdSymbol)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setCartOpen(false);
                    setOrderComplete(false);
                    setCheckoutOpen(true);
                  }}
                  className="w-full min-h-[48px] rounded-xl bg-[var(--theme-stage-ink)] hover:opacity-90 text-white text-xs font-medium inline-flex items-center justify-center gap-2 transition-opacity"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div onClick={() => setCheckoutOpen(false)} className="absolute inset-0 bg-black/25 backdrop-blur-sm" />
          <div className="relative w-full max-w-md bg-white rounded-3xl p-7 border border-[var(--theme-stage-border)]">
            <button
              type="button"
              onClick={() => setCheckoutOpen(false)}
              aria-label={labels.closeAria}
              className="absolute top-4 end-4 w-10 h-10 rounded-full hover:bg-[var(--theme-stage-bg)] inline-flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
            {orderComplete ? (
              <div className="py-6 text-center space-y-4">
                <div className="w-11 h-11 rounded-full bg-[var(--theme-stage-ink)] text-white mx-auto flex items-center justify-center">
                  <Check className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-medium">{labels.orderConfirmed}</h3>
                <p className="text-xs text-neutral-500 max-w-xs mx-auto leading-relaxed">
                  {labels.orderConfirmedBody}
                </p>
                <button
                  type="button"
                  onClick={() => setCheckoutOpen(false)}
                  className="px-6 min-h-[44px] rounded-xl bg-[var(--theme-stage-ink)] text-white text-xs font-medium"
                >
                  {labels.continueBrowsing}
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
                  <h3 className="text-lg font-medium">{labels.checkout}</h3>
                  <p className="text-[11px] text-neutral-500 flex items-center gap-1 mt-0.5">
                    <Lock className="w-3 h-3" />
                    <span>{labels.checkoutSub}</span>
                  </p>
                </div>
                <input
                  required
                  placeholder={labels.fullName}
                  className="w-full h-11 px-3 rounded-xl bg-[var(--theme-stage-bg)] border border-[var(--theme-stage-border)] text-xs outline-none focus:border-[var(--theme-stage-ink)]"
                />
                <input
                  required
                  type="email"
                  placeholder={labels.email}
                  className="w-full h-11 px-3 rounded-xl bg-[var(--theme-stage-bg)] border border-[var(--theme-stage-border)] text-xs outline-none focus:border-[var(--theme-stage-ink)]"
                />
                <input
                  required
                  placeholder={labels.address}
                  className="w-full h-11 px-3 rounded-xl bg-[var(--theme-stage-bg)] border border-[var(--theme-stage-border)] text-xs outline-none focus:border-[var(--theme-stage-ink)]"
                />
                <div className="flex justify-between pt-2 text-sm font-medium">
                  <span className="text-neutral-500">{labels.total}</span>
                  <span className="tabular-nums" dir="ltr">
                    {formatMaisonPrice(subtotalUSD, subtotalDZD, currency, dzdSymbol)}
                  </span>
                </div>
                <button
                  type="submit"
                  className="w-full min-h-[48px] rounded-xl bg-[var(--theme-stage-ink)] hover:opacity-90 text-white text-xs font-medium"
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
