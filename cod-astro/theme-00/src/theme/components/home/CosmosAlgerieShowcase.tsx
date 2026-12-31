import React, { useEffect, useMemo, useState } from "react";
import ProductActionButtons from "@/theme/components/checkout/ProductActionButtons";
import { triggerPartixQuickOrder } from "@/theme/components/checkout/PartixCheckoutProvider";
import {
  ArrowRight,
  Banknote,
  Check,
  CheckCircle2,
  ChevronRight,
  Minus,
  Plus,
  RotateCcw,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  Trash2,
  Truck,
  User,
  X,
} from "lucide-react";
import {
  COSMOS_ALL_SIZES,
  COSMOS_ALL_SIZE_KEY,
  COSMOS_COLLECTIONS,
  COSMOS_HERO_SHOE,
  COSMOS_PRODUCTS,
  COSMOS_SPOTLIGHT_SHOES,
  COSMOS_SVG_PATHS,
  COSMOS_SVG_TOKENS,
  COSMOS_WILAYAS,
  buildCosmosSafeId,
  cosmosCollectionStyle,
  cosmosLeatherGradId,
  cosmosShadowGradId,
  cosmosSwatchStyle,
  cosmosUrlRef,
  formatCosmosDA,
  formatCosmosDiscount,
  generateCosmosOrderId,
  loadCosmosCart,
  saveCosmosCart,
  type CosmosCartItem,
  type CosmosProductSpec,
  type CosmosShoeType,
} from "@/theme/showcases/cosmos-algerie-data";

export interface CosmosProductCopy {
  subtitle: string;
  material: string;
}

export interface CosmosAlgerieLabels {
  announcement: string;
  brandTop: string;
  brandBottom: string;
  brandInitial: string;
  navHome: string;
  navMen: string;
  navWomen: string;
  navWinter: string;
  navClearance: string;
  navTrack: string;
  searchAria: string;
  searchPlaceholder: string;
  trackAria: string;
  bagLabel: string;
  bagEmpty: string;
  heroBadge: string;
  heroTitle: string;
  heroBody: string;
  heroCta: string;
  heroSizeCta: string;
  heroMaterial: string;
  sizeStripLabel: string;
  sizeAll: string;
  collectionsTitle: string;
  collectionsSub: string;
  collectionsReset: string;
  catalogAllTitle: string;
  resetFilters: string;
  noResults: string;
  viewAllCatalog: string;
  orderNow: string;
  spotlightKicker: string;
  spotlightTitle: string;
  spotlightBody: string;
  spotlightCta: string;
  pillar1Title: string;
  pillar1Desc: string;
  pillar2Title: string;
  pillar2Desc: string;
  pillar3Title: string;
  pillar3Desc: string;
  claimCta: string;
  marqueeText: string;
  footerTitle: string;
  footerCopy: string;
  quickViewSize: string;
  addToCart: string;
  sizePrefix: string;
  subtotal: string;
  singleFeeNote: string;
  proceedCod: string;
  orderConfirmed: string;
  orderTrackingLabel: string;
  orderContactPre: string;
  orderContactMid: string;
  orderTotalPayable: string;
  continueShopping: string;
  checkoutTitle: string;
  checkoutSub: string;
  fullNamePlaceholder: string;
  phonePlaceholder: string;
  communePlaceholder: string;
  homeDelivery: string;
  stopDeskDelivery: string;
  subtotalItemsPre: string;
  subtotalItemsPost: string;
  deliveryLabel: string;
  totalPayLabel: string;
  confirmOrder: string;
  trackTitle: string;
  trackSub: string;
  trackPlaceholder: string;
  trackSubmit: string;
  trackEta: string;
  trackSteps: [string, string, string, string];
  claimTitle: string;
  claimSentTitle: string;
  claimSentBody: string;
  claimOrderPlaceholder: string;
  claimPhonePlaceholder: string;
  claimDescPlaceholder: string;
  claimSubmit: string;
  closeAria: string;
  removeAria: string;
  products: Record<string, CosmosProductCopy>;
}

interface Props {
  isRTL: boolean;
  labels: CosmosAlgerieLabels;
}

interface ShoeIllustrationProps {
  type: CosmosShoeType;
  upperHex: string;
  sole: string;
  accent: string;
  alt: string;
  className?: string;
}

function ShoeIllustration({
  type,
  upperHex,
  sole,
  accent,
  alt,
  className = "w-full h-full",
}: ShoeIllustrationProps) {
  const safeId = buildCosmosSafeId(type, upperHex);
  const leatherId = cosmosLeatherGradId(safeId);
  const shadowId = cosmosShadowGradId(safeId);
  const leatherRef = cosmosUrlRef(leatherId);
  const shadowRef = cosmosUrlRef(shadowId);

  return (
    <svg viewBox="0 0 320 210" className={className} role="img" aria-label={alt}>
      <defs>
        <linearGradient id={leatherId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={accent} />
          <stop offset="55%" stopColor={upperHex} />
          <stop offset="100%" stopColor={COSMOS_SVG_TOKENS.darkStop} stopOpacity="0.88" />
        </linearGradient>
        <radialGradient id={shadowId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={COSMOS_SVG_TOKENS.shadowBase} stopOpacity="0.2" />
          <stop offset="100%" stopColor={COSMOS_SVG_TOKENS.shadowBase} stopOpacity="0" />
        </radialGradient>
      </defs>

      <ellipse cx="160" cy="176" rx="116" ry="12" fill={shadowRef} />

      {type === "sneaker" && (
        <g>
          <path
            d={COSMOS_SVG_PATHS.sneakerOutsole}
            fill={sole}
            stroke={COSMOS_SVG_TOKENS.strokeDark}
            strokeOpacity="0.08"
          />
          <path d={COSMOS_SVG_PATHS.sneakerBody} fill={leatherRef} />
          <path d={COSMOS_SVG_PATHS.sneakerOverlay} fill={accent} opacity="0.5" />
          <path
            d={COSMOS_SVG_PATHS.sneakerCollar}
            stroke={COSMOS_SVG_TOKENS.highlightWhite}
            strokeOpacity="0.18"
            strokeWidth="2"
            fill="none"
          />
          {COSMOS_SVG_PATHS.sneakerLaces.map(([x1, y1, x2, y2], idx) => (
            <line
              key={idx}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={COSMOS_SVG_TOKENS.laceLight}
              strokeWidth="4"
              strokeLinecap="round"
            />
          ))}
        </g>
      )}

      {type === "chelsea" && (
        <g>
          <path d={COSMOS_SVG_PATHS.chelseaHeel} fill={sole} />
          <path d={COSMOS_SVG_PATHS.chelseaSole} fill={sole} />
          <path d={COSMOS_SVG_PATHS.chelseaBody} fill={leatherRef} />
          <rect x="64" y="42" width="10" height="16" rx="3" fill={upperHex} />
          <path
            d={COSMOS_SVG_PATHS.chelseaGusset}
            fill={COSMOS_SVG_TOKENS.gussetFill}
            opacity="0.72"
          />
          <line x1="96" y1="70" x2="96" y2="122" stroke={COSMOS_SVG_TOKENS.gussetLine} strokeWidth="1" opacity="0.5" />
          <line x1="104" y1="70" x2="104" y2="123" stroke={COSMOS_SVG_TOKENS.gussetLine} strokeWidth="1" opacity="0.5" />
          <line x1="112" y1="70" x2="112" y2="123" stroke={COSMOS_SVG_TOKENS.gussetLine} strokeWidth="1" opacity="0.5" />
        </g>
      )}

      {(type === "derby" || type === "boots") && (
        <g>
          <path d={COSMOS_SVG_PATHS.derbySole} fill={sole} />
          {COSMOS_SVG_PATHS.derbyLugs.map((x) => (
            <rect key={x} x={x} y="166" width="10" height="5" rx="1" fill={sole} />
          ))}
          <path d={COSMOS_SVG_PATHS.derbyUpper} fill={leatherRef} />
          <path
            d={COSMOS_SVG_PATHS.derbyWelt}
            stroke={COSMOS_SVG_TOKENS.weltGold}
            strokeWidth="1.8"
            strokeDasharray="5 4"
          />
          {COSMOS_SVG_PATHS.derbyLaces.map(([x1, y1, x2, y2], idx) => (
            <line
              key={idx}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={COSMOS_SVG_TOKENS.strokeDark}
              strokeWidth="3.2"
              strokeLinecap="round"
            />
          ))}
          <path
            d={COSMOS_SVG_PATHS.derbyToe}
            stroke={COSMOS_SVG_TOKENS.highlightWhite}
            strokeOpacity="0.2"
            strokeWidth="1.5"
            strokeDasharray="3 3"
            fill="none"
          />
        </g>
      )}

      {type === "mocassin" && (
        <g>
          <path d={COSMOS_SVG_PATHS.mocassinSole} fill={sole} />
          <path d={COSMOS_SVG_PATHS.mocassinBody} fill={leatherRef} />
          <path
            d={COSMOS_SVG_PATHS.mocassinSaddle}
            fill={accent}
            stroke={COSMOS_SVG_TOKENS.shadowBase}
            strokeOpacity="0.2"
          />
          <ellipse cx="151" cy="121" rx="6" ry="3.5" fill={upperHex} />
          <path
            d={COSMOS_SVG_PATHS.mocassinApron}
            stroke={COSMOS_SVG_TOKENS.highlightWhite}
            strokeOpacity="0.32"
            strokeWidth="1.4"
            strokeDasharray="3 3"
            fill="none"
          />
        </g>
      )}

      {type === "sandal" && (
        <g>
          <path d={COSMOS_SVG_PATHS.sandalFootbed} fill={sole} />
          <path d={COSMOS_SVG_PATHS.sandalFrontStrap} fill={leatherRef} />
          <path d={COSMOS_SVG_PATHS.sandalInstepStrap} fill={leatherRef} />
          <rect
            x="134"
            y="106"
            width="16"
            height="10"
            rx="2"
            fill="none"
            stroke={COSMOS_SVG_TOKENS.buckleGold}
            strokeWidth="2.5"
          />
        </g>
      )}
    </svg>
  );
}

interface ConfirmedOrder {
  id: string;
  fullName: string;
  phone: string;
  wilaya: string;
  commune: string;
  deliveryMode: "domicile" | "stopdesk";
  subtotal: number;
  deliveryFee: number;
  total: number;
}

interface TrackedOrder {
  code: string;
  step: number;
}

export default function CosmosAlgerieShowcase({ isRTL, labels }: Props) {
  const [selectedSize, setSelectedSize] = useState<string | number>(COSMOS_ALL_SIZE_KEY);
  const [selectedCollection, setSelectedCollection] = useState<string>(COSMOS_ALL_SIZE_KEY);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);

  const [cardColors, setCardColors] = useState<Record<string, number>>({});
  const [cardSizes, setCardSizes] = useState<Record<string, number>>({});

  const [quickViewProduct, setQuickViewProduct] = useState<CosmosProductSpec | null>(null);

  const [cart, setCart] = useState<CosmosCartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);

  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [trackingOpen, setTrackingOpen] = useState(false);
  const [claimOpen, setClaimOpen] = useState(false);

  const [orderForm, setOrderForm] = useState<{
    fullName: string;
    phone: string;
    wilaya: string;
    commune: string;
    deliveryMode: "domicile" | "stopdesk";
  }>({
    fullName: "",
    phone: "",
    wilaya: COSMOS_WILAYAS[6].name,
    commune: "",
    deliveryMode: "domicile",
  });
  const [confirmedOrder, setConfirmedOrder] = useState<ConfirmedOrder | null>(null);

  const [trackingCode, setTrackingCode] = useState("");
  const [trackedResult, setTrackedResult] = useState<TrackedOrder | null>(null);
  const [claimSent, setClaimSent] = useState(false);

  useEffect(() => {
    setCart(loadCosmosCart());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    saveCosmosCart(cart);
  }, [cart, hydrated]);

  const cartCount = useMemo(() => cart.reduce((acc, item) => acc + item.qty, 0), [cart]);
  const subtotal = useMemo(() => cart.reduce((acc, item) => acc + item.price * item.qty, 0), [cart]);
  const activeWilaya = COSMOS_WILAYAS.find((w) => w.name === orderForm.wilaya) ?? COSMOS_WILAYAS[6];
  const deliveryFee =
    cart.length > 0
      ? orderForm.deliveryMode === "domicile"
        ? activeWilaya.domicile
        : activeWilaya.stopdesk
      : 0;
  const grandTotal = subtotal + deliveryFee;

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return COSMOS_PRODUCTS.filter((p) => {
      const copy = labels.products[p.id];
      const matchesSize =
        selectedSize === COSMOS_ALL_SIZE_KEY || p.sizes.includes(Number(selectedSize));
      const matchesCollection =
        selectedCollection === COSMOS_ALL_SIZE_KEY ||
        p.categories.some((c) => c.toLowerCase() === selectedCollection.toLowerCase());
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        (copy?.subtitle ?? "").toLowerCase().includes(q) ||
        p.categories.some((c) => c.toLowerCase().includes(q));
      return matchesSize && matchesCollection && matchesSearch;
    });
  }, [selectedSize, selectedCollection, searchQuery, labels.products]);

  const scrollToCatalog = () => {
    const el = document.getElementById("cosmos-catalog");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleSelectSizeFilter = (sz: string | number) => {
    setSelectedSize(sz);
    scrollToCatalog();
  };

  const handleSelectCollection = (col: string) => {
    setSelectedCollection(col);
    scrollToCatalog();
  };

  const addToCart = (product: CosmosProductSpec, colorIdx: number, size: number) => {
    const color = product.colors[colorIdx] ?? product.colors[0];
    const key = [product.id, color.id, String(size)].join("|");
    setCart((prev) => {
      const exists = prev.find((i) => i.key === key);
      if (exists) {
        return prev.map((i) => (i.key === key ? { ...i, qty: i.qty + 1 } : i));
      }
      return [
        ...prev,
        {
          key,
          id: product.id,
          name: product.name,
          type: product.type,
          price: product.price,
          color,
          size,
          qty: 1,
        },
      ];
    });
    setQuickViewProduct(null);
    setCartOpen(true);
  };

  const updateCartQty = (key: string, delta: number) => {
    setCart((prev) =>
      prev.map((i) => (i.key === key ? { ...i, qty: i.qty + delta } : i)).filter((i) => i.qty > 0),
    );
  };

  const handlePlaceOrder = (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setConfirmedOrder({
      id: generateCosmosOrderId(),
      fullName: orderForm.fullName,
      phone: orderForm.phone,
      wilaya: orderForm.wilaya,
      commune: orderForm.commune,
      deliveryMode: orderForm.deliveryMode,
      subtotal,
      deliveryFee,
      total: grandTotal,
    });
    setCart([]);
  };

  const handleTrackOrder = (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!trackingCode.trim()) return;
    setTrackedResult({
      code: trackingCode.trim().toUpperCase(),
      step: 2,
    });
  };

  const handleResetFilters = () => {
    setSelectedSize(COSMOS_ALL_SIZE_KEY);
    setSelectedCollection(COSMOS_ALL_SIZE_KEY);
    setSearchQuery("");
  };

  const hasFilters =
    selectedSize !== COSMOS_ALL_SIZE_KEY ||
    selectedCollection !== COSMOS_ALL_SIZE_KEY ||
    searchQuery.trim().length > 0;

  return (
    <div dir={isRTL ? "rtl" : "ltr"} className="cosmos-shell min-h-screen font-sans antialiased overflow-x-clip">
      <div className="cosmos-btn-dark text-[11px] sm:text-xs py-2 px-4 text-center">
        <button
          type="button"
          onClick={() => handleSelectCollection("FALL/WINTER 2027")}
          className="hover:underline inline-flex items-center gap-1.5 font-medium tracking-wide min-h-[32px]"
        >
          <span>{labels.announcement}</span>
        </button>
      </div>

      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b cosmos-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              setSelectedCollection(COSMOS_ALL_SIZE_KEY);
              setSelectedSize(COSMOS_ALL_SIZE_KEY);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="flex items-center gap-2 shrink-0 min-h-[44px]"
          >
            <span className="w-7 h-7 rounded-full cosmos-btn-dark flex items-center justify-center text-xs font-bold">
              {labels.brandInitial}
            </span>
            <div className="leading-none text-start">
              <span className="block font-extrabold tracking-[0.22em] text-sm sm:text-base">
                {labels.brandTop}
              </span>
              <span className="block text-[9px] tracking-[0.28em] text-neutral-500">
                {labels.brandBottom}
              </span>
            </div>
          </button>

          <nav className="hidden lg:flex items-center gap-5 text-xs font-medium text-neutral-700">
            <button type="button" onClick={() => handleSelectCollection(COSMOS_ALL_SIZE_KEY)} className="hover:text-neutral-950 transition-colors min-h-[44px]">
              {labels.navHome}
            </button>
            <button type="button" onClick={() => handleSelectCollection("Hommes")} className="hover:text-neutral-950 transition-colors min-h-[44px]">
              {labels.navMen}
            </button>
            <button type="button" onClick={() => handleSelectCollection("Femmes")} className="hover:text-neutral-950 transition-colors min-h-[44px]">
              {labels.navWomen}
            </button>
            <button type="button" onClick={() => handleSelectCollection("Hiver 2027")} className="hover:text-neutral-950 transition-colors min-h-[44px]">
              {labels.navWinter}
            </button>
            <button type="button" onClick={() => handleSelectCollection("Déstockage")} className="hover:text-red-700 transition-colors min-h-[44px]">
              {labels.navClearance}
            </button>
            <button type="button" onClick={() => setTrackingOpen(true)} className="hover:text-neutral-950 transition-colors min-h-[44px]">
              {labels.navTrack}
            </button>
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen((o) => !o)}
              aria-label={labels.searchAria}
              className="w-11 h-11 rounded-full hover:bg-neutral-100 flex items-center justify-center transition-colors"
            >
              <Search className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setTrackingOpen(true)}
              aria-label={labels.trackAria}
              className="w-11 h-11 rounded-full hover:bg-neutral-100 items-center justify-center transition-colors hidden sm:flex"
            >
              <User className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={labels.bagLabel}
              className="flex items-center gap-2 px-3.5 h-11 rounded-full cosmos-btn-dark text-xs font-semibold transition-opacity shrink-0"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{labels.bagLabel}</span>
              <span className="w-5 h-5 rounded-full bg-white text-neutral-950 flex items-center justify-center text-[10px] font-bold tabular-nums">
                {cartCount}
              </span>
            </button>
          </div>
        </div>

        {searchOpen && (
          <div className="border-t cosmos-surface-card px-4 py-3">
            <div className="max-w-xl mx-auto flex items-center gap-2 bg-white border cosmos-border rounded-full px-4 h-11">
              <Search className="w-4 h-4 text-neutral-400 shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  scrollToCatalog();
                }}
                placeholder={labels.searchPlaceholder}
                className="w-full text-xs outline-none bg-transparent"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label={labels.closeAria}
                  className="text-neutral-400 hover:text-neutral-950 p-1"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      <section className="cosmos-surface-card border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-20 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div className="space-y-5">
            <span className="inline-block px-3 py-1 rounded-full cosmos-btn-dark text-[10px] font-bold tracking-[0.2em] uppercase">
              {labels.heroBadge}
            </span>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.06]">
              {labels.heroTitle}
            </h1>
            <p className="text-sm sm:text-base text-neutral-600 max-w-lg leading-relaxed">
              {labels.heroBody}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => handleSelectCollection("FALL/WINTER 2027")}
                className="h-11 px-6 rounded-full cosmos-btn-dark text-xs font-semibold tracking-wide transition-opacity inline-flex items-center gap-2"
              >
                <span>{labels.heroCta}</span>
                <ArrowRight className={isRTL ? "w-3.5 h-3.5 rotate-180" : "w-3.5 h-3.5"} />
              </button>
              <button
                type="button"
                onClick={() => {
                  const el = document.getElementById("cosmos-size-strip");
                  if (el) el.scrollIntoView({ behavior: "smooth" });
                }}
                className="h-11 px-6 rounded-full bg-white border cosmos-border text-neutral-950 text-xs font-semibold hover:border-neutral-950 transition-colors"
              >
                {labels.heroSizeCta}
              </button>
            </div>
          </div>

          <div className="relative flex items-center justify-center">
            <div className="w-full max-w-md aspect-[4/3] rounded-3xl bg-white border cosmos-border p-6 sm:p-10 flex items-center justify-center">
              <ShoeIllustration
                type={COSMOS_HERO_SHOE.type}
                upperHex={COSMOS_HERO_SHOE.color}
                sole={COSMOS_HERO_SHOE.sole}
                accent={COSMOS_HERO_SHOE.accent}
                alt={labels.heroTitle}
                className="w-full h-full"
              />
            </div>
            <div className="absolute -bottom-3 start-2 sm:start-6 bg-white border cosmos-border rounded-2xl px-4 py-2.5 shadow-sm">
              <p className="text-[10px] uppercase tracking-wider text-neutral-500">
                {labels.heroMaterial}
              </p>
              <p className="text-sm font-bold tabular-nums" dir="ltr">
                {formatCosmosDA(COSMOS_HERO_SHOE.price)}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="cosmos-size-strip" className="border-b cosmos-border bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row sm:items-center gap-4">
          <span className="text-xs font-bold uppercase tracking-[0.16em] text-neutral-500 shrink-0">
            {labels.sizeStripLabel}
          </span>
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {COSMOS_ALL_SIZES.map((sz) => {
              const active = selectedSize === sz;
              const display = sz === COSMOS_ALL_SIZE_KEY ? labels.sizeAll : String(sz);
              return (
                <button
                  key={String(sz)}
                  type="button"
                  onClick={() => handleSelectSizeFilter(sz)}
                  className={
                    active
                      ? "px-3.5 min-h-[44px] sm:min-h-[36px] rounded-full text-xs font-semibold border transition-colors shrink-0 cosmos-btn-dark border-neutral-950"
                      : "px-3.5 min-h-[44px] sm:min-h-[36px] rounded-full text-xs font-semibold border transition-colors shrink-0 cosmos-surface-card text-neutral-950 hover:border-neutral-950"
                  }
                >
                  {display}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              {labels.collectionsTitle}
            </h2>
            <p className="text-sm text-neutral-500 mt-1">{labels.collectionsSub}</p>
          </div>
          {selectedCollection !== COSMOS_ALL_SIZE_KEY && (
            <button
              type="button"
              onClick={() => setSelectedCollection(COSMOS_ALL_SIZE_KEY)}
              className="text-xs font-semibold underline underline-offset-4 text-neutral-600 hover:text-neutral-950 min-h-[44px] sm:min-h-0"
            >
              {labels.collectionsReset}
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
          {COSMOS_COLLECTIONS.map((col) => {
            const active = selectedCollection === col.id;
            return (
              <button
                key={col.id}
                type="button"
                onClick={() => handleSelectCollection(col.id)}
                style={cosmosCollectionStyle(col)}
                className={
                  active
                    ? "group rounded-2xl p-4 text-start flex flex-col justify-between h-36 border transition-all hover:-translate-y-0.5 ring-2 ring-neutral-950 ring-offset-2 border-transparent"
                    : "group rounded-2xl p-4 text-start flex flex-col justify-between h-36 border transition-all hover:-translate-y-0.5 cosmos-border"
                }
              >
                <div className="h-16 w-full flex items-center justify-center opacity-90 group-hover:scale-105 transition-transform">
                  <ShoeIllustration
                    type={col.type}
                    upperHex={col.isDark ? COSMOS_SVG_TOKENS.colDarkPrimary : COSMOS_SVG_TOKENS.colLightPrimary}
                    sole={col.isDark ? COSMOS_SVG_TOKENS.colDarkSole : COSMOS_SVG_TOKENS.colLightSole}
                    accent={col.isDark ? COSMOS_SVG_TOKENS.colDarkAccent : COSMOS_SVG_TOKENS.colLightAccent}
                    alt={col.label}
                    className="h-16 w-auto"
                  />
                </div>
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[11px] font-bold tracking-wider uppercase truncate">
                    {col.label}
                  </span>
                  <ChevronRight className={isRTL ? "w-3.5 h-3.5 opacity-60 shrink-0 rotate-180" : "w-3.5 h-3.5 opacity-60 shrink-0"} />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <section id="cosmos-catalog" className="max-w-7xl mx-auto px-4 sm:px-6 pb-16 scroll-mt-20">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b cosmos-border pb-4 mb-8">
          <div className="flex items-center gap-3">
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
              {selectedCollection === COSMOS_ALL_SIZE_KEY
                ? labels.catalogAllTitle
                : selectedCollection}
            </h2>
            <span className="px-2.5 py-0.5 rounded-full cosmos-surface-card border text-xs font-semibold tabular-nums">
              {filteredProducts.length}
            </span>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <SlidersHorizontal className="w-3.5 h-3.5 text-neutral-500" />
            {hasFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="px-3 min-h-[36px] rounded-full cosmos-btn-dark font-medium"
              >
                {labels.resetFilters}
              </button>
            )}
          </div>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="py-16 text-center cosmos-surface-card rounded-3xl border">
            <p className="text-sm text-neutral-600 mb-3">{labels.noResults}</p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="px-5 h-11 rounded-full cosmos-btn-dark text-xs font-semibold"
            >
              {labels.viewAllCatalog}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filteredProducts.map((product) => {
              const copy = labels.products[product.id];
              const activeColorIdx = cardColors[product.id] ?? 0;
              const activeColor = product.colors[activeColorIdx] ?? product.colors[0];
              const activeSize = cardSizes[product.id] ?? product.sizes[0];
              const discount = product.oldPrice ? product.oldPrice - product.price : 0;

              return (
                <article
                  key={product.id}
                  className="bg-white border cosmos-border rounded-3xl p-4 flex flex-col justify-between hover:border-neutral-400 transition-colors"
                >
                  <div>
                    <button
                      type="button"
                      onClick={() => setQuickViewProduct(product)}
                      className="relative w-full aspect-[4/3] rounded-2xl cosmos-surface-card p-4 mb-4 flex items-center justify-center group overflow-hidden"
                    >
                      {discount > 0 && (
                        <span
                          dir="ltr"
                          className="absolute top-3 start-3 px-2.5 py-1 rounded-full cosmos-sale-badge text-[10px] font-bold tracking-wide tabular-nums"
                        >
                          {formatCosmosDiscount(discount)}
                        </span>
                      )}
                      <ShoeIllustration
                        type={product.type}
                        upperHex={activeColor.hex}
                        sole={activeColor.sole}
                        accent={activeColor.accent}
                        alt={product.name}
                        className="w-full h-full group-hover:scale-105 transition-transform duration-300"
                      />
                    </button>

                    <div className="space-y-0.5 mb-3">
                      <button
                        type="button"
                        onClick={() => setQuickViewProduct(product)}
                        className="text-start text-base font-bold hover:underline"
                      >
                        {product.name}
                      </button>
                      <p className="text-xs text-neutral-500">{copy?.subtitle ?? ""}</p>
                    </div>

                    <div className="flex items-baseline gap-2 mb-3" dir="ltr">
                      <span className="text-sm font-extrabold tabular-nums">
                        {formatCosmosDA(product.price)}
                      </span>
                      {product.oldPrice && (
                        <span className="text-xs text-neutral-400 line-through tabular-nums">
                          {formatCosmosDA(product.oldPrice)}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {product.colors.map((c, idx) => (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => setCardColors((prev) => ({ ...prev, [product.id]: idx }))}
                            title={c.name}
                            aria-label={c.name}
                            className={
                              activeColorIdx === idx
                                ? "w-7 h-7 rounded-full p-0.5 border transition-transform border-neutral-950 scale-110"
                                : "w-7 h-7 rounded-full p-0.5 border transition-transform border-transparent"
                            }
                          >
                            <span
                              className="block w-full h-full rounded-full border border-black/15"
                              style={cosmosSwatchStyle(c.hex)}
                            />
                          </button>
                        ))}
                      </div>
                      <span className="text-[11px] text-neutral-500 font-medium">
                        {activeColor.name}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-1.5 mb-4">
                      {product.sizes.map((sz) => (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => setCardSizes((prev) => ({ ...prev, [product.id]: sz }))}
                          className={
                            activeSize === sz
                              ? "min-w-[36px] min-h-[36px] sm:min-h-[30px] px-2 rounded-lg text-[11px] font-semibold border transition-colors cosmos-btn-dark border-neutral-950"
                              : "min-w-[36px] min-h-[36px] sm:min-h-[30px] px-2 rounded-lg text-[11px] font-semibold border transition-colors bg-white text-neutral-950 cosmos-border hover:border-neutral-950"
                          }
                        >
                          {sz}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => addToCart(product, activeColorIdx, activeSize)}
                    className="w-full h-11 rounded-full cosmos-btn-dark text-xs font-semibold transition-opacity"
                  >
                    {labels.orderNow}
                  </button>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <section className="cosmos-spotlight border-y">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div className="space-y-4">
            <span className="text-[11px] font-bold tracking-[0.24em] uppercase cosmos-accent-text">
              {labels.spotlightKicker}
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
              {labels.spotlightTitle}
            </h2>
            <p className="text-sm text-neutral-700 max-w-md leading-relaxed">
              {labels.spotlightBody}
            </p>
            <button
              type="button"
              onClick={() => handleSelectCollection("Pour Elle")}
              className="h-11 px-6 rounded-full cosmos-btn-dark text-xs font-semibold transition-opacity inline-flex items-center gap-2"
            >
              <span>{labels.spotlightCta}</span>
              <ArrowRight className={isRTL ? "w-3.5 h-3.5 rotate-180" : "w-3.5 h-3.5"} />
            </button>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {COSMOS_SPOTLIGHT_SHOES.map((shoe) => (
              <div
                key={shoe.id}
                className="bg-white/85 rounded-3xl p-5 border cosmos-border flex flex-col items-center"
              >
                <ShoeIllustration
                  type={shoe.type}
                  upperHex={shoe.color}
                  sole={shoe.sole}
                  accent={shoe.accent}
                  alt={shoe.name}
                  className="h-32 w-full"
                />
                <span className="text-xs font-bold mt-2">{shoe.name}</span>
                <span className="text-[11px] text-neutral-500 tabular-nums" dir="ltr">
                  {formatCosmosDA(shoe.price)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { num: "01", title: labels.pillar1Title, desc: labels.pillar1Desc, icon: Truck },
            { num: "02", title: labels.pillar2Title, desc: labels.pillar2Desc, icon: RotateCcw },
            { num: "03", title: labels.pillar3Title, desc: labels.pillar3Desc, icon: Banknote },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.num}
                className="cosmos-surface-card border rounded-3xl p-6 flex items-start gap-4"
              >
                <div className="w-11 h-11 rounded-2xl bg-white border cosmos-border flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5 text-neutral-950" />
                </div>
                <div>
                  <span className="text-[10px] font-bold tracking-widest text-neutral-400">
                    {item.num}
                  </span>
                  <h3 className="text-base font-bold mt-0.5">{item.title}</h3>
                  <p className="text-xs text-neutral-600 mt-1">{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
        <div className="mt-8 text-center">
          <button
            type="button"
            onClick={() => {
              setClaimSent(false);
              setClaimOpen(true);
            }}
            className="h-11 px-6 rounded-full border border-neutral-950 text-xs font-semibold hover:bg-neutral-950 hover:text-white transition-colors"
          >
            {labels.claimCta}
          </button>
        </div>
      </section>

      <div className="cosmos-btn-dark py-3.5 overflow-hidden">
        <div className="cosmos-animate-marquee text-xs font-semibold tracking-[0.22em] uppercase whitespace-nowrap">
          {Array.from({ length: 8 }).map((_, idx) => (
            <span key={idx} className="mx-8">
              {labels.marqueeText}
            </span>
          ))}
        </div>
      </div>

      <footer className="cosmos-surface-card border-t py-10 px-4 sm:px-6 text-center text-xs text-neutral-500">
        <p className="font-bold tracking-[0.24em] text-neutral-950 mb-1">
          {labels.footerTitle}
        </p>
        <p>{labels.footerCopy}</p>
      </footer>

      {quickViewProduct && (() => {
        const qColorIdx = cardColors[quickViewProduct.id] ?? 0;
        const qColor = quickViewProduct.colors[qColorIdx] ?? quickViewProduct.colors[0];
        const qSize = cardSizes[quickViewProduct.id] ?? quickViewProduct.sizes[0];
        const qCopy = labels.products[quickViewProduct.id];

        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
              onClick={() => setQuickViewProduct(null)}
              className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            />
            <div className="relative bg-white rounded-3xl border cosmos-border w-full max-w-2xl p-6 sm:p-8 grid grid-cols-1 sm:grid-cols-2 gap-6 max-h-[92vh] overflow-y-auto">
              <button
                type="button"
                onClick={() => setQuickViewProduct(null)}
                aria-label={labels.closeAria}
                className="absolute top-3 end-3 w-11 h-11 rounded-full hover:bg-neutral-100 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="cosmos-surface-card rounded-2xl p-6 flex items-center justify-center">
                <ShoeIllustration
                  type={quickViewProduct.type}
                  upperHex={qColor.hex}
                  sole={qColor.sole}
                  accent={qColor.accent}
                  alt={quickViewProduct.name}
                  className="w-full h-52"
                />
              </div>

              <div className="flex flex-col justify-between space-y-4">
                <div>
                  <h3 className="text-2xl font-bold">{quickViewProduct.name}</h3>
                  <p className="text-xs text-neutral-500 mt-0.5">{qCopy?.subtitle ?? ""}</p>
                  <p className="text-lg font-extrabold mt-3 tabular-nums" dir="ltr">
                    {formatCosmosDA(quickViewProduct.price)}
                  </p>
                  <p className="text-xs text-neutral-600 mt-3 leading-relaxed">
                    {qCopy?.material ?? ""}
                  </p>

                  <div className="mt-4">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-500 mb-2">
                      {labels.quickViewSize}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {quickViewProduct.sizes.map((sz) => {
                        const active = qSize === sz;
                        return (
                          <button
                            key={sz}
                            type="button"
                            onClick={() =>
                              setCardSizes((prev) => ({ ...prev, [quickViewProduct.id]: sz }))
                            }
                            className={
                              active
                                ? "min-w-[40px] min-h-[38px] rounded-lg text-xs font-semibold border cosmos-btn-dark border-neutral-950"
                                : "min-w-[40px] min-h-[38px] rounded-lg text-xs font-semibold border cosmos-border hover:border-neutral-950"
                            }
                          >
                            {sz}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <ProductActionButtons
                  locale={isRTL ? "ar" : "fr"}
                  addLabel={labels.addToCart}
                  onAddToCart={(qty) => {
                    for (let i = 0; i < qty; i += 1) {
                      addToCart(quickViewProduct, qColorIdx, qSize);
                    }
                  }}
                  onOrderNow={(qty) => {
                    const item = {
                      productId: quickViewProduct.id,
                      title: quickViewProduct.name,
                      variant: `${qColor?.name ?? ""} / ${qSize}`,
                      unitPriceDzd: Math.round(quickViewProduct.price),
                      qty,
                    };
                    setQuickViewProduct(null);
                    triggerPartixQuickOrder([item]);
                  }}
                />
              </div>
            </div>
          </div>
        );
      })()}

      {cartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            onClick={() => setCartOpen(false)}
            className="absolute inset-0 bg-black/45 backdrop-blur-sm"
          />
          <div className="relative w-full max-w-md bg-white h-full p-6 flex flex-col border-s cosmos-border">
            <div className="flex items-center justify-between border-b cosmos-border pb-4">
              <h3 className="text-lg font-bold tabular-nums">
                {labels.bagLabel} ({cartCount})
              </h3>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                aria-label={labels.closeAria}
                className="w-11 h-11 rounded-full hover:bg-neutral-100 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto py-4 space-y-4">
              {cart.length === 0 ? (
                <p className="text-xs text-neutral-500 py-8 text-center">{labels.bagEmpty}</p>
              ) : (
                cart.map((item) => (
                  <div
                    key={item.key}
                    className="flex items-start justify-between gap-3 border-b cosmos-border pb-4"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-20 h-16 rounded-xl cosmos-surface-card p-1.5 shrink-0">
                        <ShoeIllustration
                          type={item.type}
                          upperHex={item.color.hex}
                          sole={item.color.sole}
                          accent={item.color.accent}
                          alt={item.name}
                          className="w-full h-full"
                        />
                      </div>
                      <div className="space-y-0.5">
                        <p className="text-xs font-bold">{item.name}</p>
                        <p className="text-[11px] text-neutral-500">
                          {item.color.name} · {labels.sizePrefix} {item.size}
                        </p>
                        <div className="flex items-center gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.key, -1)}
                            aria-label="-"
                            className="w-8 h-8 rounded-full border cosmos-border flex items-center justify-center hover:border-neutral-950"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="text-xs font-semibold tabular-nums w-4 text-center">
                            {item.qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.key, 1)}
                            aria-label="+"
                            className="w-8 h-8 rounded-full border cosmos-border flex items-center justify-center hover:border-neutral-950"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                    <div className="text-end space-y-2">
                      <p className="text-xs font-bold tabular-nums" dir="ltr">
                        {formatCosmosDA(item.price * item.qty)}
                      </p>
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.key, -item.qty)}
                        aria-label={labels.removeAria}
                        className="text-neutral-400 hover:text-red-700 p-1"
                      >
                        <Trash2 className="w-3.5 h-3.5 inline" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {cart.length > 0 && (
              <div className="border-t cosmos-border pt-4 space-y-3">
                <div className="flex justify-between text-sm font-bold">
                  <span className="text-neutral-600">{labels.subtotal}</span>
                  <span className="tabular-nums" dir="ltr">
                    {formatCosmosDA(subtotal)}
                  </span>
                </div>
                <p className="text-[11px] text-neutral-500">{labels.singleFeeNote}</p>
                <button
                  type="button"
                  onClick={() => {
                    setCartOpen(false);
                    setConfirmedOrder(null);
                    setCheckoutOpen(true);
                  }}
                  className="w-full h-11 rounded-full cosmos-btn-dark text-xs font-semibold transition-opacity"
                >
                  {labels.proceedCod}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {checkoutOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setCheckoutOpen(false)}
            className="absolute inset-0 bg-black/55 backdrop-blur-sm"
          />
          <div className="relative bg-white rounded-3xl border cosmos-border w-full max-w-lg p-6 sm:p-8 max-h-[92vh] overflow-y-auto">
            <button
              type="button"
              onClick={() => setCheckoutOpen(false)}
              aria-label={labels.closeAria}
              className="absolute top-3 end-3 w-11 h-11 rounded-full hover:bg-neutral-100 flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>

            {confirmedOrder ? (
              <div className="text-center py-6 space-y-4">
                <div className="w-12 h-12 rounded-full cosmos-btn-dark mx-auto flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h3 className="text-2xl font-bold">{labels.orderConfirmed}</h3>
                <p className="text-xs text-neutral-600">
                  {labels.orderTrackingLabel}{" "}
                  <span className="font-bold text-neutral-950" dir="ltr">
                    {confirmedOrder.id}
                  </span>
                </p>
                <p className="text-xs text-neutral-500 max-w-xs mx-auto leading-relaxed">
                  {labels.orderContactPre}{" "}
                  <strong dir="ltr">{confirmedOrder.phone}</strong>{" "}
                  {labels.orderContactMid} {confirmedOrder.wilaya}.
                </p>
                <div className="cosmos-surface-card rounded-2xl p-4 text-xs font-semibold tabular-nums">
                  {labels.orderTotalPayable}{" "}
                  <span dir="ltr">{formatCosmosDA(confirmedOrder.total)}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setCheckoutOpen(false)}
                  className="px-6 h-11 rounded-full cosmos-btn-dark text-xs font-semibold"
                >
                  {labels.continueShopping}
                </button>
              </div>
            ) : (
              <form onSubmit={handlePlaceOrder} className="space-y-4">
                <div>
                  <h3 className="text-xl font-bold">{labels.checkoutTitle}</h3>
                  <p className="text-xs text-neutral-500">{labels.checkoutSub}</p>
                </div>

                <input
                  required
                  value={orderForm.fullName}
                  onChange={(e) => setOrderForm((f) => ({ ...f, fullName: e.target.value }))}
                  placeholder={labels.fullNamePlaceholder}
                  className="w-full h-11 px-3.5 rounded-xl border cosmos-border text-xs outline-none focus:border-neutral-950"
                />
                <input
                  required
                  type="tel"
                  dir="ltr"
                  value={orderForm.phone}
                  onChange={(e) => setOrderForm((f) => ({ ...f, phone: e.target.value }))}
                  placeholder={labels.phonePlaceholder}
                  className="w-full h-11 px-3.5 rounded-xl border cosmos-border text-xs outline-none focus:border-neutral-950"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <select
                    value={orderForm.wilaya}
                    onChange={(e) => setOrderForm((f) => ({ ...f, wilaya: e.target.value }))}
                    className="h-11 px-3 rounded-xl border cosmos-border text-xs outline-none focus:border-neutral-950 bg-white"
                  >
                    {COSMOS_WILAYAS.map((w) => (
                      <option key={w.name} value={w.name}>
                        {w.name}
                      </option>
                    ))}
                  </select>
                  <input
                    required
                    value={orderForm.commune}
                    onChange={(e) => setOrderForm((f) => ({ ...f, commune: e.target.value }))}
                    placeholder={labels.communePlaceholder}
                    className="h-11 px-3.5 rounded-xl border cosmos-border text-xs outline-none focus:border-neutral-950"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setOrderForm((f) => ({ ...f, deliveryMode: "domicile" }))}
                    className={
                      orderForm.deliveryMode === "domicile"
                        ? "p-3 min-h-[56px] rounded-xl border text-start text-xs border-neutral-950 cosmos-surface-card font-bold"
                        : "p-3 min-h-[56px] rounded-xl border text-start text-xs cosmos-border"
                    }
                  >
                    <p>{labels.homeDelivery}</p>
                    <p className="text-[11px] text-neutral-500 font-normal mt-0.5 tabular-nums" dir="ltr">
                      {formatCosmosDA(activeWilaya.domicile)}
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setOrderForm((f) => ({ ...f, deliveryMode: "stopdesk" }))}
                    className={
                      orderForm.deliveryMode === "stopdesk"
                        ? "p-3 min-h-[56px] rounded-xl border text-start text-xs border-neutral-950 cosmos-surface-card font-bold"
                        : "p-3 min-h-[56px] rounded-xl border text-start text-xs cosmos-border"
                    }
                  >
                    <p>{labels.stopDeskDelivery}</p>
                    <p className="text-[11px] text-neutral-500 font-normal mt-0.5 tabular-nums" dir="ltr">
                      {formatCosmosDA(activeWilaya.stopdesk)}
                    </p>
                  </button>
                </div>

                <div className="cosmos-surface-card rounded-2xl p-4 space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-neutral-600">
                      {labels.subtotalItemsPre} ({cartCount} {labels.subtotalItemsPost})
                    </span>
                    <span className="tabular-nums font-semibold" dir="ltr">
                      {formatCosmosDA(subtotal)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-600">
                      {labels.deliveryLabel} ({activeWilaya.name})
                    </span>
                    <span className="tabular-nums font-semibold" dir="ltr">
                      {formatCosmosDA(deliveryFee)}
                    </span>
                  </div>
                  <div className="flex justify-between pt-2 border-t cosmos-border text-sm font-extrabold">
                    <span>{labels.totalPayLabel}</span>
                    <span className="tabular-nums" dir="ltr">
                      {formatCosmosDA(grandTotal)}
                    </span>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full h-11 rounded-full cosmos-btn-dark text-xs font-semibold transition-opacity"
                >
                  {labels.confirmOrder}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {trackingOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setTrackingOpen(false)}
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
          />
          <div className="relative bg-white rounded-3xl border cosmos-border w-full max-w-md p-6 sm:p-8 space-y-5">
            <button
              type="button"
              onClick={() => setTrackingOpen(false)}
              aria-label={labels.closeAria}
              className="absolute top-3 end-3 w-11 h-11 rounded-full hover:bg-neutral-100 flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
            <div>
              <h3 className="text-xl font-bold">{labels.trackTitle}</h3>
              <p className="text-xs text-neutral-500 mt-0.5">{labels.trackSub}</p>
            </div>
            <form onSubmit={handleTrackOrder} className="flex gap-2">
              <input
                dir="ltr"
                value={trackingCode}
                onChange={(e) => setTrackingCode(e.target.value)}
                placeholder={labels.trackPlaceholder}
                className="flex-1 h-11 px-3.5 rounded-full border cosmos-border text-xs outline-none focus:border-neutral-950"
              />
              <button
                type="submit"
                className="px-5 h-11 rounded-full cosmos-btn-dark text-xs font-semibold shrink-0"
              >
                {labels.trackSubmit}
              </button>
            </form>
            {trackedResult && (
              <div className="cosmos-surface-card rounded-2xl p-4 space-y-3">
                <div className="flex justify-between text-xs gap-2">
                  <span className="font-bold" dir="ltr">
                    {trackedResult.code}
                  </span>
                  <span className="text-neutral-500">{labels.trackEta}</span>
                </div>
                <div className="space-y-2 text-xs">
                  {labels.trackSteps.map((step, idx) => (
                    <div key={step} className="flex items-center gap-2.5">
                      <span
                        className={
                          idx <= trackedResult.step
                            ? "w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold cosmos-btn-dark"
                            : "w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold bg-white border cosmos-border text-neutral-400"
                        }
                      >
                        {idx <= trackedResult.step ? <Check className="w-3 h-3" /> : idx + 1}
                      </span>
                      <span className={idx <= trackedResult.step ? "font-semibold" : "text-neutral-400"}>
                        {step}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {claimOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setClaimOpen(false)}
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
          />
          <div className="relative bg-white rounded-3xl border cosmos-border w-full max-w-md p-6 sm:p-8 space-y-4">
            <button
              type="button"
              onClick={() => setClaimOpen(false)}
              aria-label={labels.closeAria}
              className="absolute top-3 end-3 w-11 h-11 rounded-full hover:bg-neutral-100 flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
            {claimSent ? (
              <div className="text-center py-6 space-y-3">
                <CheckCircle2 className="w-10 h-10 text-neutral-950 mx-auto" />
                <h3 className="text-lg font-bold">{labels.claimSentTitle}</h3>
                <p className="text-xs text-neutral-500">{labels.claimSentBody}</p>
              </div>
            ) : (
              <form
                onSubmit={(e: React.SyntheticEvent<HTMLFormElement>) => {
                  e.preventDefault();
                  setClaimSent(true);
                }}
                className="space-y-3"
              >
                <h3 className="text-lg font-bold">{labels.claimTitle}</h3>
                <input
                  required
                  placeholder={labels.claimOrderPlaceholder}
                  className="w-full h-11 px-3.5 rounded-xl border cosmos-border text-xs outline-none focus:border-neutral-950"
                />
                <input
                  required
                  type="tel"
                  dir="ltr"
                  placeholder={labels.claimPhonePlaceholder}
                  className="w-full h-11 px-3.5 rounded-xl border cosmos-border text-xs outline-none focus:border-neutral-950"
                />
                <textarea
                  required
                  rows={3}
                  placeholder={labels.claimDescPlaceholder}
                  className="w-full p-3 rounded-xl border cosmos-border text-xs outline-none focus:border-neutral-950"
                />
                <button
                  type="submit"
                  className="w-full h-11 rounded-full cosmos-btn-dark text-xs font-semibold"
                >
                  {labels.claimSubmit}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
