import React, { useEffect, useMemo, useState } from "react";
import ProductActionButtons from "@/theme/components/checkout/ProductActionButtons";
import { triggerPartixQuickOrder } from "@/theme/components/checkout/PartixCheckoutProvider";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Gift,
  Heart,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import {
  MAISON_DOR_CATEGORIES,
  MAISON_DOR_HERO_FLACON,
  MAISON_DOR_PRODUCTS,
  MAISON_DOR_SAMPLE_KEYS,
  MAISON_DOR_SVG,
  MAISON_DOR_TRUNK_FLACON,
  buildMaisonDorFlaconId,
  formatMaisonDorCurrencyToggle,
  formatMaisonDorPrice,
  getMaisonDorPrice,
  loadMaisonDorCart,
  loadMaisonDorFavs,
  maisonDorGradId,
  maisonDorUrlRef,
  saveMaisonDorCart,
  saveMaisonDorFavs,
  type MaisonDorBottleType,
  type MaisonDorCartItem,
  type MaisonDorCategoryKey,
  type MaisonDorCurrency,
  type MaisonDorProductSpec,
  type MaisonDorSampleKey,
} from "@/theme/showcases/maison-dor-data";

export interface MaisonDorProductCopy {
  subtitle: string;
  description: string;
  noteTop: string;
  noteHeart: string;
  noteBase: string;
}

export interface MaisonDorSvgLabels {
  jadore: string;
  miss: string;
  parfum: string;
  sauvage: string;
  elixir: string;
  dior: string;
  homme: string;
  collection: string;
  privee: string;
  mo: string;
  delice: string;
  bougie: string;
}

export interface MaisonDorLabels {
  announcement: string;
  brand: string;
  tagline: string;
  categories: Record<MaisonDorCategoryKey, string>;
  giftsBarLabel: string;
  badges: Record<"limited" | "exclusive", string>;
  searchAria: string;
  searchPlaceholder: string;
  favAria: string;
  bagAria: string;
  closeAria: string;
  removeAria: string;
  heroKicker: string;
  heroTitleLine1: string;
  heroTitleLine2: string;
  heroBody: string;
  heroCtaPrimary: string;
  heroCtaSecondary: string;
  sectionKicker: string;
  sectionTitle: string;
  intensity: string;
  addToBag: string;
  addShort: string;
  artKicker: string;
  artTitle: string;
  artBody: string;
  artPerks: [string, string, string];
  artCta: string;
  footerDesc: string;
  footerHouse: string;
  footerNovelties: string;
  footerArt: string;
  footerBag: string;
  newsletterTitle: string;
  newsletterPlaceholder: string;
  newsletterSubmit: string;
  newsletterDone: string;
  footerCopy: string;
  noteTop: string;
  noteHeart: string;
  noteBase: string;
  engravingLabel: string;
  engravingPlaceholder: string;
  engravingPrefix: string;
  favTitle: string;
  favEmpty: string;
  bagTitle: string;
  bagEmpty: string;
  samplesTitle: string;
  samples: Record<MaisonDorSampleKey, string>;
  subtotal: string;
  proceedCheckout: string;
  checkoutTitle: string;
  checkoutTotalPrefix: string;
  checkoutFreeShip: string;
  checkoutConfirmBtn: string;
  orderThanks: string;
  orderBody: string;
  backToShop: string;
  products: Record<string, MaisonDorProductCopy>;
  svg: MaisonDorSvgLabels;
}

interface Props {
  isRTL: boolean;
  labels: MaisonDorLabels;
}

interface FlaconProps {
  type: MaisonDorBottleType;
  liquidHex: string;
  alt: string;
  svgLabels: MaisonDorSvgLabels;
  className?: string;
}

function FlaconSVG({ type, liquidHex, alt, svgLabels, className = "w-40 h-52" }: FlaconProps) {
  const safeId = buildMaisonDorFlaconId(type, liquidHex);
  const glassId = maisonDorGradId("glass", safeId);
  const goldId = maisonDorGradId("gold", safeId);
  const glowId = maisonDorGradId("glow", safeId);
  const glassRef = maisonDorUrlRef(glassId);
  const goldRef = maisonDorUrlRef(goldId);
  const glowRef = maisonDorUrlRef(glowId);

  return (
    <svg viewBox="0 0 200 260" className={className} role="img" aria-label={alt}>
      <defs>
        <linearGradient id={glassId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={MAISON_DOR_SVG.white} stopOpacity="0.65" />
          <stop offset="22%" stopColor={MAISON_DOR_SVG.white} stopOpacity="0.1" />
          <stop offset="80%" stopColor={MAISON_DOR_SVG.white} stopOpacity="0.05" />
          <stop offset="100%" stopColor={MAISON_DOR_SVG.white} stopOpacity="0.45" />
        </linearGradient>
        <linearGradient id={goldId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={MAISON_DOR_SVG.goldLight} />
          <stop offset="50%" stopColor={MAISON_DOR_SVG.gold} />
          <stop offset="100%" stopColor={MAISON_DOR_SVG.goldDark} />
        </linearGradient>
        <radialGradient id={glowId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={liquidHex} stopOpacity="0.28" />
          <stop offset="100%" stopColor={liquidHex} stopOpacity="0" />
        </radialGradient>
      </defs>

      <ellipse cx="100" cy="236" rx="58" ry="8" fill={MAISON_DOR_SVG.obsidian} fillOpacity="0.1" />
      <ellipse cx="100" cy="145" rx="70" ry="70" fill={glowRef} />

      {type === "amphora" && (
        <g>
          <circle cx="100" cy="40" r="10" fill={goldRef} />
          <rect x="91" y="50" width="18" height="46" rx="4" fill={goldRef} />
          {MAISON_DOR_SVG.amphoraRings.map((y) => (
            <line
              key={y}
              x1="87"
              y1={y}
              x2="113"
              y2={y}
              stroke={MAISON_DOR_SVG.ringGold}
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          ))}
          <path
            d={MAISON_DOR_SVG.amphoraPath}
            fill={liquidHex}
            fillOpacity="0.88"
            stroke={MAISON_DOR_SVG.gold}
            strokeWidth="1.2"
          />
          <path d={MAISON_DOR_SVG.amphoraPath} fill={glassRef} />
          <rect
            x="74"
            y="148"
            width="52"
            height="24"
            rx="2"
            fill={MAISON_DOR_SVG.ivory}
            fillOpacity="0.92"
            stroke={MAISON_DOR_SVG.borderLight}
          />
          <text
            x="100"
            y="163"
            textAnchor="middle"
            fontSize="6.5"
            fontFamily="serif"
            fill={MAISON_DOR_SVG.obsidian}
            letterSpacing="1.6"
          >
            {svgLabels.jadore}
          </text>
        </g>
      )}

      {type === "bow" && (
        <g>
          <rect
            x="82"
            y="42"
            width="36"
            height="36"
            rx="3"
            fill={MAISON_DOR_SVG.white}
            fillOpacity="0.7"
            stroke={MAISON_DOR_SVG.bowGrey}
          />
          <path d={MAISON_DOR_SVG.bowLeft} fill={MAISON_DOR_SVG.bowGrey} stroke={MAISON_DOR_SVG.bowStroke} />
          <path d={MAISON_DOR_SVG.bowRight} fill={MAISON_DOR_SVG.bowGrey} stroke={MAISON_DOR_SVG.bowStroke} />
          <rect x="94" y="81" width="12" height="14" rx="2" fill={MAISON_DOR_SVG.gold} />
          <rect
            x="52"
            y="96"
            width="96"
            height="128"
            rx="4"
            fill={MAISON_DOR_SVG.ivory}
            stroke={MAISON_DOR_SVG.borderMid}
            strokeWidth="1.5"
          />
          <rect x="57" y="106" width="86" height="112" rx="2" fill={liquidHex} fillOpacity="0.78" />
          <rect x="52" y="96" width="96" height="128" rx="4" fill={glassRef} />
          <rect
            x="68"
            y="138"
            width="64"
            height="44"
            fill={MAISON_DOR_SVG.white}
            stroke={MAISON_DOR_SVG.borderLight}
          />
          <text
            x="100"
            y="157"
            textAnchor="middle"
            fontSize="6.5"
            fontFamily="serif"
            fill={MAISON_DOR_SVG.obsidian}
            letterSpacing="1.4"
          >
            {svgLabels.miss}
          </text>
          <text
            x="100"
            y="169"
            textAnchor="middle"
            fontSize="4.8"
            fontFamily="sans-serif"
            fill={MAISON_DOR_SVG.taupe}
            letterSpacing="1.2"
          >
            {svgLabels.parfum}
          </text>
        </g>
      )}

      {type === "obsidian" && (
        <g>
          <rect x="80" y="42" width="40" height="42" rx="2" fill={MAISON_DOR_SVG.obsidian} />
          <line x1="80" y1="78" x2="120" y2="78" stroke={MAISON_DOR_SVG.gold} strokeWidth="1.2" />
          <rect
            x="58"
            y="84"
            width="84"
            height="140"
            rx="18"
            fill={liquidHex}
            stroke={MAISON_DOR_SVG.obsidian}
            strokeWidth="1.2"
          />
          <rect x="58" y="84" width="84" height="140" rx="18" fill={glassRef} />
          <rect
            x="66"
            y="132"
            width="68"
            height="46"
            rx="2"
            fill={MAISON_DOR_SVG.obsidian}
            fillOpacity="0.88"
            stroke={MAISON_DOR_SVG.gold}
            strokeWidth="0.6"
          />
          <text
            x="100"
            y="152"
            textAnchor="middle"
            fontSize="7"
            fontFamily="serif"
            fill={MAISON_DOR_SVG.white}
            letterSpacing="2"
          >
            {svgLabels.sauvage}
          </text>
          <text
            x="100"
            y="165"
            textAnchor="middle"
            fontSize="5.2"
            fontFamily="sans-serif"
            fill={MAISON_DOR_SVG.gold}
            letterSpacing="1.8"
          >
            {svgLabels.elixir}
          </text>
        </g>
      )}

      {type === "monolith" && (
        <g>
          <rect x="78" y="40" width="44" height="44" rx="2" fill={MAISON_DOR_SVG.obsidian} />
          <rect
            x="54"
            y="84"
            width="92"
            height="140"
            rx="3"
            fill={MAISON_DOR_SVG.ivory}
            stroke={MAISON_DOR_SVG.borderHeavy}
            strokeWidth="1.4"
          />
          <rect x="64" y="96" width="72" height="114" rx="2" fill={liquidHex} fillOpacity="0.85" />
          <rect x="54" y="84" width="92" height="140" rx="3" fill={glassRef} />
          <rect x="97" y="84" width="6" height="126" fill={MAISON_DOR_SVG.obsidian} fillOpacity="0.22" />
          <rect x="69" y="138" width="62" height="42" fill={MAISON_DOR_SVG.obsidian} />
          <text
            x="100"
            y="156"
            textAnchor="middle"
            fontSize="6"
            fontFamily="serif"
            fill={MAISON_DOR_SVG.white}
            letterSpacing="1.6"
          >
            {svgLabels.dior}
          </text>
          <text
            x="100"
            y="167"
            textAnchor="middle"
            fontSize="4.6"
            fontFamily="sans-serif"
            fill={MAISON_DOR_SVG.gold}
            letterSpacing="1.2"
          >
            {svgLabels.homme}
          </text>
        </g>
      )}

      {type === "cylinder" && (
        <g>
          <rect x="82" y="38" width="36" height="36" rx="2" fill={MAISON_DOR_SVG.obsidian} />
          <rect
            x="66"
            y="74"
            width="68"
            height="150"
            rx="6"
            fill={MAISON_DOR_SVG.ivory}
            stroke={MAISON_DOR_SVG.borderMid}
            strokeWidth="1.2"
          />
          <rect x="69" y="92" width="62" height="126" rx="4" fill={liquidHex} fillOpacity="0.72" />
          <rect x="66" y="74" width="68" height="150" rx="6" fill={glassRef} />
          <rect
            x="70"
            y="122"
            width="60"
            height="58"
            fill={MAISON_DOR_SVG.white}
            stroke={MAISON_DOR_SVG.borderLight}
          />
          <text
            x="100"
            y="144"
            textAnchor="middle"
            fontSize="5.4"
            fontFamily="serif"
            fill={MAISON_DOR_SVG.obsidian}
            letterSpacing="1.2"
          >
            {svgLabels.collection}
          </text>
          <text
            x="100"
            y="155"
            textAnchor="middle"
            fontSize="5.4"
            fontFamily="serif"
            fill={MAISON_DOR_SVG.obsidian}
            letterSpacing="1.2"
          >
            {svgLabels.privee}
          </text>
          <line x1="82" y1="163" x2="118" y2="163" stroke={MAISON_DOR_SVG.gold} strokeWidth="0.8" />
        </g>
      )}

      {type === "trunk" && (
        <g>
          <rect
            x="36"
            y="78"
            width="128"
            height="146"
            rx="4"
            fill={MAISON_DOR_SVG.ivory}
            stroke={MAISON_DOR_SVG.gold}
            strokeWidth="2"
          />
          <line x1="100" y1="78" x2="100" y2="224" stroke={MAISON_DOR_SVG.gold} strokeWidth="1.5" />
          <rect
            x="46"
            y="90"
            width="44"
            height="122"
            rx="2"
            fill="none"
            stroke={MAISON_DOR_SVG.borderLight}
            strokeWidth="1"
          />
          <rect
            x="110"
            y="90"
            width="44"
            height="122"
            rx="2"
            fill="none"
            stroke={MAISON_DOR_SVG.borderLight}
            strokeWidth="1"
          />
          <circle
            cx="100"
            cy="151"
            r="14"
            fill={goldRef}
            stroke={MAISON_DOR_SVG.white}
            strokeWidth="1.5"
          />
          <text
            x="100"
            y="154"
            textAnchor="middle"
            fontSize="7"
            fontFamily="serif"
            fill={MAISON_DOR_SVG.white}
            letterSpacing="0.8"
          >
            {svgLabels.mo}
          </text>
          <circle cx="68" cy="116" r="2" fill={MAISON_DOR_SVG.gold} />
          <circle cx="132" cy="186" r="2" fill={MAISON_DOR_SVG.gold} />
          <circle cx="132" cy="116" r="1.5" fill={MAISON_DOR_SVG.gold} />
          <circle cx="68" cy="186" r="1.5" fill={MAISON_DOR_SVG.gold} />
        </g>
      )}

      {type === "candle" && (
        <g>
          <rect x="52" y="102" width="96" height="10" rx="2" fill={goldRef} />
          <rect
            x="56"
            y="112"
            width="88"
            height="110"
            rx="4"
            fill={liquidHex}
            stroke={MAISON_DOR_SVG.gold}
            strokeWidth="1.2"
          />
          <rect x="56" y="112" width="88" height="110" rx="4" fill={glassRef} />
          <rect
            x="68"
            y="146"
            width="64"
            height="44"
            fill={MAISON_DOR_SVG.white}
            stroke={MAISON_DOR_SVG.borderLight}
          />
          <text
            x="100"
            y="164"
            textAnchor="middle"
            fontSize="6"
            fontFamily="serif"
            fill={MAISON_DOR_SVG.obsidian}
            letterSpacing="1.4"
          >
            {svgLabels.delice}
          </text>
          <text
            x="100"
            y="176"
            textAnchor="middle"
            fontSize="4.6"
            fontFamily="sans-serif"
            fill={MAISON_DOR_SVG.taupe}
            letterSpacing="1"
          >
            {svgLabels.bougie}
          </text>
        </g>
      )}
    </svg>
  );
}

const INTENSITY_DOTS = [1, 2, 3, 4, 5] as const;
const NAV_CATEGORIES: MaisonDorCategoryKey[] = ["women", "men", "private", "gifts"];

export default function MaisonDorShowcase({ isRTL, labels }: Props) {
  const [currency, setCurrency] = useState<MaisonDorCurrency>("EUR");
  const [activeCategory, setActiveCategory] = useState<MaisonDorCategoryKey>("all");
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const [selectedSizes, setSelectedSizes] = useState<Record<string, string>>(() =>
    Object.fromEntries(MAISON_DOR_PRODUCTS.map((p) => [p.id, p.defaultSize])),
  );

  const [favorites, setFavorites] = useState<string[]>([]);
  const [cart, setCart] = useState<MaisonDorCartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  const [selectedSamples, setSelectedSamples] = useState<MaisonDorSampleKey[]>([
    MAISON_DOR_SAMPLE_KEYS[0],
    MAISON_DOR_SAMPLE_KEYS[1],
  ]);

  const [cartOpen, setCartOpen] = useState(false);
  const [favOpen, setFavOpen] = useState(false);
  const [quickView, setQuickView] = useState<MaisonDorProductSpec | null>(null);
  const [engravingInput, setEngravingInput] = useState("");
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [orderConfirmed, setOrderConfirmed] = useState(false);
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterDone, setNewsletterDone] = useState(false);

  useEffect(() => {
    setFavorites(loadMaisonDorFavs());
    setCart(loadMaisonDorCart());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    saveMaisonDorFavs(favorites);
  }, [favorites, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    saveMaisonDorCart(cart);
  }, [cart, hydrated]);

  const cartCount = useMemo(() => cart.reduce((acc, item) => acc + item.qty, 0), [cart]);
  const cartSubtotal = useMemo(
    () =>
      cart.reduce((acc, item) => {
        const prod = MAISON_DOR_PRODUCTS.find((p) => p.id === item.id);
        if (!prod) return acc;
        return acc + getMaisonDorPrice(prod, item.size, currency) * item.qty;
      }, 0),
    [cart, currency],
  );

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return MAISON_DOR_PRODUCTS.filter((p) => {
      const copy = labels.products[p.id];
      const matchCat = activeCategory === "all" || p.categoryKey === activeCategory;
      const catLabel = labels.categories[p.categoryKey].toLowerCase();
      const matchQ =
        !q ||
        p.name.toLowerCase().includes(q) ||
        (copy?.subtitle ?? "").toLowerCase().includes(q) ||
        catLabel.includes(q);
      return matchCat && matchQ;
    });
  }, [activeCategory, searchQuery, labels.products, labels.categories]);

  const toggleFavorite = (id: string) => {
    setFavorites((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const addToCart = (product: MaisonDorProductSpec, sizeLabel: string, engraving = "") => {
    const cleanEngraving = engraving.trim().toUpperCase().slice(0, 6);
    const key = [product.id, sizeLabel, cleanEngraving].join("|");
    setCart((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) => (i.key === key ? { ...i, qty: i.qty + 1 } : i));
      }
      return [...prev, { key, id: product.id, size: sizeLabel, engraving: cleanEngraving, qty: 1 }];
    });
    setQuickView(null);
    setEngravingInput("");
    setCartOpen(true);
  };

  const updateQty = (key: string, delta: number) => {
    setCart((prev) =>
      prev.map((i) => (i.key === key ? { ...i, qty: i.qty + delta } : i)).filter((i) => i.qty > 0),
    );
  };

  const toggleSample = (sample: MaisonDorSampleKey) => {
    setSelectedSamples((prev) => {
      if (prev.includes(sample)) return prev.filter((s) => s !== sample);
      if (prev.length >= 2) return [prev[1], sample];
      return [...prev, sample];
    });
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div dir={isRTL ? "rtl" : "ltr"} className="maison-dor-shell min-h-screen antialiased overflow-x-clip">
      <div className="md-bg-obsidian text-[10px] sm:text-[11px] tracking-[0.18em] uppercase py-2.5 px-4 text-center border-b md-border-gold-soft">
        {labels.announcement}
      </div>

      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b md-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-20 flex items-center justify-between gap-3">
          <nav className="hidden lg:flex items-center gap-6 text-[10px] uppercase tracking-[0.2em] font-medium opacity-85">
            {NAV_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setActiveCategory(cat);
                  scrollToSection("md-collection");
                }}
                className={
                  activeCategory === cat
                    ? "md-text-gold transition-colors min-h-[44px]"
                    : "md-hover-gold transition-colors min-h-[44px]"
                }
              >
                {labels.categories[cat]}
              </button>
            ))}
          </nav>

          <button
            type="button"
            onClick={() => {
              setActiveCategory("all");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="text-center shrink-0 mx-auto lg:mx-0 min-h-[44px]"
          >
            <span className="md-font-serif text-xl sm:text-3xl tracking-[0.22em] font-semibold block leading-none">
              {labels.brand}
            </span>
            <span className="text-[8px] sm:text-[9px] uppercase tracking-[0.36em] md-text-taupe mt-1 block">
              {labels.tagline}
            </span>
          </button>

          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setCurrency((c) => (c === "EUR" ? "DZD" : "EUR"))}
              className="hidden sm:inline-flex items-center px-2.5 min-h-[36px] border md-border text-[10px] tracking-[0.16em] uppercase md-hover-border-gold transition-colors"
              dir="ltr"
            >
              {formatMaisonDorCurrencyToggle(currency)}
            </button>

            <button
              type="button"
              onClick={() => setSearchOpen((o) => !o)}
              aria-label={labels.searchAria}
              className="w-10 h-10 flex items-center justify-center md-hover-gold transition-colors"
            >
              <Search className="w-4 h-4 stroke-[1.5]" />
            </button>

            <button
              type="button"
              onClick={() => setFavOpen(true)}
              aria-label={labels.favAria}
              className="relative w-10 h-10 flex items-center justify-center md-hover-gold transition-colors"
            >
              <Heart className="w-4 h-4 stroke-[1.5]" />
              {favorites.length > 0 && (
                <span className="absolute top-1 end-0.5 w-3.5 h-3.5 rounded-full md-bg-gold text-[8px] flex items-center justify-center font-semibold tabular-nums">
                  {favorites.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={labels.bagAria}
              className="relative h-10 px-1.5 flex items-center gap-1.5 md-hover-gold transition-colors"
            >
              <ShoppingBag className="w-4 h-4 stroke-[1.5]" />
              <span className="w-4 h-4 rounded-full md-bg-obsidian text-[9px] flex items-center justify-center font-medium tabular-nums">
                {cartCount}
              </span>
            </button>
          </div>
        </div>

        {searchOpen && (
          <div className="border-t md-border md-bg-ivory px-4 py-3">
            <div className="max-w-xl mx-auto flex items-center gap-3 border-b md-border-gold pb-1.5">
              <Search className="w-4 h-4 md-icon-muted shrink-0" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  scrollToSection("md-collection");
                }}
                placeholder={labels.searchPlaceholder}
                className="w-full bg-transparent text-xs outline-none tracking-wide"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label={labels.closeAria}
                  className="p-1"
                >
                  <X className="w-3.5 h-3.5 md-icon-muted" />
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      <section className="relative md-bg-ivory border-b md-border overflow-hidden">
        <div className="absolute inset-0 md-hero-aura pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-16 sm:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center min-h-[78vh]">
          <div className="lg:col-span-6 space-y-7 text-center lg:text-start">
            <p className="text-[11px] uppercase tracking-[0.32em] md-text-gold font-medium">
              {labels.heroKicker}
            </p>
            <h1 className="md-font-serif text-5xl sm:text-6xl lg:text-7xl font-normal tracking-tight leading-[1.04]">
              {labels.heroTitleLine1} <br />
              <em className="italic md-text-taupe">{labels.heroTitleLine2}</em>
            </h1>
            <p className="text-sm opacity-70 max-w-md mx-auto lg:mx-0 leading-relaxed font-light">
              {labels.heroBody}
            </p>
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-2">
              <button
                type="button"
                onClick={() => scrollToSection("md-collection")}
                className="px-8 h-12 md-btn-primary text-[10px] uppercase tracking-[0.22em] inline-flex items-center gap-2"
              >
                <span>{labels.heroCtaPrimary}</span>
                <ArrowRight className={isRTL ? "w-3.5 h-3.5 rotate-180" : "w-3.5 h-3.5"} />
              </button>
              <button
                type="button"
                onClick={() => scrollToSection("md-art-doffrir")}
                className="px-8 h-12 border md-btn-ghost-gold text-[10px] uppercase tracking-[0.22em]"
              >
                {labels.heroCtaSecondary}
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 flex items-center justify-center">
            <div className="relative p-10 sm:p-14 border md-border bg-white/75">
              <div className="absolute -inset-2 border md-border-gold-soft pointer-events-none" />
              <FlaconSVG
                type={MAISON_DOR_HERO_FLACON.type}
                liquidHex={MAISON_DOR_HERO_FLACON.liquidHex}
                alt={labels.heroTitleLine1}
                svgLabels={labels.svg}
                className="w-60 h-72 sm:w-72 sm:h-96"
              />
            </div>
          </div>
        </div>
      </section>

      <section id="md-collection" className="max-w-7xl mx-auto px-4 sm:px-8 pt-16 pb-10 scroll-mt-20">
        <div className="text-center space-y-2 mb-10">
          <p className="text-[10px] uppercase tracking-[0.3em] md-text-taupe">
            {labels.sectionKicker}
          </p>
          <h2 className="md-font-serif text-3xl sm:text-4xl tracking-wide">
            {labels.sectionTitle}
          </h2>
        </div>

        <div className="flex items-center justify-center flex-wrap gap-2 sm:gap-3 border-b md-border pb-6">
          {MAISON_DOR_CATEGORIES.map((cat) => {
            const active = activeCategory === cat;
            const label = cat === "gifts" ? labels.giftsBarLabel : labels.categories[cat];
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={
                  active
                    ? "px-5 min-h-[44px] sm:min-h-[36px] text-[10px] uppercase tracking-[0.2em] border md-chip-active"
                    : "px-5 min-h-[44px] sm:min-h-[36px] text-[10px] uppercase tracking-[0.2em] border md-chip-idle"
                }
              >
                {label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setCurrency((c) => (c === "EUR" ? "DZD" : "EUR"))}
            className="sm:hidden px-4 min-h-[44px] text-[10px] uppercase tracking-[0.16em] border md-border"
            dir="ltr"
          >
            {formatMaisonDorCurrencyToggle(currency)}
          </button>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-8 pb-24">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-12">
          {filteredProducts.map((product) => {
            const activeSize = selectedSizes[product.id] ?? product.defaultSize;
            const price = getMaisonDorPrice(product, activeSize, currency);
            const isFav = favorites.includes(product.id);
            const copy = labels.products[product.id];

            return (
              <article key={product.id} className="group flex flex-col justify-between">
                <div>
                  <div className="relative md-bg-ivory border md-border p-6 mb-5 flex items-center justify-center overflow-hidden">
                    <span className="absolute top-3 start-3 text-[9px] uppercase tracking-[0.2em] px-2 py-0.5 bg-white border md-border md-text-taupe">
                      {labels.badges[product.badgeKey]}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleFavorite(product.id)}
                      aria-label={labels.favAria}
                      className="absolute top-3 end-3 w-9 h-9 bg-white/90 border md-border md-hover-border-gold flex items-center justify-center transition-colors"
                    >
                      <Heart className={isFav ? "w-3.5 h-3.5 md-heart-active" : "w-3.5 h-3.5 opacity-60"} />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setQuickView(product);
                        setEngravingInput("");
                      }}
                      className="transition-transform duration-500 group-hover:scale-105"
                    >
                      <FlaconSVG
                        type={product.bottleType}
                        liquidHex={product.liquidHex}
                        alt={product.name}
                        svgLabels={labels.svg}
                        className="w-36 h-48"
                      />
                    </button>
                  </div>

                  <div className="text-center space-y-1.5">
                    <p className="text-[9px] uppercase tracking-[0.22em] md-text-taupe">
                      {labels.categories[product.categoryKey]}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setQuickView(product);
                        setEngravingInput("");
                      }}
                      className="md-font-serif text-xl tracking-wide md-hover-gold transition-colors block mx-auto"
                    >
                      {product.name}
                    </button>
                    <p className="text-xs opacity-60 font-light">{copy?.subtitle ?? ""}</p>

                    <div className="flex items-center justify-center gap-2 pt-1">
                      <span className="text-[9px] uppercase tracking-[0.18em] md-text-taupe">
                        {labels.intensity}
                      </span>
                      <div className="flex items-center gap-1">
                        {INTENSITY_DOTS.map((dot) => (
                          <span
                            key={dot}
                            className={
                              dot <= product.intensity
                                ? "w-1.5 h-1.5 rounded-full md-dot-active"
                                : "w-1.5 h-1.5 rounded-full md-dot-idle"
                            }
                          />
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center justify-center flex-wrap gap-1.5 pt-2">
                      {product.sizes.map((s) => (
                        <button
                          key={s.label}
                          type="button"
                          onClick={() =>
                            setSelectedSizes((prev) => ({ ...prev, [product.id]: s.label }))
                          }
                          dir="ltr"
                          className={
                            activeSize === s.label
                              ? "px-2.5 min-h-[32px] text-[10px] tracking-wider border md-chip-active"
                              : "px-2.5 min-h-[32px] text-[10px] tracking-wider border md-chip-idle"
                          }
                        >
                          {s.label}
                        </button>
                      ))}
                    </div>

                    <p className="text-sm font-medium tracking-wider pt-2 tabular-nums" dir="ltr">
                      {formatMaisonDorPrice(price, currency)}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => addToCart(product, activeSize)}
                  className="mt-4 w-full h-11 border md-btn-outline text-[10px] uppercase tracking-[0.22em]"
                >
                  {labels.addToBag}
                </button>
              </article>
            );
          })}
        </div>
      </section>

      <section id="md-art-doffrir" className="md-bg-ivory border-y md-border scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-20 grid grid-cols-1 lg:grid-cols-2 gap-14 items-center">
          <div className="bg-white border md-border p-10 flex items-center justify-center">
            <FlaconSVG
              type={MAISON_DOR_TRUNK_FLACON.type}
              liquidHex={MAISON_DOR_TRUNK_FLACON.liquidHex}
              alt={labels.artTitle}
              svgLabels={labels.svg}
              className="w-60 h-64"
            />
          </div>
          <div className="space-y-6">
            <p className="text-[10px] uppercase tracking-[0.32em] md-text-gold">{labels.artKicker}</p>
            <h2 className="md-font-serif text-4xl sm:text-5xl leading-tight">{labels.artTitle}</h2>
            <p className="text-sm opacity-70 leading-relaxed font-light max-w-lg">
              {labels.artBody}
            </p>
            <ul className="space-y-3 text-xs tracking-wide pt-2">
              {labels.artPerks.map((perk) => (
                <li key={perk} className="flex items-center gap-3">
                  <Sparkles className="w-3.5 h-3.5 md-text-gold shrink-0" />
                  <span>{perk}</span>
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => scrollToSection("md-collection")}
              className="px-8 h-11 md-btn-primary text-[10px] uppercase tracking-[0.22em]"
            >
              {labels.artCta}
            </button>
          </div>
        </div>
      </section>

      <footer className="md-bg-obsidian py-16 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-12 border-b border-white/15 pb-12">
          <div className="space-y-3">
            <span className="md-font-serif text-2xl tracking-[0.22em]">{labels.brand}</span>
            <p className="text-xs text-white/60 leading-relaxed max-w-xs font-light">
              {labels.footerDesc}
            </p>
          </div>

          <div className="space-y-3 text-[11px] uppercase tracking-[0.18em] text-white/70">
            <p className="md-text-gold">{labels.footerHouse}</p>
            <button type="button" onClick={() => scrollToSection("md-collection")} className="block hover:text-white min-h-[36px]">
              {labels.footerNovelties}
            </button>
            <button type="button" onClick={() => scrollToSection("md-art-doffrir")} className="block hover:text-white min-h-[36px]">
              {labels.footerArt}
            </button>
            <button type="button" onClick={() => setCartOpen(true)} className="block hover:text-white min-h-[36px]">
              {labels.footerBag}
            </button>
          </div>

          <div className="space-y-3">
            <p className="text-[11px] uppercase tracking-[0.18em] md-text-gold">
              {labels.newsletterTitle}
            </p>
            {newsletterDone ? (
              <p className="text-xs md-text-gold">{labels.newsletterDone}</p>
            ) : (
              <form
                onSubmit={(e: React.SyntheticEvent<HTMLFormElement>) => {
                  e.preventDefault();
                  if (newsletterEmail.trim()) setNewsletterDone(true);
                }}
                className="flex border-b border-white/30 pb-1 gap-2"
              >
                <input
                  type="email"
                  required
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder={labels.newsletterPlaceholder}
                  className="bg-transparent text-xs outline-none flex-1 text-white placeholder:text-white/40 min-h-[40px]"
                />
                <button
                  type="submit"
                  className="text-[10px] uppercase tracking-[0.2em] md-text-gold shrink-0 min-h-[40px]"
                >
                  {labels.newsletterSubmit}
                </button>
              </form>
            )}
          </div>
        </div>
        <p className="text-center text-[10px] uppercase tracking-[0.22em] text-white/40 pt-8">
          {labels.footerCopy}
        </p>
      </footer>

      {quickView && (() => {
        const qCopy = labels.products[quickView.id];
        const qSize = selectedSizes[quickView.id] ?? quickView.defaultSize;
        const qPrice = getMaisonDorPrice(quickView, qSize, currency);
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
              onClick={() => setQuickView(null)}
              className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            />
            <div className="relative bg-white border md-border w-full max-w-2xl p-6 sm:p-10 grid grid-cols-1 sm:grid-cols-2 gap-8 max-h-[92vh] overflow-y-auto">
              <button
                type="button"
                onClick={() => setQuickView(null)}
                aria-label={labels.closeAria}
                className="absolute top-3 end-3 w-10 h-10 flex items-center justify-center md-hover-gold"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="md-bg-ivory border md-border p-6 flex items-center justify-center">
                <FlaconSVG
                  type={quickView.bottleType}
                  liquidHex={quickView.liquidHex}
                  alt={quickView.name}
                  svgLabels={labels.svg}
                  className="w-44 h-56"
                />
              </div>

              <div className="flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <p className="text-[9px] uppercase tracking-[0.24em] md-text-gold">
                    {labels.categories[quickView.categoryKey]}
                  </p>
                  <h3 className="md-font-serif text-3xl">{quickView.name}</h3>
                  <p className="text-xs opacity-70 leading-relaxed font-light">
                    {qCopy?.description ?? ""}
                  </p>

                  <div className="border-t md-border pt-3 space-y-1 text-[11px] opacity-80">
                    <p>
                      <strong className="uppercase tracking-wider text-[9px] md-text-taupe">
                        {labels.noteTop}
                      </strong>{" "}
                      {qCopy?.noteTop ?? ""}
                    </p>
                    <p>
                      <strong className="uppercase tracking-wider text-[9px] md-text-taupe">
                        {labels.noteHeart}
                      </strong>{" "}
                      {qCopy?.noteHeart ?? ""}
                    </p>
                    <p>
                      <strong className="uppercase tracking-wider text-[9px] md-text-taupe">
                        {labels.noteBase}
                      </strong>{" "}
                      {qCopy?.noteBase ?? ""}
                    </p>
                  </div>

                  <div className="pt-2">
                    <label className="text-[9px] uppercase tracking-[0.2em] md-text-taupe block mb-1">
                      {labels.engravingLabel}
                    </label>
                    <input
                      type="text"
                      maxLength={6}
                      value={engravingInput}
                      onChange={(e) => setEngravingInput(e.target.value)}
                      placeholder={labels.engravingPlaceholder}
                      className="w-full h-10 px-3 border md-border md-focus-gold text-xs uppercase tracking-[0.2em] outline-none"
                    />
                  </div>
                </div>

                <ProductActionButtons
                  locale={isRTL ? "ar" : "fr"}
                  addLabel={[labels.addToBag, formatMaisonDorPrice(qPrice, currency)].join(" · ")}
                  onAddToCart={(qty) => {
                    for (let i = 0; i < qty; i += 1) {
                      addToCart(quickView, qSize, engravingInput);
                    }
                  }}
                  onOrderNow={(qty) => {
                    const item = {
                      productId: quickView.id,
                      title: quickView.name,
                      variant: engravingInput.trim()
                        ? [qSize, engravingInput.trim()].join(" — ")
                        : qSize,
                      unitPriceDzd: Math.round(
                        getMaisonDorPrice(quickView, qSize, "DZD"),
                      ),
                      qty,
                    };
                    setQuickView(null);
                    triggerPartixQuickOrder([item]);
                  }}
                />
              </div>
            </div>
          </div>
        );
      })()}

      {favOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            onClick={() => setFavOpen(false)}
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
          />
          <div className="relative w-full max-w-sm bg-white h-full p-6 flex flex-col border-s md-border">
            <div className="flex items-center justify-between border-b md-border pb-4">
              <h3 className="md-font-serif text-2xl tabular-nums">
                {labels.favTitle} ({favorites.length})
              </h3>
              <button
                type="button"
                onClick={() => setFavOpen(false)}
                aria-label={labels.closeAria}
                className="w-10 h-10 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto py-4 space-y-4">
              {favorites.length === 0 ? (
                <p className="text-xs md-text-taupe text-center py-8">{labels.favEmpty}</p>
              ) : (
                favorites.map((fid) => {
                  const p = MAISON_DOR_PRODUCTS.find((item) => item.id === fid);
                  if (!p) return null;
                  return (
                    <div
                      key={p.id}
                      className="flex items-center justify-between gap-3 border-b md-border pb-3"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-14 md-bg-ivory border md-border flex items-center justify-center shrink-0">
                          <FlaconSVG
                            type={p.bottleType}
                            liquidHex={p.liquidHex}
                            alt={p.name}
                            svgLabels={labels.svg}
                            className="w-10 h-12"
                          />
                        </div>
                        <div>
                          <p className="md-font-serif text-base">{p.name}</p>
                          <p className="text-[11px] md-text-taupe tabular-nums" dir="ltr">
                            {formatMaisonDorPrice(
                              getMaisonDorPrice(p, p.defaultSize, currency),
                              currency,
                            )}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => addToCart(p, p.defaultSize)}
                        className="text-[9px] uppercase tracking-wider px-3 min-h-[36px] border md-btn-outline shrink-0"
                      >
                        {labels.addShort}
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
          <div
            onClick={() => setCartOpen(false)}
            className="absolute inset-0 bg-black/45 backdrop-blur-sm"
          />
          <div className="relative w-full max-w-md bg-white h-full p-6 flex flex-col border-s md-border">
            <div className="flex items-center justify-between border-b md-border pb-4">
              <h3 className="md-font-serif text-2xl tabular-nums">
                {labels.bagTitle} ({cartCount})
              </h3>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                aria-label={labels.closeAria}
                className="w-10 h-10 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto py-4 space-y-5">
              {cart.length === 0 ? (
                <p className="text-xs md-text-taupe text-center py-10">{labels.bagEmpty}</p>
              ) : (
                <>
                  {cart.map((item) => {
                    const p = MAISON_DOR_PRODUCTS.find((prod) => prod.id === item.id);
                    if (!p) return null;
                    return (
                      <div
                        key={item.key}
                        className="flex items-start justify-between gap-3 border-b md-border pb-4"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-14 h-16 md-bg-ivory border md-border flex items-center justify-center shrink-0">
                            <FlaconSVG
                              type={p.bottleType}
                              liquidHex={p.liquidHex}
                              alt={p.name}
                              svgLabels={labels.svg}
                              className="w-11 h-14"
                            />
                          </div>
                          <div className="space-y-0.5">
                            <p className="md-font-serif text-lg leading-none">{p.name}</p>
                            <p className="text-[10px] md-text-taupe uppercase tracking-wider" dir="ltr">
                              {item.size}
                            </p>
                            {item.engraving && (
                              <p className="text-[10px] md-text-gold tracking-widest">
                                {labels.engravingPrefix} {item.engraving}
                              </p>
                            )}
                            <div className="flex items-center gap-2 pt-1.5">
                              <button
                                type="button"
                                onClick={() => updateQty(item.key, -1)}
                                aria-label="-"
                                className="w-7 h-7 border md-border flex items-center justify-center"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="text-xs w-4 text-center tabular-nums">{item.qty}</span>
                              <button
                                type="button"
                                onClick={() => updateQty(item.key, 1)}
                                aria-label="+"
                                className="w-7 h-7 border md-border flex items-center justify-center"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        </div>
                        <div className="text-end space-y-2">
                          <p className="text-xs font-medium tabular-nums" dir="ltr">
                            {formatMaisonDorPrice(
                              getMaisonDorPrice(p, item.size, currency) * item.qty,
                              currency,
                            )}
                          </p>
                          <button
                            type="button"
                            onClick={() => updateQty(item.key, -item.qty)}
                            aria-label={labels.removeAria}
                            className="md-icon-muted hover:text-neutral-950 p-1"
                          >
                            <Trash2 className="w-3.5 h-3.5 inline" />
                          </button>
                        </div>
                      </div>
                    );
                  })}

                  <div className="md-bg-ivory border md-border p-4 space-y-2">
                    <p className="text-[10px] uppercase tracking-[0.2em] md-text-gold flex items-center gap-1.5">
                      <Gift className="w-3.5 h-3.5" />
                      <span>{labels.samplesTitle}</span>
                    </p>
                    <div className="space-y-1.5">
                      {MAISON_DOR_SAMPLE_KEYS.map((sampleKey) => {
                        const checked = selectedSamples.includes(sampleKey);
                        return (
                          <button
                            key={sampleKey}
                            type="button"
                            onClick={() => toggleSample(sampleKey)}
                            className="w-full flex items-center justify-between text-[11px] py-1.5 text-start min-h-[36px]"
                          >
                            <span className={checked ? "font-medium" : "md-text-taupe"}>
                              {labels.samples[sampleKey]}
                            </span>
                            <span
                              className={
                                checked
                                  ? "w-4 h-4 border flex items-center justify-center md-check-active"
                                  : "w-4 h-4 border flex items-center justify-center md-border"
                              }
                            >
                              {checked && <Check className="w-2.5 h-2.5" />}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}
            </div>

            {cart.length > 0 && (
              <div className="border-t md-border pt-4 space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="uppercase tracking-[0.18em] text-[10px] md-text-taupe">
                    {labels.subtotal}
                  </span>
                  <span className="font-semibold tabular-nums" dir="ltr">
                    {formatMaisonDorPrice(cartSubtotal, currency)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setCartOpen(false);
                    setOrderConfirmed(false);
                    setCheckoutOpen(true);
                  }}
                  className="w-full h-11 md-btn-primary text-[10px] uppercase tracking-[0.22em]"
                >
                  {labels.proceedCheckout}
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
          <div className="relative bg-white border md-border w-full max-w-md p-8 text-center space-y-5">
            {orderConfirmed ? (
              <>
                <CheckCircle2 className="w-10 h-10 md-text-gold mx-auto" />
                <h3 className="md-font-serif text-3xl">{labels.orderThanks}</h3>
                <p className="text-xs opacity-70 leading-relaxed font-light">{labels.orderBody}</p>
                <button
                  type="button"
                  onClick={() => {
                    setCart([]);
                    setCheckoutOpen(false);
                  }}
                  className="px-8 h-11 md-btn-primary text-[10px] uppercase tracking-[0.22em]"
                >
                  {labels.backToShop}
                </button>
              </>
            ) : (
              <>
                <h3 className="md-font-serif text-3xl">{labels.checkoutTitle}</h3>
                <p className="text-xs md-text-taupe">
                  {labels.checkoutTotalPrefix}{" "}
                  <strong className="text-neutral-950 tabular-nums" dir="ltr">
                    {formatMaisonDorPrice(cartSubtotal, currency)}
                  </strong>{" "}
                  · {labels.checkoutFreeShip}
                </p>
                <button
                  type="button"
                  onClick={() => setOrderConfirmed(true)}
                  className="w-full h-11 md-btn-primary text-[10px] uppercase tracking-[0.22em]"
                >
                  {labels.checkoutConfirmBtn}
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
