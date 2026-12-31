import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  Check,
  ChevronRight,
  FileText,
  Heart,
  Lock,
  Maximize2,
  MessageSquare,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  Star,
  Trash2,
  X,
  ZoomIn,
} from "lucide-react";
import {
  cloneSoleCatalog,
  formatSolePrice,
  loadSoleStorage,
  saveSoleStorage,
  SOLE_ANGLE_TRANSFORMS,
  SOLE_CATEGORIES,
  SOLE_COLORWAY_NAMES,
  SOLE_SIZES_EU,
  SOLE_SIZES_US,
  SOLE_SVG_PATHS,
  SOLE_SVG_TOKENS,
  SOLE_VIEW_ANGLES,
  type SoleAngleId,
  type SoleCartItem,
  type SoleCategoryId,
  type SoleColorwaySpec,
  type SoleSilhouetteId,
  type SoleSneakerId,
  type SoleSneakerSpec,
} from "@/theme/showcases/sole-bento-data";

export interface SoleBentoStudioLabels {
  brand: string;
  searchPlaceholder: string;
  searchModels: string;
  clearSearchAria: string;
  openFavAria: string;
  openCartAria: string;
  colorwayLabel: string;
  sizeLabel: string;
  addToCart: string;
  added: string;
  specsBtn: string;
  reviewsBtn: string;
  macroZoom: string;
  zoomOn: string;
  fullscreenAria: string;
  closeEsc: string;
  angles: Record<SoleAngleId, string>;
  categories: Record<SoleCategoryId, string>;
  sortFeatured: string;
  sortPriceAsc: string;
  sortPriceDesc: string;
  sortRating: string;
  noMatch: string;
  specsTitle: string;
  reviewsTitle: string;
  avgRating: string;
  writeReview: string;
  yourName: string;
  reviewPlaceholder: string;
  submitReview: string;
  justNow: string;
  favoritesTitle: string;
  favoritesEmpty: string;
  viewBtn: string;
  cartTitle: string;
  cartEmpty: string;
  shippingLabel: string;
  shippingFree: string;
  subtotalLabel: string;
  checkoutBtn: string;
  checkoutSub: string;
  fullName: string;
  email: string;
  address: string;
  totalLabel: string;
  placeOrder: string;
  orderConfirmed: string;
  orderConfirmedBody: string;
  continueShopping: string;
  closeAria: string;
  removeAria: string;
  specKeys: Record<keyof SoleSneakerSpec["specs"], string>;
  sneakers: Record<SoleSneakerId, { name: string; description: string }>;
}

const SURFACE_BG = "bg-[var(--theme-stage-bg)]";
const CARD_BORDER = "border-[var(--theme-stage-border)]";
const INK_TEXT = "text-[var(--theme-stage-ink)]";
const ACTIVE_DARK = "bg-[var(--theme-stage-ink)] text-white border-[var(--theme-stage-ink)]";
const ACTIVE_DARK_PILL = "bg-[var(--theme-stage-ink)] text-white";
const IDLE_MUTED = "text-neutral-500 hover:text-[var(--theme-stage-ink)]";
const HEART_FILLED = "w-4 h-4 fill-neutral-900 text-neutral-900";
const HEART_OUTLINE = "w-4 h-4 text-neutral-900";
const HEART_SM_FILLED = "w-3.5 h-3.5 fill-neutral-900 text-neutral-900";
const HEART_SM_OUTLINE = "w-3.5 h-3.5";
const STAR_FILLED = "w-3 h-3 fill-neutral-900 text-neutral-900";
const STAR_EMPTY = "w-3 h-3 text-neutral-300";
const STAR_LG_FILLED = "w-4 h-4 fill-neutral-900 text-neutral-900";
const STAR_LG_EMPTY = "w-4 h-4 text-neutral-300";
const BORDER_ACTIVE = "border-[var(--theme-stage-ink)]";
const BORDER_IDLE = "border-[var(--theme-stage-border)] hover:border-neutral-400";
const MODEL_ACTIVE_CARD = "bg-[var(--theme-stage-bg)] border-[var(--theme-stage-ink)]";
const MODEL_IDLE_CARD = "bg-white border-[var(--theme-stage-border)] hover:border-neutral-400";
const CUR_ACTIVE = "bg-[var(--theme-stage-ink)] text-white";
const CUR_IDLE = "text-neutral-500";
const VIEWER_BASE =
  "lg:col-span-8 xl:col-span-9 relative bg-white border border-[var(--theme-stage-border)] rounded-[32px] min-h-[340px] lg:min-h-0 flex items-center justify-center overflow-hidden ";

function SneakerArtwork({
  colorway,
  silhouette = "runner",
  angle = "profile",
  className = "",
  label,
}: {
  colorway: SoleColorwaySpec;
  silhouette?: SoleSilhouetteId;
  angle?: SoleAngleId;
  className?: string;
  label: string;
}) {
  const { upper, overlay, accent, sole, outsole, lace, lining } = colorway;
  const ink = SOLE_SVG_TOKENS.ink;
  const shadow = SOLE_SVG_TOKENS.shadow;
  const pullBg = SOLE_SVG_TOKENS.pullBg;

  if (angle === "top") {
    return (
      <svg viewBox="0 0 600 320" className={className} role="img" aria-label={label}>
        <defs>
          <filter id="soleSoftGround" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur in="SourceAlpha" stdDeviation="12" />
            <feOffset dx="0" dy="10" result="offsetblur" />
            <feComponentTransfer>
              <feFuncA type="linear" slope="0.14" />
            </feComponentTransfer>
            <feMerge>
              <feMergeNode />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <ellipse cx="300" cy="175" rx="225" ry="62" fill={shadow} opacity="0.06" />
        <g filter="url(#soleSoftGround)">
          <path d="M90,160 C90,112 165,92 285,92 C410,92 522,118 524,160 C522,202 410,228 285,228 C165,228 90,208 90,160 Z" fill={sole} stroke={ink} strokeWidth="1.5" strokeOpacity="0.12" />
          <path d="M108,160 C108,120 176,102 288,102 C400,102 504,124 506,160 C504,196 400,218 288,218 C176,218 108,200 108,160 Z" fill={upper} />
          <path d="M398,113 C458,124 504,142 506,160 C504,178 458,196 398,207 C416,184 416,136 398,113 Z" fill={overlay} />
          <ellipse cx="182" cy="160" rx="58" ry="38" fill={lining} />
          <ellipse cx="176" cy="160" rx="46" ry="27" fill={ink} opacity="0.35" />
          <rect x="96" y="148" width="22" height="24" rx="8" fill={accent} />
          <path d="M220,126 L355,134 L355,186 L220,194 Z" fill={overlay} opacity="0.92" />
          <rect x="274" y="149" width="28" height="22" rx="4" fill={accent} opacity="0.85" />
          {[250, 276, 302, 328, 354].map((x, idx) => (
            <g key={x}>
              <line x1={x} y1={134 + idx * 1.2} x2={x + 8} y2={186 - idx * 1.2} stroke={lace} strokeWidth="6" strokeLinecap="round" />
              <line x1={x + 8} y1={134 + idx * 1.2} x2={x} y2={186 - idx * 1.2} stroke={lace} strokeWidth="6" strokeLinecap="round" opacity="0.85" />
            </g>
          ))}
        </g>
      </svg>
    );
  }

  if (angle === "heel") {
    return (
      <svg viewBox="0 0 600 400" className={className} role="img" aria-label={label}>
        <ellipse cx="300" cy="322" rx="130" ry="18" fill={shadow} opacity="0.09" />
        <path d="M202,292 C202,280 398,280 398,292 L392,318 C392,324 208,324 208,318 Z" fill={outsole} />
        <path d="M196,246 L404,246 L398,294 C398,302 202,302 202,294 Z" fill={sole} stroke={ink} strokeWidth="1.2" strokeOpacity="0.1" />
        <path d="M214,246 L218,142 C218,108 382,108 382,142 L386,246 Z" fill={overlay} />
        <path d="M226,146 C226,108 374,108 374,146 L372,186 C372,196 228,196 228,186 Z" fill={upper} />
        <path d="M236,128 C236,102 364,102 364,128 C364,148 236,148 236,128 Z" fill={lining} />
        <rect x="286" y="114" width="28" height="132" rx="6" fill={accent} />
        <rect x="292" y="88" width="16" height="32" rx="8" fill={accent} />
        <rect x="296" y="94" width="8" height="14" rx="4" fill={pullBg} opacity="0.22" />
        <line x1="216" y1="246" x2="384" y2="246" stroke={ink} strokeWidth="1" strokeDasharray="4 4" opacity="0.25" />
      </svg>
    );
  }

  const angleTransform =
    angle === "three-quarter"
      ? SOLE_ANGLE_TRANSFORMS.threeQuarter
      : angle === "macro"
        ? SOLE_ANGLE_TRANSFORMS.macro
        : SOLE_ANGLE_TRANSFORMS.profile;

  const isChunky = silhouette === "chunky";
  const isCourt = silhouette === "court";
  const isTrail = silhouette === "trail";

  return (
    <svg viewBox="0 0 600 380" className={className} role="img" aria-label={label}>
      <defs>
        <filter id="soleSneakerDrop" x="-15%" y="-15%" width="130%" height="140%">
          <feGaussianBlur in="SourceAlpha" stdDeviation="14" />
          <feOffset dx="0" dy="16" result="blur" />
          <feComponentTransfer>
            <feFuncA type="linear" slope="0.11" />
          </feComponentTransfer>
          <feMerge>
            <feMergeNode />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <pattern id="soleKnitMesh" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(28)">
          <circle cx="2" cy="2" r="1.1" fill={shadow} opacity="0.06" />
          <circle cx="6" cy="6" r="1.1" fill={shadow} opacity="0.05" />
        </pattern>
      </defs>

      <ellipse cx="300" cy="316" rx="228" ry="18" fill={shadow} opacity={angle === "macro" ? 0 : 0.09} />

      <g transform={angleTransform} filter="url(#soleSneakerDrop)">
        {isTrail ? (
          <path
            d="M78,290 L102,290 L110,300 L128,300 L136,290 L166,290 L174,300 L196,300 L204,290 L240,290 L248,300 L272,300 L280,290 L322,290 L330,300 L356,300 L364,290 L404,290 L412,300 L438,300 L446,290 L492,290 C516,290 530,278 534,264 L524,258 L82,270 Z"
            fill={outsole}
          />
        ) : (
          <path
            d="M84,284 C140,296 378,298 498,284 C520,281 536,272 538,262 L526,256 C440,272 165,274 80,268 Z"
            fill={outsole}
          />
        )}

        <path
          d={
            isCourt
              ? SOLE_SVG_PATHS.midsoleCourt
              : isChunky
                ? SOLE_SVG_PATHS.midsoleChunky
                : SOLE_SVG_PATHS.midsoleDefault
          }
          fill={sole}
          stroke={ink}
          strokeWidth="1.2"
          strokeOpacity="0.1"
        />

        <path d="M92,258 C185,268 380,266 510,256" fill="none" stroke={ink} strokeWidth="1.4" strokeOpacity="0.09" strokeLinecap="round" />

        <path
          d={isCourt ? SOLE_SVG_PATHS.upperCourt : SOLE_SVG_PATHS.upperDefault}
          fill={upper}
        />

        <path
          d={SOLE_SVG_PATHS.upperDefault}
          fill="url(#soleKnitMesh)"
        />

        <path d="M396,242 C416,214 456,206 516,218 C528,224 532,236 524,242 Z" fill={overlay} stroke={ink} strokeWidth="1" strokeOpacity="0.08" />
        <path d="M78,242 L90,164 C118,166 154,182 178,214 L194,242 Z" fill={overlay} stroke={ink} strokeWidth="1" strokeOpacity="0.08" />
        <path d="M94,142 C118,156 156,168 198,166 C222,164 240,148 256,136 C244,126 216,128 192,140 C162,154 128,144 102,128 Z" fill={lining} />
        <path d="M84,146 L74,118 C78,112 90,112 94,118 L100,142 Z" fill={accent} />

        <path
          d={silhouette === "retro" ? SOLE_SVG_PATHS.stripeRetro : SOLE_SVG_PATHS.stripeDefault}
          fill={accent}
          opacity="0.92"
        />

        <path d="M254,132 L364,186 L354,202 L242,146 Z" fill={overlay} stroke={ink} strokeWidth="1" strokeOpacity="0.1" />

        {[
          [268, 134, 286, 152],
          [288, 144, 306, 162],
          [308, 154, 326, 172],
          [328, 164, 346, 182],
          [348, 174, 366, 192],
        ].map(([x1, y1, x2, y2], idx) => (
          <line key={idx} x1={x1} y1={y1} x2={x2} y2={y2} stroke={lace} strokeWidth="5.5" strokeLinecap="round" />
        ))}

        {[438, 454, 470, 486].map((cx) => (
          <circle key={cx} cx={cx} cy={224} r="1.8" fill={ink} opacity="0.22" />
        ))}
        <path d="M96,232 C180,236 392,232 508,230" fill="none" stroke={ink} strokeWidth="0.9" strokeDasharray="3 4" opacity="0.2" />
      </g>
    </svg>
  );
}

export interface SoleBentoShowcaseProps {
  isRTL: boolean;
  dzdSymbol: string;
  labels: SoleBentoStudioLabels;
}

export default function SoleBentoShowcase({ isRTL, dzdSymbol, labels }: SoleBentoShowcaseProps) {
  const [catalog, setCatalog] = useState<SoleSneakerSpec[]>(() => cloneSoleCatalog());
  const [selectedId, setSelectedId] = useState<SoleSneakerId>(catalog[0].id);
  const [colorwayIdx, setColorwayIdx] = useState(0);
  const [sizeSystem, setSizeSystem] = useState<"EU" | "US">("EU");
  const [selectedSize, setSelectedSize] = useState("42");
  const [currency, setCurrency] = useState<"USD" | "DZD">("DZD");
  const [angle, setAngle] = useState<SoleAngleId>("profile");
  const [macroZoom, setMacroZoom] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });
  const [fullscreenOpen, setFullscreenOpen] = useState(false);

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<SoleCategoryId>("All");
  const [sortBy, setSortBy] = useState<"featured" | "price-asc" | "price-desc" | "rating">("featured");

  const [favorites, setFavorites] = useState<SoleSneakerId[]>(() =>
    loadSoleStorage<SoleSneakerId[]>("sole_favorites", []),
  );
  const [cart, setCart] = useState<SoleCartItem[]>(() =>
    loadSoleStorage<SoleCartItem[]>("sole_cart", []),
  );

  const [favOpen, setFavOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [specsOpen, setSpecsOpen] = useState(false);
  const [reviewsOpen, setReviewsOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [orderComplete, setOrderComplete] = useState(false);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const [reviewAuthor, setReviewAuthor] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");

  const viewerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    saveSoleStorage("sole_favorites", favorites);
  }, [favorites]);

  useEffect(() => {
    saveSoleStorage("sole_cart", cart);
  }, [cart]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setFullscreenOpen(false);
        setFavOpen(false);
        setCartOpen(false);
        setSpecsOpen(false);
        setReviewsOpen(false);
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
  const activeCopy = labels.sneakers[activeProduct.id];
  const activeColorway = activeProduct.colorways[colorwayIdx] || activeProduct.colorways[0];
  const activeColorwayName = SOLE_COLORWAY_NAMES[activeColorway.id] ?? activeColorway.id;
  const sizes = sizeSystem === "EU" ? SOLE_SIZES_EU : SOLE_SIZES_US;
  const isFavorited = favorites.includes(activeProduct.id);

  const filteredModels = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return catalog
      .filter((item) => {
        const copy = labels.sneakers[item.id];
        const matchCat = activeCategory === "All" || item.category === activeCategory;
        const matchSearch =
          copy.name.toLowerCase().includes(q) ||
          labels.categories[item.category].toLowerCase().includes(q);
        return matchCat && matchSearch;
      })
      .sort((a, b) => {
        if (sortBy === "price-asc") return a.priceUsd - b.priceUsd;
        if (sortBy === "price-desc") return b.priceUsd - a.priceUsd;
        if (sortBy === "rating") return b.rating - a.rating;
        return a.featured - b.featured;
      });
  }, [catalog, activeCategory, searchQuery, sortBy, labels.sneakers, labels.categories]);

  const handleSelectModel = (product: SoleSneakerSpec) => {
    setSelectedId(product.id);
    setColorwayIdx(0);
    setAngle("profile");
    setMacroZoom(false);
  };

  const toggleFavorite = (id: SoleSneakerId) => {
    setFavorites((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleAddToCart = () => {
    const key = activeProduct.id + "-" + activeColorway.id + "-" + sizeSystem + "-" + selectedSize;
    setCart((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) => (item.key === key ? { ...item, qty: item.qty + 1 } : item));
      }
      return [
        ...prev,
        {
          key,
          productId: activeProduct.id,
          colorwayId: activeColorway.id,
          colorway: activeColorway,
          silhouette: activeProduct.silhouette,
          sizeLabel: sizeSystem + " " + selectedSize,
          priceUsd: activeProduct.priceUsd,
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
        .map((item) => (item.key === key ? { ...item, qty: item.qty + delta } : item))
        .filter((item) => item.qty > 0),
    );
  };

  const cartCount = cart.reduce((sum, i) => sum + i.qty, 0);
  const cartSubtotalUsd = cart.reduce((sum, i) => sum + i.priceUsd * i.qty, 0);

  const handleViewerMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!macroZoom || !viewerRef.current) return;
    const rect = viewerRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomOrigin({ x, y });
  };

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewAuthor.trim() || !reviewComment.trim()) return;
    const newReview = {
      id: "r-" + Date.now(),
      author: reviewAuthor.trim(),
      rating: reviewRating,
      date: labels.justNow,
      comment: reviewComment.trim(),
    };
    setCatalog((prev) =>
      prev.map((p) => {
        if (p.id !== activeProduct.id) return p;
        const nextReviews = [newReview, ...p.reviews];
        const avg = nextReviews.reduce((s, r) => s + r.rating, 0) / nextReviews.length;
        return {
          ...p,
          reviews: nextReviews,
          reviewCount: p.reviewCount + 1,
          rating: Number(avg.toFixed(1)),
        };
      }),
    );
    setReviewAuthor("");
    setReviewComment("");
    setReviewRating(5);
  };

  return (
    <section
      dir={isRTL ? "rtl" : "ltr"}
      className={
        "min-h-[100svh] w-full overflow-x-clip lg:h-[100svh] lg:overflow-hidden flex flex-col p-3 sm:p-4 gap-3 " +
        SURFACE_BG +
        " " +
        INK_TEXT
      }
    >
      <header
        className={
          "h-14 shrink-0 px-4 sm:px-6 bg-white border rounded-[24px] flex items-center justify-between gap-3 " +
          CARD_BORDER
        }
      >
        <button
          type="button"
          onClick={() => {
            setActiveCategory("All");
            setSearchQuery("");
          }}
          className="text-xl font-semibold tracking-tight leading-none min-h-[44px] inline-flex items-center shrink-0"
        >
          {labels.brand}
        </button>

        <div className="flex-1 max-w-sm flex items-center justify-end sm:justify-center">
          {searchOpen || searchQuery ? (
            <div className="w-full relative flex items-center">
              <Search className="w-3.5 h-3.5 text-neutral-500 absolute start-3.5 pointer-events-none" />
              <input
                type="text"
                autoFocus={searchOpen}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={labels.searchPlaceholder}
                className={
                  "w-full h-10 ps-9 pe-9 rounded-full text-xs outline-none border focus:border-neutral-900 transition-colors " +
                  SURFACE_BG +
                  " " +
                  CARD_BORDER
                }
              />
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setSearchOpen(false);
                }}
                aria-label={labels.clearSearchAria}
                className="absolute end-1 w-8 h-8 inline-flex items-center justify-center text-neutral-500 hover:text-neutral-900"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className={
                "min-h-[40px] px-4 rounded-full text-xs inline-flex items-center gap-2 transition-colors border border-transparent hover:border-neutral-300 " +
                SURFACE_BG +
                " " +
                IDLE_MUTED
              }
            >
              <Search className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{labels.searchModels}</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setFavOpen(true)}
            aria-label={labels.openFavAria}
            className={
              "min-h-[40px] px-3 rounded-full border hover:border-neutral-900 inline-flex items-center gap-1.5 text-xs font-medium transition-colors " +
              CARD_BORDER
            }
          >
            <Heart className={favorites.length > 0 ? HEART_SM_FILLED : HEART_SM_OUTLINE} />
            <span className="tabular-nums">{favorites.length}</span>
          </button>

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            aria-label={labels.openCartAria}
            className={
              "min-h-[40px] px-3.5 rounded-full hover:opacity-90 inline-flex items-center gap-2 text-xs font-medium transition-opacity " +
              ACTIVE_DARK_PILL
            }
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span className="tabular-nums">{cartCount}</span>
          </button>
        </div>
      </header>

      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-3">
        <aside
          className={
            "lg:col-span-4 xl:col-span-3 bg-white border rounded-[28px] p-5 sm:p-6 flex flex-col justify-between lg:overflow-y-auto order-2 lg:order-1 " +
            CARD_BORDER
          }
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between text-[11px] font-medium">
              <span className="uppercase tracking-[0.16em] text-neutral-500">
                {labels.categories[activeProduct.category]}
              </span>
              <button
                type="button"
                onClick={() => setReviewsOpen(true)}
                className="inline-flex items-center gap-1 hover:underline min-h-[32px]"
              >
                <Star className={STAR_FILLED} />
                <span className="tabular-nums">{activeProduct.rating}</span>
                <span className="text-neutral-500">({activeProduct.reviewCount})</span>
              </button>
            </div>

            <div>
              <div className="flex items-baseline justify-between gap-2">
                <h1 className="text-2xl font-semibold tracking-tight leading-tight">
                  {activeCopy.name}
                </h1>
                <div className="text-end shrink-0">
                  <span className="text-lg font-medium tabular-nums block" dir="ltr">
                    {formatSolePrice(activeProduct.priceUsd, currency, dzdSymbol)}
                  </span>
                  <div className={"inline-flex items-center p-0.5 rounded-full border mt-1 " + SURFACE_BG + " " + CARD_BORDER}>
                    {(["USD", "DZD"] as const).map((cur) => (
                      <button
                        key={cur}
                        type="button"
                        disabled onClick={() => setCurrency("DZD")}
                        className={
                          "px-2 py-0.5 rounded-full text-[10px] font-medium transition-colors " +
                          (currency === cur ? CUR_ACTIVE : CUR_IDLE)
                        }
                      >
                        {cur}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              <p className="text-xs text-neutral-500 leading-relaxed mt-1.5">
                {activeCopy.description}
              </p>
            </div>

            <div className={"space-y-2 pt-2 border-t " + CARD_BORDER}>
              <div className="flex items-center justify-between text-[11px]">
                <span className="uppercase tracking-[0.14em] text-neutral-500">
                  {labels.colorwayLabel}
                </span>
                <span className="font-medium">{activeColorwayName}</span>
              </div>
              <div className="flex items-center gap-2">
                {activeProduct.colorways.map((cw, idx) => (
                  <button
                    key={cw.id}
                    type="button"
                    onClick={() => setColorwayIdx(idx)}
                    title={SOLE_COLORWAY_NAMES[cw.id] ?? cw.id}
                    aria-label={SOLE_COLORWAY_NAMES[cw.id] ?? cw.id}
                    className={
                      "h-12 flex-1 rounded-2xl border p-1 transition-all flex items-center justify-center " +
                      SURFACE_BG +
                      " " +
                      (idx === colorwayIdx ? BORDER_ACTIVE : BORDER_IDLE)
                    }
                  >
                    <SneakerArtwork
                      colorway={cw}
                      silhouette={activeProduct.silhouette}
                      angle="profile"
                      label={SOLE_COLORWAY_NAMES[cw.id] ?? cw.id}
                      className="w-full h-full object-contain"
                    />
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-[11px]">
                <span className="uppercase tracking-[0.14em] text-neutral-500">
                  {labels.sizeLabel}
                </span>
                <div className={"flex items-center p-0.5 rounded-full border " + SURFACE_BG + " " + CARD_BORDER}>
                  {(["EU", "US"] as const).map((sys) => (
                    <button
                      key={sys}
                      type="button"
                      onClick={() => {
                        setSizeSystem(sys);
                        setSelectedSize(sys === "EU" ? "42" : "9");
                      }}
                      className={
                        "px-2.5 py-0.5 rounded-full text-[10px] font-medium transition-colors " +
                        (sizeSystem === sys ? CUR_ACTIVE : CUR_IDLE)
                      }
                    >
                      {sys}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {sizes.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setSelectedSize(sz)}
                    className={
                      "min-h-[40px] rounded-xl text-xs font-medium border transition-colors tabular-nums " +
                      (selectedSize === sz ? ACTIVE_DARK : "bg-white " + BORDER_IDLE)
                    }
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-3 pt-4">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleAddToCart}
                className={
                  "flex-1 min-h-[48px] rounded-2xl hover:opacity-90 text-xs font-medium tracking-wide inline-flex items-center justify-center gap-2 transition-opacity " +
                  ACTIVE_DARK_PILL
                }
              >
                {addedFeedback ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>{labels.added}</span>
                  </>
                ) : (
                  <span>{labels.addToCart}</span>
                )}
              </button>
              <button
                type="button"
                onClick={() => toggleFavorite(activeProduct.id)}
                aria-label={labels.openFavAria}
                className={
                  "w-12 h-12 rounded-2xl border hover:border-neutral-900 inline-flex items-center justify-center transition-colors shrink-0 " +
                  CARD_BORDER
                }
              >
                <Heart className={isFavorited ? HEART_FILLED : HEART_OUTLINE} />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setSpecsOpen(true)}
                className={
                  "min-h-[40px] rounded-xl hover:bg-neutral-200 text-[11px] font-medium inline-flex items-center justify-center gap-1.5 transition-colors " +
                  SURFACE_BG
                }
              >
                <FileText className="w-3.5 h-3.5" />
                <span>{labels.specsBtn}</span>
              </button>
              <button
                type="button"
                onClick={() => setReviewsOpen(true)}
                className={
                  "min-h-[40px] rounded-xl hover:bg-neutral-200 text-[11px] font-medium inline-flex items-center justify-center gap-1.5 transition-colors " +
                  SURFACE_BG
                }
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>{labels.reviewsBtn}</span>
              </button>
            </div>
          </div>
        </aside>

        <div
          ref={viewerRef}
          onMouseMove={handleViewerMouseMove}
          onMouseLeave={() => setZoomOrigin({ x: 50, y: 50 })}
          className={
            VIEWER_BASE +
            "order-1 lg:order-2 " +
            (macroZoom ? "cursor-crosshair" : "cursor-default")
          }
        >
          <div className="absolute top-4 start-5 flex items-center gap-2 z-10 pointer-events-none">
            <span
              className="w-2.5 h-2.5 rounded-full border border-black/20"
              style={{ backgroundColor: activeColorway.upper }}
            />
            <span className="text-[11px] font-medium text-neutral-500">{activeColorwayName}</span>
          </div>

          <div className="absolute top-4 end-4 z-10 flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setMacroZoom((prev) => !prev)}
              className={
                "min-h-[40px] px-3 rounded-full text-[11px] font-medium border inline-flex items-center gap-1.5 transition-colors " +
                (macroZoom ? ACTIVE_DARK : "bg-white " + BORDER_IDLE)
              }
            >
              <ZoomIn className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">
                {macroZoom ? labels.zoomOn : labels.macroZoom}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setFullscreenOpen(true)}
              aria-label={labels.fullscreenAria}
              className={
                "w-10 h-10 rounded-full bg-white border hover:border-neutral-900 inline-flex items-center justify-center transition-colors " +
                CARD_BORDER
              }
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
          </div>

          <div
            className="w-full h-full flex items-center justify-center p-6 sm:p-10 transition-transform duration-300 ease-out"
            style={
              macroZoom
                ? { transform: "scale(1.85)", transformOrigin: zoomOrigin.x + "% " + zoomOrigin.y + "%" }
                : undefined
            }
          >
            <SneakerArtwork
              colorway={activeColorway}
              silhouette={activeProduct.silhouette}
              angle={angle}
              label={activeCopy.name}
              className="w-full h-full max-h-[88%] max-w-[92%] object-contain transition-all duration-300"
            />
          </div>

          <div className="absolute bottom-4 start-1/2 -translate-x-1/2 z-10 flex items-center gap-1 p-1 rounded-full border max-w-[94%] overflow-x-auto bg-[var(--theme-stage-bg)] border-[var(--theme-stage-border)]">
            {SOLE_VIEW_ANGLES.map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => {
                  setAngle(v);
                  if (v !== "macro") setMacroZoom(false);
                }}
                className={
                  "min-h-[36px] px-3.5 rounded-full text-[11px] font-medium whitespace-nowrap transition-colors " +
                  (angle === v ? ACTIVE_DARK_PILL : IDLE_MUTED)
                }
              >
                {labels.angles[v]}
              </button>
            ))}
          </div>
        </div>
      </div>

      <footer
        className={
          "shrink-0 bg-white border rounded-[24px] p-3 sm:p-3.5 flex flex-col gap-2.5 " +
          CARD_BORDER
        }
      >
        <div className="flex items-center justify-between gap-3 px-1">
          <div className="flex items-center gap-1 overflow-x-auto">
            {SOLE_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={
                  "min-h-[36px] px-3 rounded-full text-[11px] font-medium whitespace-nowrap transition-colors " +
                  (activeCategory === cat ? ACTIVE_DARK_PILL : IDLE_MUTED)
                }
              >
                {labels.categories[cat]}
              </button>
            ))}
          </div>

          <div
            className={
              "flex items-center gap-1.5 rounded-full px-3 h-9 shrink-0 border " +
              SURFACE_BG +
              " " +
              CARD_BORDER
            }
          >
            <SlidersHorizontal className="w-3 h-3 text-neutral-500" />
            <select
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as "featured" | "price-asc" | "price-desc" | "rating")
              }
              className="bg-transparent text-[11px] font-medium outline-none cursor-pointer"
            >
              <option value="featured">{labels.sortFeatured}</option>
              <option value="price-asc">{labels.sortPriceAsc}</option>
              <option value="price-desc">{labels.sortPriceDesc}</option>
              <option value="rating">{labels.sortRating}</option>
            </select>
          </div>
        </div>

        <div className="flex items-center gap-2.5 overflow-x-auto pb-0.5">
          {filteredModels.length === 0 ? (
            <div className="w-full py-4 text-center text-xs text-neutral-500">
              {labels.noMatch}
            </div>
          ) : (
            filteredModels.map((item) => {
              const copy = labels.sneakers[item.id];
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectModel(item)}
                  className={
                    "min-w-[168px] sm:min-w-[186px] flex-1 h-[74px] px-3 py-2 rounded-2xl border transition-all flex items-center gap-2.5 text-start " +
                    (item.id === activeProduct.id ? MODEL_ACTIVE_CARD : MODEL_IDLE_CARD)
                  }
                >
                  <div className="w-16 h-12 shrink-0 flex items-center justify-center">
                    <SneakerArtwork
                      colorway={item.colorways[0]}
                      silhouette={item.silhouette}
                      angle="profile"
                      label={copy.name}
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold truncate">{copy.name}</p>
                    <p className="text-[11px] text-neutral-500 tabular-nums mt-0.5" dir="ltr">
                      {formatSolePrice(item.priceUsd, currency, dzdSymbol)}
                    </p>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </footer>

      {fullscreenOpen && (
        <div className={"fixed inset-0 z-50 flex flex-col p-6 " + SURFACE_BG}>
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold">{activeCopy.name}</h2>
              <p className="text-xs text-neutral-500">
                {activeColorwayName} · {labels.angles[angle]}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setFullscreenOpen(false)}
              className={
                "min-h-[44px] px-4 rounded-full text-xs font-medium inline-flex items-center gap-2 " +
                ACTIVE_DARK_PILL
              }
            >
              <X className="w-4 h-4" />
              <span>{labels.closeEsc}</span>
            </button>
          </div>
          <div className="flex-1 flex items-center justify-center p-8">
            <SneakerArtwork
              colorway={activeColorway}
              silhouette={activeProduct.silhouette}
              angle={angle}
              label={activeCopy.name}
              className="w-full h-full max-h-[82vh] max-w-[90vw] object-contain"
            />
          </div>
        </div>
      )}

      {specsOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div onClick={() => setSpecsOpen(false)} className="absolute inset-0 bg-black/20 backdrop-blur-sm" />
          <div className={"relative w-full max-w-sm bg-white h-full p-6 flex flex-col border-s " + CARD_BORDER}>
            <div className={"flex items-center justify-between border-b pb-4 " + CARD_BORDER}>
              <h2 className="text-lg font-semibold">{labels.specsTitle}</h2>
              <button
                type="button"
                onClick={() => setSpecsOpen(false)}
                aria-label={labels.closeAria}
                className="w-10 h-10 rounded-full hover:bg-neutral-100 inline-flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="py-5 space-y-4">
              <p className="text-xs text-neutral-500">{activeCopy.name}</p>
              {(Object.keys(activeProduct.specs) as Array<keyof SoleSneakerSpec["specs"]>).map((k) => (
                <div key={k} className={"flex flex-col gap-1 border-b pb-3 " + CARD_BORDER}>
                  <span className="text-[10px] uppercase tracking-[0.16em] text-neutral-500">
                    {labels.specKeys[k]}
                  </span>
                  <span className="text-sm font-medium">{activeProduct.specs[k]}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {reviewsOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div onClick={() => setReviewsOpen(false)} className="absolute inset-0 bg-black/20 backdrop-blur-sm" />
          <div className={"relative w-full max-w-md bg-white h-full p-6 flex flex-col border-s " + CARD_BORDER}>
            <div className={"flex items-center justify-between border-b pb-4 " + CARD_BORDER}>
              <div>
                <h2 className="text-lg font-semibold">
                  {labels.reviewsTitle} ({activeProduct.reviewCount})
                </h2>
                <p className="text-xs text-neutral-500 flex items-center gap-1 mt-0.5">
                  <Star className={STAR_FILLED} /> {activeProduct.rating} {labels.avgRating}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReviewsOpen(false)}
                aria-label={labels.closeAria}
                className="w-10 h-10 rounded-full hover:bg-neutral-100 inline-flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto py-5 space-y-4">
              {activeProduct.reviews.map((r) => (
                <div key={r.id} className={"border-b pb-4 space-y-1.5 " + CARD_BORDER}>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold">{r.author}</span>
                    <span className="text-[10px] text-neutral-500">{r.date}</span>
                  </div>
                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className={i < r.rating ? STAR_FILLED : STAR_EMPTY} />
                    ))}
                  </div>
                  <p className="text-xs text-neutral-600 leading-relaxed">{r.comment}</p>
                </div>
              ))}
            </div>

            <form onSubmit={handleSubmitReview} className={"border-t pt-4 space-y-3 " + CARD_BORDER}>
              <p className="text-xs font-semibold">{labels.writeReview}</p>
              <input
                required
                value={reviewAuthor}
                onChange={(e) => setReviewAuthor(e.target.value)}
                placeholder={labels.yourName}
                className={
                  "w-full h-10 px-3 rounded-xl border text-xs outline-none focus:border-neutral-900 " +
                  SURFACE_BG +
                  " " +
                  CARD_BORDER
                }
              />
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((num) => (
                  <button
                    type="button"
                    key={num}
                    onClick={() => setReviewRating(num)}
                    aria-label={String(num)}
                    className="w-9 h-9 inline-flex items-center justify-center"
                  >
                    <Star className={num <= reviewRating ? STAR_LG_FILLED : STAR_LG_EMPTY} />
                  </button>
                ))}
              </div>
              <textarea
                required
                rows={2}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder={labels.reviewPlaceholder}
                className={
                  "w-full p-3 rounded-xl border text-xs outline-none focus:border-neutral-900 resize-none " +
                  SURFACE_BG +
                  " " +
                  CARD_BORDER
                }
              />
              <button
                type="submit"
                className={"w-full min-h-[44px] rounded-xl text-xs font-medium hover:opacity-90 transition-opacity " + ACTIVE_DARK_PILL}
              >
                {labels.submitReview}
              </button>
            </form>
          </div>
        </div>
      )}

      {favOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div onClick={() => setFavOpen(false)} className="absolute inset-0 bg-black/20 backdrop-blur-sm" />
          <div className={"relative w-full max-w-sm bg-white h-full p-6 flex flex-col border-s " + CARD_BORDER}>
            <div className={"flex items-center justify-between border-b pb-4 " + CARD_BORDER}>
              <h2 className="text-lg font-semibold">
                {labels.favoritesTitle} ({favorites.length})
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
            <div className="flex-1 overflow-y-auto py-5 space-y-4">
              {favorites.length === 0 ? (
                <p className="text-xs text-neutral-500">{labels.favoritesEmpty}</p>
              ) : (
                favorites.map((id) => {
                  const p = catalog.find((x) => x.id === id);
                  if (!p) return null;
                  const copy = labels.sneakers[p.id];
                  return (
                    <div key={id} className={"flex items-center justify-between gap-3 border-b pb-4 " + CARD_BORDER}>
                      <div className="flex items-center gap-3">
                        <div className={"w-16 h-12 rounded-xl p-1 flex items-center justify-center " + SURFACE_BG}>
                          <SneakerArtwork
                            colorway={p.colorways[0]}
                            silhouette={p.silhouette}
                            label={copy.name}
                            className="w-full h-full object-contain"
                          />
                        </div>
                        <div>
                          <p className="text-xs font-semibold">{copy.name}</p>
                          <p className="text-[11px] text-neutral-500 tabular-nums" dir="ltr">
                            {formatSolePrice(p.priceUsd, currency, dzdSymbol)}
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              handleSelectModel(p);
                              setFavOpen(false);
                            }}
                            className="text-[11px] font-medium underline mt-0.5 inline-flex items-center gap-0.5"
                          >
                            <span>{labels.viewBtn}</span>
                            <ChevronRight className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleFavorite(id)}
                        aria-label={labels.removeAria}
                        className="w-10 h-10 inline-flex items-center justify-center text-neutral-500 hover:text-neutral-900"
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
          <div className={"relative w-full max-w-md bg-white h-full p-6 flex flex-col border-s " + CARD_BORDER}>
            <div className={"flex items-center justify-between border-b pb-4 " + CARD_BORDER}>
              <h2 className="text-lg font-semibold">
                {labels.cartTitle} ({cartCount})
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

            <div className="flex-1 overflow-y-auto py-5 space-y-4">
              {cart.length === 0 ? (
                <p className="text-xs text-neutral-500">{labels.cartEmpty}</p>
              ) : (
                cart.map((item) => {
                  const copy = labels.sneakers[item.productId];
                  const cwName = SOLE_COLORWAY_NAMES[item.colorwayId] ?? item.colorwayId;
                  return (
                    <div key={item.key} className={"flex items-start justify-between gap-3 border-b pb-4 " + CARD_BORDER}>
                      <div className="flex items-center gap-3">
                        <div className={"w-16 h-14 rounded-xl p-1 flex items-center justify-center shrink-0 " + SURFACE_BG}>
                          <SneakerArtwork
                            colorway={item.colorway}
                            silhouette={item.silhouette}
                            label={copy.name}
                            className="w-full h-full object-contain"
                          />
                        </div>
                        <div className="space-y-0.5">
                          <h3 className="text-xs font-semibold">{copy.name}</h3>
                          <p className="text-[11px] text-neutral-500">
                            {cwName} · {item.sizeLabel}
                          </p>
                          <div className="flex items-center gap-2 pt-1.5">
                            <button
                              type="button"
                              onClick={() => updateCartQty(item.key, -1)}
                              aria-label="-"
                              className={"w-8 h-8 rounded-lg border inline-flex items-center justify-center hover:border-neutral-900 " + CARD_BORDER}
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="text-xs tabular-nums w-4 text-center">{item.qty}</span>
                            <button
                              type="button"
                              onClick={() => updateCartQty(item.key, 1)}
                              aria-label="+"
                              className={"w-8 h-8 rounded-lg border inline-flex items-center justify-center hover:border-neutral-900 " + CARD_BORDER}
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="text-end space-y-2">
                        <p className="text-xs font-semibold tabular-nums" dir="ltr">
                          {formatSolePrice(item.priceUsd * item.qty, currency, dzdSymbol)}
                        </p>
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.key, -item.qty)}
                          aria-label={labels.removeAria}
                          className="w-8 h-8 inline-flex items-center justify-center text-neutral-500 hover:text-neutral-900"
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
              <div className={"border-t pt-4 space-y-3 " + CARD_BORDER}>
                <div className="flex justify-between text-xs text-neutral-500">
                  <span>{labels.shippingLabel}</span>
                  <span className="text-neutral-900 font-medium">{labels.shippingFree}</span>
                </div>
                <div className="flex justify-between text-sm font-semibold">
                  <span>{labels.subtotalLabel}</span>
                  <span className="tabular-nums" dir="ltr">
                    {formatSolePrice(cartSubtotalUsd, currency, dzdSymbol)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setCartOpen(false);
                    setOrderComplete(false);
                    setCheckoutOpen(true);
                  }}
                  className={
                    "w-full min-h-[48px] rounded-2xl hover:opacity-90 text-xs font-medium inline-flex items-center justify-center gap-2 transition-opacity " +
                    ACTIVE_DARK_PILL
                  }
                >
                  <span>{labels.checkoutBtn}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {checkoutOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div onClick={() => setCheckoutOpen(false)} className="absolute inset-0 bg-black/30 backdrop-blur-sm" />
          <div className={"relative w-full max-w-md bg-white rounded-[28px] p-7 border " + CARD_BORDER}>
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
                <div className={"w-12 h-12 rounded-full mx-auto flex items-center justify-center " + ACTIVE_DARK_PILL}>
                  <Check className="w-5 h-5" />
                </div>
                <h3 className="text-xl font-semibold">{labels.orderConfirmed}</h3>
                <p className="text-xs text-neutral-500 max-w-xs mx-auto leading-relaxed">
                  {labels.orderConfirmedBody}
                </p>
                <button
                  type="button"
                  onClick={() => setCheckoutOpen(false)}
                  className={"px-6 min-h-[44px] rounded-xl text-xs font-medium " + ACTIVE_DARK_PILL}
                >
                  {labels.continueShopping}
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
                  <h3 className="text-xl font-semibold">{labels.checkoutBtn}</h3>
                  <p className="text-[11px] text-neutral-500 flex items-center gap-1 mt-0.5">
                    <Lock className="w-3 h-3" />
                    <span>{labels.checkoutSub}</span>
                  </p>
                </div>
                <input
                  required
                  type="text"
                  placeholder={labels.fullName}
                  className={"w-full h-11 px-3 rounded-xl border text-xs outline-none focus:border-neutral-900 " + SURFACE_BG + " " + CARD_BORDER}
                />
                <input
                  required
                  type="email"
                  placeholder={labels.email}
                  className={"w-full h-11 px-3 rounded-xl border text-xs outline-none focus:border-neutral-900 " + SURFACE_BG + " " + CARD_BORDER}
                />
                <input
                  required
                  type="text"
                  placeholder={labels.address}
                  className={"w-full h-11 px-3 rounded-xl border text-xs outline-none focus:border-neutral-900 " + SURFACE_BG + " " + CARD_BORDER}
                />
                <div className="flex justify-between pt-2 text-sm font-semibold">
                  <span className="text-neutral-500">{labels.totalLabel}</span>
                  <span className="tabular-nums" dir="ltr">
                    {formatSolePrice(cartSubtotalUsd, currency, dzdSymbol)}
                  </span>
                </div>
                <button
                  type="submit"
                  className={"w-full min-h-[48px] rounded-2xl hover:opacity-90 text-xs font-medium " + ACTIVE_DARK_PILL}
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
