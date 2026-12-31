import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Heart,
  MapPin,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  Tag,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import {
  PE_ALL_SIZES,
  PE_FIT_COLLECTIONS,
  PE_HERO_PILLS,
  PE_HERO_VISUAL,
  PE_NAV_CATEGORIES,
  PE_PRODUCTS,
  PE_PROMO_CODE,
  PE_STORES,
  PE_SVG_TOKENS,
  formatPeDiscount,
  formatPeMoney,
  formatPeSingle,
  loadPeCart,
  loadPeFavs,
  peGarmentPalette,
  peProgressStyle,
  peSwatchStyle,
  savePeCart,
  savePeFavs,
  type PeCartItem,
  type PeCurrency,
  type PeGarmentType,
  type PePaymentMethod,
  type PeProductSpec,
  type PeSortKey,
} from "@/theme/showcases/perry-ellis-data";

export interface PeProductCopy {
  subtitle: string;
  fabric: string;
  fitNote: string;
}

export interface PerryEllisLabels {
  brand: string;
  announcements: [string, string, string];
  searchAria: string;
  searchPlaceholder: string;
  storesAria: string;
  storesLabel: string;
  favAria: string;
  bagAria: string;
  closeAria: string;
  removeAria: string;
  heroKicker: string;
  heroDefaultTitle: string;
  heroBody: string;
  productSingular: string;
  productPlural: string;
  sizeLabel: string;
  filterBySize: string;
  clearSizes: string;
  sortFeatured: string;
  sortNewest: string;
  sortPriceAsc: string;
  sortPriceDesc: string;
  noMatches: string;
  resetFilters: string;
  quickView: string;
  addMobile: string;
  addShort: string;
  addToBag: string;
  footerStoreLabel: string;
  footerCopyPre: string;
  footerCopyPost: string;
  colorLabel: string;
  selectSize: string;
  fabricLabel: string;
  fitLabel: string;
  bagTitle: string;
  bagEmpty: string;
  freeShipUnlocked: string;
  freeShipPre: string;
  freeShipPost: string;
  sizePrefix: string;
  promoPlaceholder: string;
  promoApply: string;
  promoError: string;
  promoApplied: string;
  discountLabel: string;
  subtotalLabel: string;
  proceedCheckout: string;
  favTitle: string;
  favEmpty: string;
  storeLocatorTitle: string;
  myStoreLabel: string;
  selectLabel: string;
  checkoutTitle: string;
  orderTotalLabel: string;
  payCard: string;
  payCod: string;
  placeOrder: string;
  orderConfirmedTitle: string;
  orderConfirmedPre: string;
  orderConfirmedPost: string;
  continueShopping: string;
  badgeNew: string;
  badgeStretch: string;
  badgeSale: string;
  products: Record<string, PeProductCopy>;
}

interface Props {
  isRTL: boolean;
  labels: PerryEllisLabels;
}

interface GarmentSVGProps {
  type: PeGarmentType;
  swatchHex: string;
  alt: string;
  className?: string;
}

function GarmentSVG({ type, swatchHex, alt, className = "w-full h-full" }: GarmentSVGProps) {
  const { isLight, stroke, detailStroke, buttonFill, poloBtnFill } = peGarmentPalette(swatchHex);

  return (
    <svg
      viewBox="0 0 240 280"
      className={className}
      role="img"
      aria-label={alt}
      xmlns="http://www.w3.org/2000/svg"
    >
      <ellipse cx="120" cy="252" rx="68" ry="8" fill={PE_SVG_TOKENS.shadowInk} fillOpacity="0.06" />

      {type === "blazer" && (
        <g>
          <path d="M58,62 L30,188 L56,194 L76,94 Z" fill={swatchHex} stroke={stroke} strokeWidth="1.2" />
          <path d="M182,62 L210,188 L184,194 L164,94 Z" fill={swatchHex} stroke={stroke} strokeWidth="1.2" />
          <path
            d="M58,62 Q120,44 182,62 L176,222 L124,228 L120,210 L116,228 L64,222 Z"
            fill={swatchHex}
            stroke={stroke}
            strokeWidth="1.4"
          />
          <path d="M98,55 L120,136 L142,55 Z" fill={PE_SVG_TOKENS.white} stroke={PE_SVG_TOKENS.shirtStroke} strokeWidth="1" />
          <path d="M98,55 L82,78 L96,86 L120,138" fill="none" stroke={detailStroke} strokeWidth="1.5" />
          <path d="M142,55 L158,78 L144,86 L120,138" fill="none" stroke={detailStroke} strokeWidth="1.5" />
          <circle cx="120" cy="148" r="3" fill={PE_SVG_TOKENS.shadowInk} fillOpacity="0.7" />
          <circle cx="120" cy="170" r="3" fill={PE_SVG_TOKENS.shadowInk} fillOpacity="0.7" />
          <line x1="78" y1="176" x2="104" y2="176" stroke={detailStroke} strokeWidth="1.5" />
          <line x1="136" y1="176" x2="162" y2="176" stroke={detailStroke} strokeWidth="1.5" />
          <line x1="138" y1="108" x2="156" y2="108" stroke={detailStroke} strokeWidth="1.4" />
        </g>
      )}

      {type === "trench" && (
        <g>
          <path d="M56,56 L26,184 L54,190 L76,90 Z" fill={swatchHex} stroke={stroke} strokeWidth="1.2" />
          <path d="M184,56 L214,184 L186,190 L164,90 Z" fill={swatchHex} stroke={stroke} strokeWidth="1.2" />
          <path
            d="M56,56 Q120,40 184,56 L178,242 L62,242 Z"
            fill={swatchHex}
            stroke={stroke}
            strokeWidth="1.4"
          />
          <path d="M92,48 L120,90 L148,48" fill="none" stroke={detailStroke} strokeWidth="1.8" />
          <line x1="120" y1="90" x2="120" y2="242" stroke={detailStroke} strokeWidth="1.2" />
          <rect x="61" y="148" width="118" height="10" fill={swatchHex} stroke={stroke} strokeWidth="1.2" />
          <rect x="114" y="146" width="12" height="14" rx="1" fill="none" stroke={detailStroke} strokeWidth="1.4" />
        </g>
      )}

      {(type === "shirt" || type === "resort-shirt") && (
        <g>
          {type === "resort-shirt" ? (
            <>
              <path d="M62,62 L32,126 L56,136 L78,94 Z" fill={swatchHex} stroke={stroke} strokeWidth="1.2" />
              <path d="M178,62 L208,126 L184,136 L162,94 Z" fill={swatchHex} stroke={stroke} strokeWidth="1.2" />
            </>
          ) : (
            <>
              <path d="M62,62 L30,192 L54,198 L78,96 Z" fill={swatchHex} stroke={stroke} strokeWidth="1.2" />
              <path d="M178,62 L210,192 L186,198 L162,96 Z" fill={swatchHex} stroke={stroke} strokeWidth="1.2" />
            </>
          )}
          <path
            d="M62,62 Q120,46 178,62 L172,226 L68,226 Z"
            fill={swatchHex}
            stroke={stroke}
            strokeWidth="1.4"
          />
          {type === "resort-shirt" ? (
            <path d="M92,54 L120,96 L148,54" fill="none" stroke={detailStroke} strokeWidth="1.6" />
          ) : (
            <path d="M94,54 L106,76 L120,62 L134,76 L146,54" fill="none" stroke={detailStroke} strokeWidth="1.5" />
          )}
          <line x1="120" y1={type === "resort-shirt" ? 96 : 62} x2="120" y2="226" stroke={detailStroke} strokeWidth="1.2" />
          {PE_SVG_TOKENS.shirtButtonYs.map((y) => (
            <circle key={y} cx="120" cy={y} r="2.2" fill={buttonFill} fillOpacity="0.6" />
          ))}
          <rect x="134" y="106" width="24" height="26" rx="2" fill="none" stroke={detailStroke} strokeWidth="1.1" />
        </g>
      )}

      {type === "polo" && (
        <g>
          <path d="M62,62 L32,126 L56,136 L78,94 Z" fill={swatchHex} stroke={stroke} strokeWidth="1.2" />
          <path d="M178,62 L208,126 L184,136 L162,94 Z" fill={swatchHex} stroke={stroke} strokeWidth="1.2" />
          <path
            d="M62,62 Q120,46 178,62 L172,222 L68,222 Z"
            fill={swatchHex}
            stroke={stroke}
            strokeWidth="1.4"
          />
          <path d="M92,52 L106,74 L120,60 L134,74 L148,52" fill="none" stroke={detailStroke} strokeWidth="1.8" />
          <rect x="115" y="60" width="10" height="44" fill="none" stroke={detailStroke} strokeWidth="1.1" />
          <circle cx="120" cy="76" r="2" fill={poloBtnFill} fillOpacity={isLight ? "0.7" : "0.7"} />
          <circle cx="120" cy="92" r="2" fill={poloBtnFill} fillOpacity={isLight ? "0.7" : "0.7"} />
        </g>
      )}

      {type === "sweater" && (
        <g>
          <path d="M58,64 L28,188 L54,194 L76,96 Z" fill={swatchHex} stroke={stroke} strokeWidth="1.2" />
          <path d="M182,64 L212,188 L186,194 L164,96 Z" fill={swatchHex} stroke={stroke} strokeWidth="1.2" />
          <path
            d="M58,64 Q120,48 182,64 L174,220 L66,220 Z"
            fill={swatchHex}
            stroke={stroke}
            strokeWidth="1.4"
          />
          <path d="M88,58 Q120,82 152,58" fill="none" stroke={detailStroke} strokeWidth="5" strokeLinecap="round" />
          <line x1="66" y1="208" x2="174" y2="208" stroke={detailStroke} strokeWidth="2.2" />
        </g>
      )}

      {type === "trouser" && (
        <g>
          <rect x="70" y="42" width="100" height="18" rx="2" fill={swatchHex} stroke={stroke} strokeWidth="1.4" />
          <path
            d="M70,60 L170,60 L164,240 L128,240 L120,118 L112,240 L76,240 Z"
            fill={swatchHex}
            stroke={stroke}
            strokeWidth="1.4"
          />
          <line x1="94" y1="64" x2="94" y2="236" stroke={detailStroke} strokeWidth="1.1" />
          <line x1="146" y1="64" x2="146" y2="236" stroke={detailStroke} strokeWidth="1.1" />
          <line x1="120" y1="60" x2="120" y2="96" stroke={detailStroke} strokeWidth="1.1" />
        </g>
      )}

      {type === "short" && (
        <g>
          <rect x="64" y="66" width="112" height="18" rx="2" fill={swatchHex} stroke={stroke} strokeWidth="1.4" />
          <path
            d="M64,84 L176,84 L182,196 L128,196 L120,144 L112,196 L58,196 Z"
            fill={swatchHex}
            stroke={stroke}
            strokeWidth="1.4"
          />
          <line x1="120" y1="84" x2="120" y2="122" stroke={detailStroke} strokeWidth="1.1" />
          <line x1="60" y1="186" x2="112" y2="186" stroke={detailStroke} strokeWidth="1.2" />
          <line x1="128" y1="186" x2="180" y2="186" stroke={detailStroke} strokeWidth="1.2" />
        </g>
      )}

      {(type === "derby" || type === "sneaker") && (
        <g>
          <path
            d="M36,192 L206,192 C210,192 212,202 204,206 L38,206 C30,206 30,192 36,192 Z"
            fill={type === "sneaker" ? PE_SVG_TOKENS.sneakerSole : PE_SVG_TOKENS.derbySole}
            stroke={PE_SVG_TOKENS.soleStroke}
            strokeWidth="1"
          />
          <path
            d="M42,192 L48,142 L84,136 C100,152 132,162 178,168 C200,170 208,180 206,192 Z"
            fill={swatchHex}
            stroke={stroke}
            strokeWidth="1.4"
          />
          <line x1="94" y1="148" x2="124" y2="156" stroke={detailStroke} strokeWidth="1.6" strokeLinecap="round" />
          <line x1="98" y1="158" x2="128" y2="164" stroke={detailStroke} strokeWidth="1.6" strokeLinecap="round" />
          <line x1="48" y1="182" x2="202" y2="182" stroke={detailStroke} strokeWidth="1" strokeDasharray="3 3" />
        </g>
      )}

      {type === "tie-set" && (
        <g>
          <polygon points="132,76 196,64 190,128 128,132" fill={swatchHex} stroke={stroke} strokeWidth="1.3" />
          <polygon points="136,82 188,72 184,122 134,126" fill="none" stroke={detailStroke} strokeWidth="1" strokeDasharray="3 2" />
          <polygon points="78,48 106,48 99,70 85,70" fill={swatchHex} stroke={stroke} strokeWidth="1.3" />
          <polygon points="85,70 99,70 112,216 92,240 72,216" fill={swatchHex} stroke={stroke} strokeWidth="1.4" />
          <line x1="92" y1="70" x2="92" y2="232" stroke={detailStroke} strokeWidth="1" strokeDasharray="4 4" />
        </g>
      )}
    </svg>
  );
}

export default function PerryEllisShowcase({ isRTL, labels }: Props) {
  const [announcementIdx, setAnnouncementIdx] = useState(0);
  const [currency, setCurrency] = useState<PeCurrency>("USD");
  const [activeNav, setActiveNav] = useState<string>("New Arrivals");
  const [activePill, setActivePill] = useState<string>("All");
  const [activeFit, setActiveFit] = useState<string>("All");
  const [activeSizes, setActiveSizes] = useState<string[]>([]);
  const [showFilters, setShowFilters] = useState(false);
  const [sortBy, setSortBy] = useState<PeSortKey>("featured");
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const [selectedColors, setSelectedColors] = useState<Record<string, number>>(() =>
    Object.fromEntries(PE_PRODUCTS.map((p) => [p.id, 0])),
  );

  const [favorites, setFavorites] = useState<string[]>([]);
  const [cart, setCart] = useState<PeCartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [myStoreId, setMyStoreId] = useState(PE_STORES[0].id);

  const [quickView, setQuickView] = useState<PeProductSpec | null>(null);
  const [qvSize, setQvSize] = useState("");
  const [qvColorIdx, setQvColorIdx] = useState(0);
  const [qvQty, setQvQty] = useState(1);

  const [cartOpen, setCartOpen] = useState(false);
  const [favOpen, setFavOpen] = useState(false);
  const [storeOpen, setStoreOpen] = useState(false);
  const [promoInput, setPromoInput] = useState("");
  const [promoApplied, setPromoApplied] = useState(false);
  const [promoError, setPromoError] = useState("");

  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PePaymentMethod>("card");
  const [orderDone, setOrderDone] = useState(false);

  useEffect(() => {
    setFavorites(loadPeFavs());
    setCart(loadPeCart());
    setHydrated(true);
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setAnnouncementIdx((prev) => (prev + 1) % labels.announcements.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [labels.announcements.length]);

  useEffect(() => {
    if (!hydrated) return;
    savePeFavs(favorites);
  }, [favorites, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    savePeCart(cart);
  }, [cart, hydrated]);

  const freeShippingThreshold = currency === "USD" ? 75 : 10000;

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = PE_PRODUCTS.filter((p) => {
      const copy = labels.products[p.id];
      const matchNav = activeNav === "New Arrivals" || p.navGroups.includes(activeNav);
      const matchPill = activePill === "All" || p.category === activePill;
      const matchFit = activeFit === "All" || p.collection === activeFit;
      const matchSize = activeSizes.length === 0 || activeSizes.some((s) => p.sizes.includes(s));
      const matchSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        (copy?.subtitle ?? "").toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.collection.toLowerCase().includes(q);
      return matchNav && matchPill && matchFit && matchSize && matchSearch;
    });

    if (sortBy === "price-asc") {
      list = [...list].sort((a, b) => a.priceUsd - b.priceUsd);
    } else if (sortBy === "price-desc") {
      list = [...list].sort((a, b) => b.priceUsd - a.priceUsd);
    } else if (sortBy === "newest") {
      list = [...list].sort((a, b) => Number(b.isNew) - Number(a.isNew));
    }

    return list;
  }, [activeNav, activePill, activeFit, activeSizes, searchQuery, sortBy, labels.products]);

  const cartCount = useMemo(() => cart.reduce((acc, i) => acc + i.qty, 0), [cart]);
  const rawSubtotal = useMemo(
    () =>
      cart.reduce((acc, i) => {
        const p = PE_PRODUCTS.find((prod) => prod.id === i.id);
        if (!p) return acc;
        return acc + (currency === "USD" ? p.priceUsd : p.priceDzd) * i.qty;
      }, 0),
    [cart, currency],
  );
  const discountAmount = promoApplied ? rawSubtotal * 0.1 : 0;
  const finalSubtotal = Math.max(0, rawSubtotal - discountAmount);
  const remainingForFreeShip = Math.max(0, freeShippingThreshold - finalSubtotal);
  const freeShipPercent = Math.min(100, (finalSubtotal / freeShippingThreshold) * 100);

  const toggleFav = (id: string) => {
    setFavorites((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleSizeFilter = (size: string) => {
    setActiveSizes((prev) =>
      prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size],
    );
  };

  const addToCart = (product: PeProductSpec, size: string, colorIdx: number, qty = 1) => {
    const colorName = product.colors[colorIdx]?.name ?? product.colors[0].name;
    const key = [product.id, size, String(colorIdx)].join("|");
    setCart((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) => (i.key === key ? { ...i, qty: i.qty + qty } : i));
      }
      return [...prev, { key, id: product.id, size, colorIdx, colorName, qty }];
    });
    setQuickView(null);
    setCartOpen(true);
  };

  const updateCartQty = (key: string, delta: number) => {
    setCart((prev) =>
      prev.map((i) => (i.key === key ? { ...i, qty: i.qty + delta } : i)).filter((i) => i.qty > 0),
    );
  };

  const openQuickView = (product: PeProductSpec) => {
    setQuickView(product);
    setQvColorIdx(selectedColors[product.id] ?? 0);
    setQvSize(product.sizes[0]);
    setQvQty(1);
  };

  const handleApplyPromo = (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (promoInput.trim().toUpperCase() === PE_PROMO_CODE) {
      setPromoApplied(true);
      setPromoError("");
    } else {
      setPromoApplied(false);
      setPromoError(labels.promoError);
    }
  };

  const handleResetFilters = () => {
    setActiveNav("New Arrivals");
    setActivePill("All");
    setActiveFit("All");
    setActiveSizes([]);
    setSearchQuery("");
  };

  const badgeLabel = (b: "NEW" | "TOTAL STRETCH" | "SALE") => {
    if (b === "SALE") return labels.badgeSale;
    if (b === "TOTAL STRETCH") return labels.badgeStretch;
    return labels.badgeNew;
  };

  const myStore = PE_STORES.find((s) => s.id === myStoreId) ?? PE_STORES[0];

  return (
    <div dir={isRTL ? "rtl" : "ltr"} className="perry-ellis-shell min-h-screen antialiased overflow-x-clip">
      <div className="pe-bg-ink text-[10px] sm:text-[11px] uppercase tracking-[0.16em] py-2.5 px-4 text-center font-medium">
        {labels.announcements[announcementIdx]}
      </div>

      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b pe-border">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleResetFilters}
            className="text-base sm:text-xl font-bold tracking-[0.22em] uppercase shrink-0 min-h-[44px]"
          >
            {labels.brand}
          </button>

          <nav className="hidden lg:flex items-center gap-6 text-[11px] uppercase tracking-[0.14em] font-medium">
            {PE_NAV_CATEGORIES.map((cat) => {
              const active = activeNav === cat;
              const cls =
                cat === "Sale"
                  ? active
                    ? "py-1 border-b-2 transition-colors pe-nav-active pe-nav-sale"
                    : "py-1 border-b-2 transition-colors border-transparent pe-nav-sale"
                  : active
                    ? "py-1 border-b-2 transition-colors pe-nav-active"
                    : "py-1 border-b-2 transition-colors pe-nav-idle";
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setActiveNav(cat);
                    setActivePill("All");
                  }}
                  className={cls}
                >
                  {cat}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-1 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen((o) => !o)}
              aria-label={labels.searchAria}
              className="w-10 h-10 pe-hover-surface rounded-full flex items-center justify-center transition-colors"
            >
              <Search className="w-4 h-4 stroke-[1.75]" />
            </button>

            <button
              type="button"
              onClick={() => {
                const next: PeCurrency = currency === "USD" ? "DZD" : "USD";
                setCurrency(next);
                setPaymentMethod(next === "DZD" ? "cod" : "card");
              }}
              dir="ltr"
              className="hidden sm:inline-flex items-center px-2.5 min-h-[36px] border pe-border text-[10px] font-semibold tracking-[0.12em] uppercase pe-hover-border-ink transition-colors"
            >
              {currency}
            </button>

            <button
              type="button"
              onClick={() => setStoreOpen(true)}
              aria-label={labels.storesAria}
              className="hidden md:flex items-center gap-1.5 px-2 min-h-[36px] text-[10px] uppercase tracking-[0.12em] pe-text-muted hover:text-neutral-950 transition-colors"
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>{labels.storesLabel}</span>
            </button>

            <button
              type="button"
              onClick={() => setFavOpen(true)}
              aria-label={labels.favAria}
              className="relative w-10 h-10 pe-hover-surface rounded-full flex items-center justify-center transition-colors"
            >
              <Heart className="w-4 h-4 stroke-[1.75]" />
              {favorites.length > 0 && (
                <span className="absolute top-1 end-1 w-3.5 h-3.5 rounded-full pe-bg-navy text-[9px] font-bold flex items-center justify-center tabular-nums">
                  {favorites.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={labels.bagAria}
              className="relative h-10 px-2 pe-hover-surface rounded-full transition-colors flex items-center gap-1"
            >
              <ShoppingBag className="w-4 h-4 stroke-[1.75]" />
              <span className="w-4 h-4 rounded-full pe-bg-ink text-[9px] font-bold flex items-center justify-center tabular-nums">
                {cartCount}
              </span>
            </button>
          </div>
        </div>

        {searchOpen && (
          <div className="border-t pe-border pe-bg-surface px-4 py-3">
            <div className="max-w-2xl mx-auto flex items-center gap-3 bg-white border pe-border px-4 h-11">
              <Search className="w-4 h-4 pe-text-muted shrink-0" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={labels.searchPlaceholder}
                className="w-full text-xs outline-none bg-transparent"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label={labels.closeAria}
                  className="p-1"
                >
                  <X className="w-3.5 h-3.5 pe-text-muted" />
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      <section className="border-b pe-border pe-bg-surface">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-12 sm:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <p className="text-[11px] uppercase tracking-[0.22em] pe-text-navy font-semibold">
              {labels.heroKicker}
            </p>
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight">
              {activeNav === "New Arrivals" ? labels.heroDefaultTitle : activeNav}
            </h1>
            <p className="text-sm pe-text-muted max-w-xl leading-relaxed">{labels.heroBody}</p>

            <div className="flex flex-wrap gap-2 pt-2">
              {PE_HERO_PILLS.map((pill) => {
                const active = activePill === pill;
                return (
                  <button
                    key={pill}
                    type="button"
                    onClick={() => setActivePill(pill)}
                    className={
                      active
                        ? "px-4 min-h-[40px] sm:min-h-[36px] text-[11px] uppercase tracking-[0.12em] font-medium border pe-pill-active"
                        : "px-4 min-h-[40px] sm:min-h-[36px] text-[11px] uppercase tracking-[0.12em] font-medium border pe-pill-idle"
                    }
                  >
                    {pill}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => {
                  const next: PeCurrency = currency === "USD" ? "DZD" : "USD";
                  setCurrency(next);
                  setPaymentMethod(next === "DZD" ? "cod" : "card");
                }}
                dir="ltr"
                className="sm:hidden px-3 min-h-[40px] text-[10px] font-semibold uppercase tracking-[0.12em] border pe-pill-idle"
              >
                {currency}
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 hidden lg:flex items-center justify-center bg-white border pe-border p-6 h-56">
            <GarmentSVG type="blazer" swatchHex={PE_HERO_VISUAL.blazerHex} alt={labels.heroDefaultTitle} className="w-44 h-44" />
            <GarmentSVG type="resort-shirt" swatchHex={PE_HERO_VISUAL.shirtHex} alt={labels.heroDefaultTitle} className="w-44 h-44 -ms-8" />
          </div>
        </div>
      </section>

      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-6 pb-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pe-border pb-4">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-semibold uppercase tracking-[0.12em] tabular-nums">
              {filteredProducts.length}{" "}
              {filteredProducts.length === 1 ? labels.productSingular : labels.productPlural}
            </span>

            <span className="pe-text-divider">|</span>

            <div className="flex flex-wrap items-center gap-1.5">
              {PE_FIT_COLLECTIONS.map((fit) => {
                const active = activeFit === fit;
                return (
                  <button
                    key={fit}
                    type="button"
                    onClick={() => setActiveFit(fit)}
                    className={
                      active
                        ? "px-3 min-h-[32px] text-[10px] uppercase tracking-[0.1em] font-medium rounded-full border pe-fit-active"
                        : "px-3 min-h-[32px] text-[10px] uppercase tracking-[0.1em] font-medium rounded-full border pe-fit-idle"
                    }
                  >
                    {fit}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setShowFilters((s) => !s)}
              className="inline-flex items-center gap-2 px-3.5 min-h-[40px] sm:min-h-[36px] border pe-border-mid text-[11px] uppercase tracking-[0.1em] font-medium pe-hover-border-ink transition-colors"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>{labels.sizeLabel}</span>
              {activeSizes.length > 0 && (
                <span className="tabular-nums">({activeSizes.length})</span>
              )}
              <ChevronDown className={showFilters ? "w-3.5 h-3.5 rotate-180 transition-transform" : "w-3.5 h-3.5 transition-transform"} />
            </button>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as PeSortKey)}
              className="min-h-[40px] sm:min-h-[36px] px-3 border pe-border-mid text-[11px] uppercase tracking-[0.1em] font-medium bg-white outline-none pe-focus-ink"
            >
              <option value="featured">{labels.sortFeatured}</option>
              <option value="newest">{labels.sortNewest}</option>
              <option value="price-asc">{labels.sortPriceAsc}</option>
              <option value="price-desc">{labels.sortPriceDesc}</option>
            </select>
          </div>
        </div>

        {showFilters && (
          <div className="pe-bg-surface border-b pe-border p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] uppercase tracking-[0.14em] pe-text-muted font-semibold me-2">
                {labels.filterBySize}
              </span>
              {PE_ALL_SIZES.map((sz) => {
                const active = activeSizes.includes(sz);
                return (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => toggleSizeFilter(sz)}
                    className={
                      active
                        ? "min-w-[40px] min-h-[36px] px-2 text-[11px] font-medium border pe-pill-active"
                        : "min-w-[40px] min-h-[36px] px-2 text-[11px] font-medium border pe-pill-idle"
                    }
                  >
                    {sz}
                  </button>
                );
              })}
            </div>
            {activeSizes.length > 0 && (
              <button
                type="button"
                onClick={() => setActiveSizes([])}
                className="text-[10px] uppercase tracking-[0.14em] pe-text-sale font-semibold underline min-h-[36px]"
              >
                {labels.clearSizes}
              </button>
            )}
          </div>
        )}
      </section>

      <main className="max-w-[1440px] mx-auto px-4 sm:px-8 pb-20">
        {filteredProducts.length === 0 ? (
          <div className="py-20 text-center space-y-3 border pe-border pe-bg-surface">
            <p className="text-sm font-semibold">{labels.noMatches}</p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="px-6 h-11 pe-btn-ink text-[11px] uppercase tracking-[0.14em]"
            >
              {labels.resetFilters}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 sm:gap-x-6 gap-y-10">
            {filteredProducts.map((product) => {
              const colorIdx = selectedColors[product.id] ?? 0;
              const activeColor = product.colors[colorIdx] ?? product.colors[0];
              const isFav = favorites.includes(product.id);
              const copy = labels.products[product.id];

              return (
                <article key={product.id} className="group flex flex-col justify-between">
                  <div>
                    <div className="relative pe-bg-surface aspect-[4/5] p-4 flex items-center justify-center overflow-hidden mb-3">
                      <div className="absolute top-3 start-3 flex flex-col gap-1 z-10">
                        {product.badges.map((b) => (
                          <span
                            key={b}
                            className={
                              b === "SALE"
                                ? "px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.12em] pe-bg-sale"
                                : b === "TOTAL STRETCH"
                                  ? "px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.12em] pe-bg-navy"
                                  : "px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.12em] pe-bg-ink"
                            }
                          >
                            {badgeLabel(b)}
                          </span>
                        ))}
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleFav(product.id)}
                        aria-label={labels.favAria}
                        className="absolute top-3 end-3 z-10 w-8 h-8 bg-white/90 hover:bg-white rounded-full flex items-center justify-center transition-colors"
                      >
                        <Heart className={isFav ? "w-3.5 h-3.5 pe-heart-active" : "w-3.5 h-3.5"} />
                      </button>

                      <button
                        type="button"
                        onClick={() => openQuickView(product)}
                        className="w-full h-full flex items-center justify-center transition-transform duration-300 group-hover:scale-105"
                      >
                        <GarmentSVG type={product.garmentType} swatchHex={activeColor.hex} alt={product.name} />
                      </button>

                      <div className="absolute inset-x-0 bottom-0 p-2.5 translate-y-full group-hover:translate-y-0 transition-transform duration-200 hidden sm:block">
                        <button
                          type="button"
                          onClick={() => openQuickView(product)}
                          className="w-full h-9 pe-btn-ink text-[10px] font-semibold uppercase tracking-[0.16em]"
                        >
                          {labels.quickView}
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 mb-2 flex-wrap">
                      {product.colors.map((c, idx) => (
                        <button
                          key={c.id}
                          type="button"
                          title={c.name}
                          aria-label={c.name}
                          onClick={() => setSelectedColors((prev) => ({ ...prev, [product.id]: idx }))}
                          className={
                            idx === colorIdx
                              ? "w-5 h-5 rounded-full p-0.5 border transition-all pe-border-ink scale-110"
                              : "w-5 h-5 rounded-full p-0.5 border transition-all border-transparent hover:border-neutral-400"
                          }
                        >
                          <span
                            className="block w-full h-full rounded-full border border-black/10"
                            style={peSwatchStyle(c.hex)}
                          />
                        </button>
                      ))}
                      <span className="text-[10px] pe-text-muted ms-1 truncate">{activeColor.name}</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => openQuickView(product)}
                      className="text-start block w-full"
                    >
                      <h3 className="text-xs sm:text-sm font-semibold pe-hover-navy transition-colors leading-snug">
                        {product.name}
                      </h3>
                      <p className="text-[11px] pe-text-muted mt-0.5 truncate">
                        {copy?.subtitle ?? ""}
                      </p>
                    </button>
                  </div>

                  <div className="flex items-center justify-between mt-2.5 pt-2 border-t pe-border-soft gap-2">
                    <div className="flex items-center gap-2" dir="ltr">
                      <span
                        className={
                          product.onSale
                            ? "text-xs sm:text-sm font-bold tabular-nums pe-text-sale"
                            : "text-xs sm:text-sm font-bold tabular-nums"
                        }
                      >
                        {formatPeMoney(product.priceUsd, product.priceDzd, currency)}
                      </span>
                      {product.compareUsd && product.compareDzd && (
                        <span className="text-[11px] pe-text-muted line-through tabular-nums">
                          {formatPeMoney(product.compareUsd, product.compareDzd, currency)}
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => openQuickView(product)}
                      className="text-[10px] font-semibold uppercase tracking-[0.12em] pe-text-navy hover:underline sm:hidden min-h-[32px]"
                    >
                      {labels.addMobile}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      <footer className="pe-bg-ink py-12 px-4 sm:px-8">
        <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-center sm:text-start">
            <p className="text-base font-bold tracking-[0.22em] uppercase">{labels.brand}</p>
            <p className="text-[11px] text-white/60 mt-1">
              {labels.footerStoreLabel} {myStore.name}
            </p>
          </div>
          <p className="text-[10px] uppercase tracking-[0.18em] text-white/50 text-center sm:text-end">
            {labels.footerCopyPre} <strong className="text-white">{PE_PROMO_CODE}</strong>{" "}
            {labels.footerCopyPost}
          </p>
        </div>
      </footer>

      {quickView && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div onClick={() => setQuickView(null)} className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
          <div className="relative bg-white w-full max-w-3xl max-h-[92vh] overflow-y-auto grid grid-cols-1 md:grid-cols-2 border pe-border">
            <button
              type="button"
              onClick={() => setQuickView(null)}
              aria-label={labels.closeAria}
              className="absolute top-3 end-3 z-10 w-10 h-10 bg-white pe-hover-surface rounded-full flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="pe-bg-surface p-8 flex items-center justify-center min-h-[280px]">
              <GarmentSVG
                type={quickView.garmentType}
                swatchHex={quickView.colors[qvColorIdx]?.hex ?? quickView.colors[0].hex}
                alt={quickView.name}
                className="w-60 h-68"
              />
            </div>

            <div className="p-6 sm:p-8 flex flex-col justify-between space-y-5">
              <div className="space-y-4">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.18em] pe-text-navy font-semibold">
                    {quickView.collection} · {quickView.category}
                  </p>
                  <h2 className="text-2xl font-bold tracking-tight mt-1">{quickView.name}</h2>
                  <div className="flex items-center gap-2 mt-2" dir="ltr">
                    <span className={quickView.onSale ? "text-lg font-bold tabular-nums pe-text-sale" : "text-lg font-bold tabular-nums"}>
                      {formatPeMoney(quickView.priceUsd, quickView.priceDzd, currency)}
                    </span>
                    {quickView.compareUsd && quickView.compareDzd && (
                      <span className="text-sm pe-text-muted line-through tabular-nums">
                        {formatPeMoney(quickView.compareUsd, quickView.compareDzd, currency)}
                      </span>
                    )}
                  </div>
                </div>

                <div>
                  <p className="text-[10px] uppercase tracking-[0.14em] pe-text-muted font-semibold mb-2">
                    {labels.colorLabel}{" "}
                    <span className="text-neutral-950">{quickView.colors[qvColorIdx]?.name}</span>
                  </p>
                  <div className="flex items-center gap-2">
                    {quickView.colors.map((c, idx) => (
                      <button
                        key={c.id}
                        type="button"
                        aria-label={c.name}
                        onClick={() => setQvColorIdx(idx)}
                        className={
                          idx === qvColorIdx
                            ? "w-8 h-8 rounded-full p-0.5 border pe-border-ink"
                            : "w-8 h-8 rounded-full p-0.5 border pe-border-mid"
                        }
                      >
                        <span
                          className="block w-full h-full rounded-full border border-black/10"
                          style={peSwatchStyle(c.hex)}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-[10px] uppercase tracking-[0.14em] pe-text-muted font-semibold mb-2">
                    {labels.selectSize}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {quickView.sizes.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setQvSize(s)}
                        className={
                          qvSize === s
                            ? "min-w-[44px] h-10 px-3 text-xs font-semibold border pe-pill-active"
                            : "min-w-[44px] h-10 px-3 text-xs font-semibold border pe-pill-idle"
                        }
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pe-bg-surface p-3.5 text-xs space-y-1.5 pe-text-muted">
                  <p>
                    <strong className="text-neutral-950">{labels.fabricLabel}</strong>{" "}
                    {labels.products[quickView.id]?.fabric ?? ""}
                  </p>
                  <p>
                    <strong className="text-neutral-950">{labels.fitLabel}</strong>{" "}
                    {labels.products[quickView.id]?.fitNote ?? ""}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <div className="flex items-center border pe-border-mid h-11">
                  <button
                    type="button"
                    aria-label="-"
                    onClick={() => setQvQty((q) => Math.max(1, q - 1))}
                    className="w-10 h-full flex items-center justify-center pe-hover-surface"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-8 text-center text-xs font-semibold tabular-nums">{qvQty}</span>
                  <button
                    type="button"
                    aria-label="+"
                    onClick={() => setQvQty((q) => q + 1)}
                    className="w-10 h-full flex items-center justify-center pe-hover-surface"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => addToCart(quickView, qvSize || quickView.sizes[0], qvColorIdx, qvQty)}
                  className="flex-1 h-11 pe-btn-ink text-[11px] font-semibold uppercase tracking-[0.16em]"
                >
                  {labels.addToBag}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {cartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div onClick={() => setCartOpen(false)} className="absolute inset-0 bg-black/45" />
          <div className="relative w-full max-w-md bg-white h-full flex flex-col border-s pe-border">
            <div className="p-5 border-b pe-border flex items-center justify-between">
              <h3 className="text-sm font-bold uppercase tracking-[0.16em] tabular-nums">
                {labels.bagTitle} ({cartCount})
              </h3>
              <button
                type="button"
                aria-label={labels.closeAria}
                onClick={() => setCartOpen(false)}
                className="w-9 h-9 pe-hover-surface rounded-full flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-5 py-3 pe-bg-surface border-b pe-border space-y-2">
              <div className="flex items-center gap-2 text-[11px] font-medium">
                <Truck className="w-3.5 h-3.5 pe-text-navy shrink-0" />
                {remainingForFreeShip === 0 ? (
                  <span className="pe-text-navy font-semibold">{labels.freeShipUnlocked}</span>
                ) : (
                  <span>
                    {labels.freeShipPre}{" "}
                    <strong dir="ltr" className="tabular-nums">
                      {formatPeSingle(remainingForFreeShip, currency)}
                    </strong>{" "}
                    {labels.freeShipPost}
                  </span>
                )}
              </div>
              <div className="w-full h-1.5 pe-bg-track overflow-hidden">
                <div
                  className="h-full pe-bg-navy transition-all duration-300"
                  style={peProgressStyle(freeShipPercent)}
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {cart.length === 0 ? (
                <p className="text-xs pe-text-muted text-center py-12">{labels.bagEmpty}</p>
              ) : (
                cart.map((item) => {
                  const p = PE_PRODUCTS.find((prod) => prod.id === item.id);
                  if (!p) return null;
                  const unitPrice = currency === "USD" ? p.priceUsd : p.priceDzd;
                  return (
                    <div key={item.key} className="flex gap-3.5 border-b pe-border-soft pb-4">
                      <div className="w-16 h-20 pe-bg-surface flex items-center justify-center shrink-0 p-1">
                        <GarmentSVG
                          type={p.garmentType}
                          swatchHex={p.colors[item.colorIdx]?.hex ?? p.colors[0].hex}
                          alt={p.name}
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold truncate">{p.name}</p>
                        <p className="text-[11px] pe-text-muted mt-0.5">
                          {item.colorName} · {labels.sizePrefix} {item.size}
                        </p>
                        <div className="flex items-center justify-between mt-2.5">
                          <div className="flex items-center border pe-border-mid">
                            <button
                              type="button"
                              aria-label="-"
                              onClick={() => updateCartQty(item.key, -1)}
                              className="w-7 h-7 flex items-center justify-center pe-hover-surface"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="w-6 text-center text-[11px] font-semibold tabular-nums">
                              {item.qty}
                            </span>
                            <button
                              type="button"
                              aria-label="+"
                              onClick={() => updateCartQty(item.key, 1)}
                              className="w-7 h-7 flex items-center justify-center pe-hover-surface"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold tabular-nums" dir="ltr">
                              {formatPeSingle(unitPrice * item.qty, currency)}
                            </span>
                            <button
                              type="button"
                              aria-label={labels.removeAria}
                              onClick={() => updateCartQty(item.key, -item.qty)}
                              className="pe-text-muted pe-hover-sale p-1"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {cart.length > 0 && (
              <div className="p-5 border-t pe-border space-y-4 bg-white">
                <form onSubmit={handleApplyPromo} className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="w-3.5 h-3.5 pe-text-muted absolute start-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value)}
                      placeholder={labels.promoPlaceholder}
                      className="w-full h-10 ps-8 pe-3 border pe-border-mid text-xs uppercase outline-none pe-focus-ink"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-4 h-10 border pe-btn-outline text-[10px] font-semibold uppercase tracking-[0.12em]"
                  >
                    {labels.promoApply}
                  </button>
                </form>
                {promoError && <p className="text-[11px] pe-text-sale">{promoError}</p>}
                {promoApplied && (
                  <p className="text-[11px] pe-text-navy font-medium flex items-center gap-1">
                    <Check className="w-3.5 h-3.5" />
                    <span>{labels.promoApplied}</span>
                  </p>
                )}

                <div className="space-y-1 text-xs">
                  {promoApplied && (
                    <div className="flex justify-between pe-text-navy">
                      <span>{labels.discountLabel}</span>
                      <span dir="ltr" className="tabular-nums">
                        {formatPeDiscount(discountAmount, currency)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm font-bold pt-1">
                    <span>{labels.subtotalLabel}</span>
                    <span className="tabular-nums" dir="ltr">
                      {formatPeSingle(finalSubtotal, currency)}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setCartOpen(false);
                    setOrderDone(false);
                    setCheckoutOpen(true);
                  }}
                  className="w-full h-11 pe-btn-ink text-[11px] font-semibold uppercase tracking-[0.16em] flex items-center justify-center gap-2"
                >
                  <span>{labels.proceedCheckout}</span>
                  <ArrowRight className={isRTL ? "w-3.5 h-3.5 rotate-180" : "w-3.5 h-3.5"} />
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {favOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div onClick={() => setFavOpen(false)} className="absolute inset-0 bg-black/45" />
          <div className="relative w-full max-w-sm bg-white h-full flex flex-col border-s pe-border">
            <div className="p-5 border-b pe-border flex items-center justify-between">
              <h3 className="text-sm font-bold uppercase tracking-[0.16em] tabular-nums">
                {labels.favTitle} ({favorites.length})
              </h3>
              <button
                type="button"
                aria-label={labels.closeAria}
                onClick={() => setFavOpen(false)}
                className="w-9 h-9 pe-hover-surface rounded-full flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {favorites.length === 0 ? (
                <p className="text-xs pe-text-muted text-center py-10">{labels.favEmpty}</p>
              ) : (
                favorites.map((fid) => {
                  const p = PE_PRODUCTS.find((item) => item.id === fid);
                  if (!p) return null;
                  return (
                    <div key={p.id} className="flex items-center gap-3 border-b pe-border-soft pb-3">
                      <div className="w-14 h-16 pe-bg-surface p-1 flex items-center justify-center shrink-0">
                        <GarmentSVG type={p.garmentType} swatchHex={p.colors[0].hex} alt={p.name} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold truncate">{p.name}</p>
                        <p className="text-[11px] pe-text-muted tabular-nums" dir="ltr">
                          {formatPeMoney(p.priceUsd, p.priceDzd, currency)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          addToCart(p, p.sizes[0], 0, 1);
                          setFavOpen(false);
                        }}
                        className="px-3 h-9 pe-btn-ink text-[10px] font-semibold uppercase tracking-wider shrink-0"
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

      {storeOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div onClick={() => setStoreOpen(false)} className="absolute inset-0 bg-black/50" />
          <div className="relative bg-white w-full max-w-lg border pe-border p-6 space-y-5">
            <div className="flex items-center justify-between border-b pe-border pb-3">
              <h3 className="text-sm font-bold uppercase tracking-[0.16em] flex items-center gap-2">
                <MapPin className="w-4 h-4 pe-text-navy" />
                <span>{labels.storeLocatorTitle}</span>
              </h3>
              <button
                type="button"
                aria-label={labels.closeAria}
                onClick={() => setStoreOpen(false)}
                className="w-9 h-9 pe-hover-surface rounded-full flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3 max-h-[60vh] overflow-y-auto">
              {PE_STORES.map((st) => {
                const isSelected = st.id === myStoreId;
                return (
                  <div
                    key={st.id}
                    className={
                      isSelected
                        ? "p-4 border transition-colors pe-border-navy pe-bg-surface"
                        : "p-4 border transition-colors pe-border"
                    }
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-[10px] uppercase tracking-[0.12em] pe-text-navy font-semibold">
                          {st.type}
                        </p>
                        <p className="text-sm font-bold mt-0.5">{st.name}</p>
                        <p className="text-xs pe-text-muted mt-1">{st.address}</p>
                        <p className="text-[11px] pe-text-muted mt-1 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          <span>{st.hours}</span>
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setMyStoreId(st.id)}
                        className={
                          isSelected
                            ? "px-3 h-9 text-[10px] font-semibold uppercase tracking-wider shrink-0 border pe-fit-active"
                            : "px-3 h-9 text-[10px] font-semibold uppercase tracking-wider shrink-0 border pe-pill-idle"
                        }
                      >
                        {isSelected ? labels.myStoreLabel : labels.selectLabel}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {checkoutOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div onClick={() => setCheckoutOpen(false)} className="absolute inset-0 bg-black/55" />
          <div className="relative bg-white w-full max-w-md border pe-border p-6 sm:p-8 text-center space-y-5">
            {orderDone ? (
              <>
                <CheckCircle2 className="w-11 h-11 pe-text-navy mx-auto" />
                <h3 className="text-xl font-bold tracking-tight">{labels.orderConfirmedTitle}</h3>
                <p className="text-xs pe-text-muted leading-relaxed">
                  {labels.orderConfirmedPre}
                  {paymentMethod === "cod" ? labels.payCod : labels.payCard}
                  {labels.orderConfirmedPost}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setCart([]);
                    setPromoApplied(false);
                    setPromoInput("");
                    setCheckoutOpen(false);
                  }}
                  className="px-8 h-11 pe-btn-ink text-[11px] font-semibold uppercase tracking-[0.16em]"
                >
                  {labels.continueShopping}
                </button>
              </>
            ) : (
              <>
                <h3 className="text-lg font-bold uppercase tracking-[0.14em]">{labels.checkoutTitle}</h3>
                <p className="text-xs pe-text-muted">
                  {labels.orderTotalLabel}{" "}
                  <strong className="text-neutral-950 tabular-nums" dir="ltr">
                    {formatPeSingle(finalSubtotal, currency)}
                  </strong>
                </p>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("card")}
                    className={
                      paymentMethod === "card"
                        ? "h-11 border font-semibold pe-pill-active"
                        : "h-11 border font-semibold pe-border-mid"
                    }
                  >
                    {labels.payCard}
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("cod")}
                    className={
                      paymentMethod === "cod"
                        ? "h-11 border font-semibold pe-pill-active"
                        : "h-11 border font-semibold pe-border-mid"
                    }
                  >
                    {labels.payCod}
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setOrderDone(true)}
                  className="w-full h-11 pe-btn-navy text-[11px] font-semibold uppercase tracking-[0.16em]"
                >
                  {labels.placeOrder}
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
