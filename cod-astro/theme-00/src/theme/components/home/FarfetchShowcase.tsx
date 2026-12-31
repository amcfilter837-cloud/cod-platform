import React, { useEffect, useMemo, useState } from "react";
import ProductActionButtons from "@/theme/components/checkout/ProductActionButtons";
import { triggerPartixQuickOrder } from "@/theme/components/checkout/PartixCheckoutProvider";
import {
  Banknote,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  CreditCard,
  Eye,
  Heart,
  Minus,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import {
  FF_ALGERIA_WILAYAS,
  FF_DEPT_KEYS,
  FF_DOMICILE_FEE_DZD,
  FF_DOMICILE_FEE_USD,
  FF_FREE_SHIPPING_USD,
  FF_PRODUCTS,
  FF_STOPDESK_FEE_DZD,
  FF_STOPDESK_FEE_USD,
  FF_STYLE_KEYS,
  FF_SUB_CAT_KEYS,
  FF_SVG_TOKENS,
  FF_UNIQUE_BRANDS,
  FF_USD_TO_DZD,
  ffCurrencyToggleLabel,
  ffFeeText,
  ffFormatDiscountPct,
  ffFormatPrice,
  ffGridClass,
  ffProgressStyle,
  ffSwatchStyle,
  generateFarfetchRef,
  loadFfCart,
  loadFfWishlist,
  saveFfCart,
  saveFfWishlist,
  type FfCartItem,
  type FfCurrency,
  type FfDeliveryMode,
  type FfDeptKey,
  type FfPaymentMode,
  type FfProductSpec,
  type FfSilhouette,
  type FfSortKey,
  type FfStyleKey,
  type FfSubCatKey,
} from "@/theme/showcases/farfetch-data";

export interface FfProductCopy {
  title: string;
  dimensions: string;
  material: string;
  care: [string, string];
}

export interface FarfetchLabels {
  brand: string;
  depts: Record<FfDeptKey, string>;
  subCats: Record<FfSubCatKey, string>;
  styles: Record<FfStyleKey, string>;
  currencyAria: string;
  searchAria: string;
  closeSearchAria: string;
  searchPlaceholder: string;
  clearText: string;
  wishlistAria: string;
  bagAria: string;
  closeAria: string;
  breadcrumbHome: string;
  pageTitle: string;
  introPre: string;
  introMore: string;
  readMore: string;
  readLess: string;
  filterBtn: string;
  productUnit: string;
  clearAll: string;
  sortLabel: string;
  sortPopular: string;
  sortNewest: string;
  sortPriceAsc: string;
  sortPriceDesc: string;
  sortDiscount: string;
  filterTitle: string;
  saleOnly: string;
  newSeasonOnly: string;
  bagTypeTitle: string;
  brandTitle: string;
  showCountPre: string;
  noMatches: string;
  resetAll: string;
  newSeasonBadge: string;
  quickViewAria: string;
  addToBagShort: string;
  addToBagFull: string;
  addShort: string;
  saveFavAria: string;
  colorLabel: string;
  dimensionsLabel: string;
  materialLabel: string;
  wishlistTitle: string;
  wishlistEmpty: string;
  bagTitle: string;
  bagEmpty: string;
  freeShipUnlocked: string;
  freeShipPre: string;
  freeShipPost: string;
  subtotalLabel: string;
  checkoutCta: string;
  checkoutTitle: string;
  fullNameLabel: string;
  fullNamePlaceholder: string;
  phoneLabel: string;
  phonePlaceholder: string;
  wilayaLabel: string;
  addressLabel: string;
  addressPlaceholder: string;
  domicileTitle: string;
  stopDeskTitle: string;
  payCod: string;
  payCard: string;
  itemsLabel: string;
  singleFeeLabel: string;
  freeLabel: string;
  finalTotalLabel: string;
  confirmOrderBtn: string;
  orderSuccessTitle: string;
  orderRefLabel: string;
  orderCustomerLabel: string;
  orderWilayaLabel: string;
  orderDeliveryLabel: string;
  orderPaymentLabel: string;
  orderTotalLabel: string;
  backToShop: string;
  toastRemoved: string;
  toastFavAddedPre: string;
  toastFavAddedPost: string;
  toastCartAddedPre: string;
  toastCartAddedPost: string;
  guarantees: Array<{ title: string; sub: string }>;
  footerCopy: string;
  products: Record<string, FfProductCopy>;
}

interface Props {
  isRTL: boolean;
  labels: FarfetchLabels;
}

interface HandbagSVGProps {
  silhouette: FfSilhouette;
  bodyHex: string;
  trimHex: string;
  hardwareHex: string;
  className?: string;
}

function HandbagSVG({
  silhouette,
  bodyHex,
  trimHex,
  hardwareHex,
  className = "w-full h-full",
}: HandbagSVGProps) {
  return (
    <svg
      viewBox="0 0 220 200"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <ellipse cx="110" cy="178" rx="64" ry="8" fill={FF_SVG_TOKENS.ink} fillOpacity="0.08" />

      {(silhouette === "tote" || silhouette === "tote-monogram") && (
        <g>
          <path d="M76 74V40C76 22 144 22 144 40V74" stroke={trimHex} strokeWidth="7" strokeLinecap="round" />
          <path d="M76 74V40C76 22 144 22 144 40V74" stroke={FF_SVG_TOKENS.white} strokeOpacity="0.14" strokeWidth="1.2" strokeDasharray="3 4" />
          <path
            d="M46 70H174L162 168C161.4 172 158 175 154 175H66C62 175 58.6 172 58 168L46 70Z"
            fill={bodyHex}
            stroke={trimHex}
            strokeWidth="1.8"
          />
          {silhouette === "tote-monogram" && (
            <g opacity="0.18" fill={trimHex}>
              <circle cx="80" cy="102" r="3" />
              <circle cx="110" cy="102" r="3" />
              <circle cx="140" cy="102" r="3" />
              <circle cx="95" cy="126" r="3" />
              <circle cx="125" cy="126" r="3" />
              <circle cx="80" cy="150" r="3" />
              <circle cx="110" cy="150" r="3" />
              <circle cx="140" cy="150" r="3" />
            </g>
          )}
          <path d="M46 70H174L172 84H48L46 70Z" fill={trimHex} fillOpacity="0.88" />
          <rect x="102" y="75" width="16" height="12" rx="2" fill={hardwareHex} />
          <line x1="60" y1="86" x2="68" y2="168" stroke={FF_SVG_TOKENS.white} strokeOpacity="0.22" strokeWidth="1" strokeDasharray="3 3" />
          <line x1="160" y1="86" x2="152" y2="168" stroke={FF_SVG_TOKENS.white} strokeOpacity="0.22" strokeWidth="1" strokeDasharray="3 3" />
        </g>
      )}

      {silhouette === "mini-handle" && (
        <g>
          <path d="M84 88V58C84 42 136 42 136 58V88" stroke={trimHex} strokeWidth="9" strokeLinecap="round" />
          <path
            d="M66 86H154L164 166C164.5 170 161 174 157 174H63C59 174 55.5 170 56 166L66 86Z"
            fill={bodyHex}
            stroke={trimHex}
            strokeWidth="1.8"
          />
          <path d="M66 86H154L148 128H72L66 86Z" fill={trimHex} fillOpacity="0.22" stroke={trimHex} strokeWidth="1.2" />
          <circle cx="110" cy="128" r="6" fill={hardwareHex} />
          <rect x="70" y="173" width="10" height="3" rx="1" fill={hardwareHex} />
          <rect x="140" y="173" width="10" height="3" rx="1" fill={hardwareHex} />
        </g>
      )}

      {(silhouette === "quilted-flap" || silhouette === "clutch-crystal") && (
        <g>
          <path d="M62 82C62 42 158 42 158 82" stroke={hardwareHex} strokeWidth="3.5" strokeDasharray="5 3" fill="none" />
          <rect x="44" y="80" width="132" height="90" rx="10" fill={bodyHex} stroke={trimHex} strokeWidth="1.8" />
          <path d="M44 90C44 84.5 48.5 80 54 80H166C171.5 80 176 84.5 176 90V122L110 134L44 122V90Z" fill={bodyHex} stroke={trimHex} strokeWidth="1.5" />
          {silhouette === "quilted-flap" ? (
            <g stroke={FF_SVG_TOKENS.white} strokeOpacity="0.16" strokeWidth="1.1">
              <line x1="64" y1="82" x2="108" y2="168" />
              <line x1="94" y1="82" x2="138" y2="168" />
              <line x1="124" y1="82" x2="168" y2="168" />
              <line x1="154" y1="82" x2="110" y2="168" />
              <line x1="124" y1="82" x2="80" y2="168" />
              <line x1="94" y1="82" x2="50" y2="168" />
            </g>
          ) : (
            <g fill={FF_SVG_TOKENS.white} fillOpacity="0.72">
              <circle cx="68" cy="102" r="2" />
              <circle cx="96" cy="96" r="1.8" />
              <circle cx="124" cy="96" r="1.8" />
              <circle cx="152" cy="102" r="2" />
              <circle cx="76" cy="148" r="2" />
              <circle cx="110" cy="154" r="2" />
              <circle cx="144" cy="148" r="2" />
            </g>
          )}
          <rect x="100" y="120" width="20" height="14" rx="3" fill={hardwareHex} />
          <rect x="107" y="124" width="6" height="6" rx="1" fill={trimHex} />
        </g>
      )}

      {silhouette === "structured-shoulder" && (
        <g>
          <path d="M58 84C58 38 162 38 162 84" stroke={trimHex} strokeWidth="6" strokeLinecap="round" fill="none" />
          <rect x="46" y="82" width="128" height="90" rx="14" fill={bodyHex} stroke={trimHex} strokeWidth="1.8" />
          <path d="M46 112H174" stroke={trimHex} strokeOpacity="0.55" strokeWidth="1.5" />
          <rect x="54" y="79" width="10" height="12" rx="2" fill={hardwareHex} />
          <rect x="156" y="79" width="10" height="12" rx="2" fill={hardwareHex} />
          <rect x="101" y="106" width="18" height="10" rx="2" fill={hardwareHex} />
        </g>
      )}

      {silhouette === "bowling" && (
        <g>
          <path d="M78 88V58C78 44 142 44 142 58V88" stroke={trimHex} strokeWidth="7" strokeLinecap="round" />
          <rect x="42" y="86" width="136" height="86" rx="34" fill={bodyHex} stroke={trimHex} strokeWidth="1.8" />
          <path d="M62 96H158" stroke={hardwareHex} strokeWidth="3" strokeLinecap="round" strokeDasharray="4 2" />
          <rect x="96" y="124" width="28" height="8" rx="1.5" fill={hardwareHex} />
        </g>
      )}

      {silhouette === "woven" && (
        <g>
          <path d="M72 78C72 34 148 34 148 78" stroke={trimHex} strokeWidth="8" strokeLinecap="round" />
          <path d="M42 74H178L162 170H58L42 74Z" fill={bodyHex} stroke={trimHex} strokeWidth="1.8" />
          <g stroke={trimHex} strokeOpacity="0.45" strokeWidth="2.2">
            <line x1="60" y1="74" x2="72" y2="170" />
            <line x1="84" y1="74" x2="90" y2="170" />
            <line x1="110" y1="74" x2="110" y2="170" />
            <line x1="136" y1="74" x2="130" y2="170" />
            <line x1="160" y1="74" x2="148" y2="170" />
            <line x1="46" y1="96" x2="174" y2="96" />
            <line x1="50" y1="118" x2="170" y2="118" />
            <line x1="54" y1="140" x2="166" y2="140" />
            <line x1="56" y1="158" x2="164" y2="158" />
          </g>
        </g>
      )}

      {silhouette === "backpack" && (
        <g>
          <path d="M96 42V28C96 22 124 22 124 28V42" stroke={trimHex} strokeWidth="6" strokeLinecap="round" />
          <path
            d="M64 78C64 46 84 36 110 36C136 36 156 46 156 78V166C156 172 151 176 145 176H75C69 176 64 172 64 166V78Z"
            fill={bodyHex}
            stroke={trimHex}
            strokeWidth="2"
          />
          <rect x="74" y="106" width="72" height="58" rx="10" fill={trimHex} fillOpacity="0.22" stroke={trimHex} strokeWidth="1.5" />
          <line x1="78" y1="120" x2="142" y2="120" stroke={hardwareHex} strokeWidth="2.8" strokeLinecap="round" />
          <rect x="86" y="132" width="12" height="10" fill={FF_SVG_TOKENS.ink} fillOpacity="0.28" />
          <rect x="110" y="132" width="12" height="10" fill={FF_SVG_TOKENS.ink} fillOpacity="0.28" />
          <rect x="98" y="142" width="12" height="10" fill={FF_SVG_TOKENS.ink} fillOpacity="0.28" />
        </g>
      )}
    </svg>
  );
}

interface ConfirmedOrder {
  ref: string;
  customer: string;
  wilaya: string;
  deliveryMethod: FfDeliveryMode;
  paymentMethod: FfPaymentMode;
  totalText: string;
}

export default function FarfetchShowcase({ isRTL, labels }: Props) {
  const [activeDept, setActiveDept] = useState<FfDeptKey>("women");
  const [activeSubCat, setActiveSubCat] = useState<FfSubCatKey>("bags");
  const [selectedStyle, setSelectedStyle] = useState<FfStyleKey>("all");
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [saleOnly, setSaleOnly] = useState(false);
  const [newSeasonOnly, setNewSeasonOnly] = useState(false);
  const [sortBy, setSortBy] = useState<FfSortKey>("popular");
  const [currency, setCurrency] = useState<FfCurrency>("USD");

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [readMoreExpanded, setReadMoreExpanded] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);

  const [quickViewProduct, setQuickViewProduct] = useState<FfProductSpec | null>(null);
  const [quickViewSwatchIdx, setQuickViewSwatchIdx] = useState(0);

  const [wishlist, setWishlist] = useState<string[]>(["jacquemus-valerie-mini"]);
  const [cart, setCart] = useState<FfCartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [wilaya, setWilaya] = useState<string>(FF_ALGERIA_WILAYAS[0]);
  const [address, setAddress] = useState("");
  const [deliveryMethod, setDeliveryMethod] = useState<FfDeliveryMode>("domicile");
  const [paymentMethod, setPaymentMethod] = useState<FfPaymentMode>("cod");
  const [orderConfirmed, setOrderConfirmed] = useState<ConfirmedOrder | null>(null);

  const [toast, setToast] = useState("");

  useEffect(() => {
    setWishlist(loadFfWishlist());
    setCart(loadFfCart());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    saveFfWishlist(wishlist);
  }, [wishlist, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    saveFfCart(cart);
  }, [cart, hydrated]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 2500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const activeFilterCount =
    selectedBrands.length +
    (saleOnly ? 1 : 0) +
    (newSeasonOnly ? 1 : 0) +
    (selectedStyle !== "all" ? 1 : 0);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = FF_PRODUCTS.filter((p) => {
      const copy = labels.products[p.id];
      const matchStyle =
        selectedStyle === "all" ||
        (selectedStyle === "sale" && p.discountPercent > 0) ||
        p.styleKey === selectedStyle;

      const matchBrand = selectedBrands.length === 0 || selectedBrands.includes(p.brand);
      const matchSale = !saleOnly || p.discountPercent > 0;
      const matchNew = !newSeasonOnly || p.isNewSeason;
      const matchSearch =
        !q ||
        p.brand.toLowerCase().includes(q) ||
        (copy?.title ?? "").toLowerCase().includes(q) ||
        labels.styles[p.styleKey].toLowerCase().includes(q);

      return matchStyle && matchBrand && matchSale && matchNew && matchSearch;
    });

    if (sortBy === "newest") list = [...list].sort((a, b) => Number(b.isNewSeason) - Number(a.isNewSeason));
    if (sortBy === "price-asc") list = [...list].sort((a, b) => a.priceUSD - b.priceUSD);
    if (sortBy === "price-desc") list = [...list].sort((a, b) => b.priceUSD - a.priceUSD);
    if (sortBy === "discount") list = [...list].sort((a, b) => b.discountPercent - a.discountPercent);
    return list;
  }, [selectedStyle, selectedBrands, saleOnly, newSeasonOnly, searchQuery, sortBy, labels.products, labels.styles]);

  const toggleBrand = (brand: string) => {
    setSelectedBrands((prev) =>
      prev.includes(brand) ? prev.filter((b) => b !== brand) : [...prev, brand],
    );
  };

  const clearAllFilters = () => {
    setSelectedBrands([]);
    setSaleOnly(false);
    setNewSeasonOnly(false);
    setSelectedStyle("all");
    setSearchQuery("");
  };

  const toggleWishlist = (product: FfProductSpec) => {
    setWishlist((prev) => {
      const exists = prev.includes(product.id);
      setToast(
        exists
          ? labels.toastRemoved
          : [labels.toastFavAddedPre, product.brand, labels.toastFavAddedPost].join(" "),
      );
      return exists ? prev.filter((id) => id !== product.id) : [...prev, product.id];
    });
  };

  const addToCart = (product: FfProductSpec, swatchIdx = 0) => {
    const swatch = product.swatches[swatchIdx] ?? product.swatches[0];
    const cartKey = [product.id, swatch.id].join("__");
    setCart((prev) => {
      const existing = prev.find((item) => item.cartKey === cartKey);
      if (existing) {
        return prev.map((item) =>
          item.cartKey === cartKey ? { ...item, qty: item.qty + 1 } : item,
        );
      }
      return [
        ...prev,
        {
          cartKey,
          id: product.id,
          brand: product.brand,
          priceUSD: product.priceUSD,
          silhouette: product.silhouette,
          swatch,
          qty: 1,
        },
      ];
    });
    setQuickViewProduct(null);
    setToast([labels.toastCartAddedPre, product.brand, labels.toastCartAddedPost].join(" "));
  };

  const updateCartQty = (cartKey: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => (item.cartKey === cartKey ? { ...item, qty: item.qty + delta } : item))
        .filter((item) => item.qty > 0),
    );
  };

  const cartCount = useMemo(() => cart.reduce((sum, item) => sum + item.qty, 0), [cart]);
  const subtotalUSD = useMemo(() => cart.reduce((sum, item) => sum + item.priceUSD * item.qty, 0), [cart]);
  const freeShippingProgress = Math.min(100, (subtotalUSD / FF_FREE_SHIPPING_USD) * 100);

  const shippingInfo = useMemo(() => {
    if (cart.length === 0 || subtotalUSD >= FF_FREE_SHIPPING_USD) {
      return { value: 0, label: labels.freeLabel };
    }
    if (currency === "USD") {
      const fee = deliveryMethod === "domicile" ? FF_DOMICILE_FEE_USD : FF_STOPDESK_FEE_USD;
      return { value: fee, label: ffFeeText(fee, "USD", labels.freeLabel) };
    }
    const feeDzd = deliveryMethod === "domicile" ? FF_DOMICILE_FEE_DZD : FF_STOPDESK_FEE_DZD;
    return { value: feeDzd / FF_USD_TO_DZD, label: ffFeeText(feeDzd, "DZD", labels.freeLabel) };
  }, [cart.length, subtotalUSD, currency, deliveryMethod, labels.freeLabel]);

  const orderTotalUSD = subtotalUSD + shippingInfo.value;

  const handleCheckoutSubmit = (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim()) return;
    setOrderConfirmed({
      ref: generateFarfetchRef(),
      customer: fullName,
      wilaya,
      deliveryMethod,
      paymentMethod,
      totalText: ffFormatPrice(orderTotalUSD, currency),
    });
  };

  const guaranteeIcons = [ShieldCheck, Truck, RotateCcw];
  const deptClass = (active: boolean) =>
    active ? "py-1 border-b-2 transition-colors ff-dept-active" : "py-1 border-b-2 transition-colors ff-dept-idle";
  const subCatClass = (isSale: boolean, active: boolean) =>
    isSale
      ? "whitespace-nowrap transition-colors ff-text-sale font-semibold"
      : active
        ? "whitespace-nowrap transition-colors ff-sub-active"
        : "whitespace-nowrap transition-colors ff-sub-idle";
  const styleClass = (active: boolean, isSale: boolean) =>
    active
      ? "px-4 min-h-[36px] text-xs whitespace-nowrap border transition-colors ff-style-active"
      : isSale
        ? "px-4 min-h-[36px] text-xs whitespace-nowrap border transition-colors ff-style-sale"
        : "px-4 min-h-[36px] text-xs whitespace-nowrap border transition-colors ff-style-idle";
  const deliveryBtnClass = (active: boolean) =>
    active
      ? "p-3 border text-start text-xs transition-colors ff-option-active"
      : "p-3 border text-start text-xs transition-colors ff-border";
  const paymentBtnClass = (active: boolean) =>
    active
      ? "p-3 border flex items-center gap-2 text-xs ff-option-active font-semibold"
      : "p-3 border flex items-center gap-2 text-xs ff-border";

  return (
    <div dir={isRTL ? "rtl" : "ltr"} className="farfetch-shell min-h-screen overflow-x-hidden antialiased">
      {toast && (
        <div className="fixed bottom-6 start-1/2 -translate-x-1/2 z-[90] ff-bg-ink text-xs px-5 py-3 flex items-center gap-2 border ff-border-charcoal">
          <Sparkles className="w-3.5 h-3.5 text-white shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      <header className="sticky top-0 z-40 bg-white border-b ff-border">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="h-16 flex items-center justify-between gap-3">
            <nav className="hidden md:flex items-center gap-6 text-xs font-medium">
              {FF_DEPT_KEYS.map((dept) => (
                <button
                  key={dept}
                  type="button"
                  onClick={() => setActiveDept(dept)}
                  className={deptClass(activeDept === dept)}
                >
                  {labels.depts[dept]}
                </button>
              ))}
            </nav>

            <button
              type="button"
              onClick={clearAllFilters}
              className="ff-font-en text-xl sm:text-2xl font-extrabold tracking-[0.22em] uppercase shrink-0 min-h-[44px]"
            >
              {labels.brand}
            </button>

            <div className="flex items-center gap-1.5 sm:gap-2.5">
              <button
                type="button"
                onClick={() => setCurrency((c) => (c === "USD" ? "DZD" : "USD"))}
                aria-label={labels.currencyAria}
                dir="ltr"
                className="ff-font-en text-[11px] font-semibold border ff-border px-2.5 min-h-[34px] ff-hover-border-ink transition-colors"
              >
                {ffCurrencyToggleLabel(currency)}
              </button>

              <button
                type="button"
                onClick={() => setSearchOpen((prev) => !prev)}
                aria-label={labels.searchAria}
                className="w-9 h-9 flex items-center justify-center ff-hover-studio transition-colors"
              >
                <Search className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => setWishlistOpen(true)}
                aria-label={labels.wishlistAria}
                className="relative w-9 h-9 flex items-center justify-center ff-hover-studio transition-colors"
              >
                <Heart className="w-4 h-4" />
                {wishlist.length > 0 && (
                  <span className="ff-font-en absolute top-0.5 end-0.5 min-w-[15px] h-[15px] px-1 ff-bg-ink text-[9px] font-bold flex items-center justify-center rounded-full tabular-nums">
                    {wishlist.length}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setCartOpen(true)}
                aria-label={labels.bagAria}
                className="relative w-9 h-9 flex items-center justify-center ff-hover-studio transition-colors"
              >
                <ShoppingBag className="w-4 h-4" />
                {cartCount > 0 && (
                  <span className="ff-font-en absolute top-0.5 end-0.5 min-w-[15px] h-[15px] px-1 ff-bg-ink text-[9px] font-bold flex items-center justify-center rounded-full tabular-nums">
                    {cartCount}
                  </span>
                )}
              </button>
            </div>
          </div>

          {searchOpen && (
            <div className="py-3 border-t ff-border flex items-center gap-3">
              <Search className="w-4 h-4 ff-text-muted shrink-0" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={labels.searchPlaceholder}
                className="w-full text-xs sm:text-sm outline-none bg-transparent"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="text-xs ff-text-muted hover:text-neutral-950"
                >
                  {labels.clearText}
                </button>
              )}
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label={labels.closeSearchAria}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          <nav className="flex items-center gap-6 py-2.5 border-t ff-border overflow-x-auto ff-no-scrollbar text-xs">
            {FF_SUB_CAT_KEYS.map((sub) => {
              const isSale = sub === "sale";
              return (
                <button
                  key={sub}
                  type="button"
                  onClick={() => {
                    setActiveSubCat(sub);
                    if (isSale) setSaleOnly(true);
                    else if (sub === "new") {
                      setSaleOnly(false);
                      setNewSeasonOnly(true);
                    } else {
                      setSaleOnly(false);
                      setNewSeasonOnly(false);
                    }
                  }}
                  className={subCatClass(isSale, activeSubCat === sub)}
                >
                  {labels.subCats[sub]}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 pt-8 pb-6">
        <p className="text-[11px] ff-text-muted mb-3">
          {labels.breadcrumbHome} <span className="mx-1.5">/</span> {labels.depts[activeDept]}{" "}
          <span className="mx-1.5">/</span>{" "}
          <span className="text-neutral-950">{labels.pageTitle}</span>
        </p>

        <div className="max-w-3xl space-y-2.5">
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight">{labels.pageTitle}</h1>
          <p className="text-xs sm:text-sm ff-text-muted leading-relaxed">
            {labels.introPre} <span className="ff-font-en text-neutral-950">The Row</span>,{" "}
            <span className="ff-font-en text-neutral-950">Gucci</span>,{" "}
            <span className="ff-font-en text-neutral-950">Jacquemus</span>,{" "}
            <span className="ff-font-en text-neutral-950">Coach</span>.
            {readMoreExpanded && <> {labels.introMore}</>}{" "}
            <button
              type="button"
              onClick={() => setReadMoreExpanded((r) => !r)}
              className="text-neutral-950 underline underline-offset-4 font-medium inline-flex items-center gap-0.5 ms-1"
            >
              <span>{readMoreExpanded ? labels.readLess : labels.readMore}</span>
              {readMoreExpanded ? (
                <ChevronUp className="w-3 h-3" />
              ) : (
                <ChevronDown className="w-3 h-3" />
              )}
            </button>
          </p>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto ff-no-scrollbar pt-6">
          {FF_STYLE_KEYS.map((styleKey) => (
            <button
              key={styleKey}
              type="button"
              onClick={() => setSelectedStyle(styleKey)}
              className={styleClass(selectedStyle === styleKey, styleKey === "sale")}
            >
              {labels.styles[styleKey]}
            </button>
          ))}
        </div>
      </section>

      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-3 border-y ff-border flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => setFilterOpen((f) => !f)}
            className="flex items-center gap-2 min-h-[36px] px-4 border ff-border text-xs font-medium ff-hover-border-ink transition-colors"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>{labels.filterBtn}</span>
            {activeFilterCount > 0 && (
              <span className="ff-font-en ff-bg-ink text-[10px] px-1.5 py-0.5 rounded-full tabular-nums">
                {activeFilterCount}
              </span>
            )}
          </button>

          <span className="text-xs ff-text-muted">
            <span className="ff-font-en font-semibold text-neutral-950 tabular-nums">
              {filteredProducts.length}
            </span>{" "}
            {labels.productUnit}
          </span>

          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={clearAllFilters}
              className="text-xs ff-text-muted underline underline-offset-4 hover:text-neutral-950"
            >
              {labels.clearAll}
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 text-xs">
          <label htmlFor="ff-sort-select" className="ff-text-muted">
            {labels.sortLabel}
          </label>
          <select
            id="ff-sort-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as FfSortKey)}
            className="min-h-[36px] px-3 border ff-border bg-white text-xs outline-none ff-focus-ink"
          >
            <option value="popular">{labels.sortPopular}</option>
            <option value="newest">{labels.sortNewest}</option>
            <option value="price-asc">{labels.sortPriceAsc}</option>
            <option value="price-desc">{labels.sortPriceDesc}</option>
            <option value="discount">{labels.sortDiscount}</option>
          </select>
        </div>
      </section>

      <main className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-8 flex gap-8">
        {filterOpen && (
          <aside className="hidden lg:block w-64 shrink-0 border-e ff-border pe-6 space-y-6">
            <div className="flex items-center justify-between pb-3 border-b ff-border">
              <h2 className="text-sm font-semibold">{labels.filterTitle}</h2>
              <button
                type="button"
                onClick={clearAllFilters}
                className="text-[11px] ff-text-muted underline hover:text-neutral-950"
              >
                {labels.clearAll}
              </button>
            </div>

            <div className="space-y-3 pb-4 border-b ff-border">
              <label className="flex items-center justify-between text-xs cursor-pointer">
                <span>{labels.saleOnly}</span>
                <input
                  type="checkbox"
                  checked={saleOnly}
                  onChange={(e) => setSaleOnly(e.target.checked)}
                  className="ff-accent-check w-4 h-4"
                />
              </label>
              <label className="flex items-center justify-between text-xs cursor-pointer">
                <span>{labels.newSeasonOnly}</span>
                <input
                  type="checkbox"
                  checked={newSeasonOnly}
                  onChange={(e) => setNewSeasonOnly(e.target.checked)}
                  className="ff-accent-check w-4 h-4"
                />
              </label>
            </div>

            <div className="space-y-2 pb-4 border-b ff-border">
              <h3 className="text-xs font-semibold mb-2">{labels.bagTypeTitle}</h3>
              {FF_STYLE_KEYS.map((styleKey) => (
                <button
                  key={styleKey}
                  type="button"
                  onClick={() => setSelectedStyle(styleKey)}
                  className={
                    selectedStyle === styleKey
                      ? "block w-full text-start text-xs py-1 transition-colors font-semibold"
                      : "block w-full text-start text-xs py-1 transition-colors ff-text-muted hover:text-neutral-950"
                  }
                >
                  {labels.styles[styleKey]}
                </button>
              ))}
            </div>

            <div className="space-y-2.5">
              <h3 className="text-xs font-semibold mb-2">{labels.brandTitle}</h3>
              {FF_UNIQUE_BRANDS.map((brand) => (
                <label key={brand} className="flex items-center gap-2.5 text-xs ff-text-charcoal cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedBrands.includes(brand)}
                    onChange={() => toggleBrand(brand)}
                    className="ff-accent-check w-3.5 h-3.5"
                  />
                  <span className="ff-font-en">{brand}</span>
                </label>
              ))}
            </div>
          </aside>
        )}

        <section className="flex-1 min-w-0">
          {filteredProducts.length === 0 ? (
            <div className="border ff-border py-20 text-center space-y-4">
              <p className="text-sm ff-text-muted">{labels.noMatches}</p>
              <button
                type="button"
                onClick={clearAllFilters}
                className="h-11 px-6 ff-btn-ink text-xs font-medium"
              >
                {labels.resetAll}
              </button>
            </div>
          ) : (
            <div className={ffGridClass(filterOpen)}>
              {filteredProducts.map((product) => {
                const isFav = wishlist.includes(product.id);
                const swatch = product.swatches[0];
                const copy = labels.products[product.id];
                return (
                  <article key={product.id} className="group flex flex-col">
                    <div className="relative ff-bg-studio aspect-[4/5] p-5 flex items-center justify-center overflow-hidden">
                      {product.discountPercent > 0 ? (
                        <span
                          dir="ltr"
                          className="ff-font-en absolute top-3 start-3 text-[11px] font-semibold ff-text-sale tabular-nums"
                        >
                          {ffFormatDiscountPct(product.discountPercent)}
                        </span>
                      ) : product.isNewSeason ? (
                        <span className="absolute top-3 start-3 text-[10px] font-medium ff-text-muted">
                          {labels.newSeasonBadge}
                        </span>
                      ) : null}

                      <button
                        type="button"
                        onClick={() => toggleWishlist(product)}
                        aria-label={labels.saveFavAria}
                        className="absolute top-2.5 end-2.5 w-8 h-8 flex items-center justify-center hover:scale-110 transition-transform"
                      >
                        <Heart className={isFav ? "w-4 h-4 ff-heart-active" : "w-4 h-4"} />
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setQuickViewProduct(product);
                          setQuickViewSwatchIdx(0);
                        }}
                        className="w-full h-full flex items-center justify-center transition-transform duration-500 group-hover:scale-105"
                      >
                        <HandbagSVG
                          silhouette={product.silhouette}
                          bodyHex={swatch.body}
                          trimHex={swatch.trim}
                          hardwareHex={swatch.hardware}
                        />
                      </button>

                      <div className="absolute inset-x-3 bottom-3 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => addToCart(product, 0)}
                          className="flex-1 h-9 ff-btn-ink text-[11px] font-medium"
                        >
                          {labels.addToBagShort}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setQuickViewProduct(product);
                            setQuickViewSwatchIdx(0);
                          }}
                          aria-label={labels.quickViewAria}
                          className="w-9 h-9 bg-white border ff-border flex items-center justify-center ff-hover-border-ink"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="pt-3.5 space-y-1 text-start">
                      <h2 className="ff-font-en text-xs sm:text-[13px] font-bold uppercase tracking-wide truncate">
                        {product.brand}
                      </h2>
                      <button
                        type="button"
                        onClick={() => {
                          setQuickViewProduct(product);
                          setQuickViewSwatchIdx(0);
                        }}
                        className="text-start text-xs ff-text-charcoal line-clamp-1 hover:underline"
                      >
                        {copy?.title ?? product.brand}
                      </button>

                      <div className="flex items-center gap-2 pt-1" dir="ltr">
                        <span
                          className={
                            product.discountPercent > 0
                              ? "ff-font-en text-xs sm:text-sm font-medium ff-text-sale tabular-nums"
                              : "ff-font-en text-xs sm:text-sm font-medium tabular-nums"
                          }
                        >
                          {ffFormatPrice(product.priceUSD, currency)}
                        </span>
                        {product.originalPriceUSD && (
                          <span className="ff-font-en text-[11px] ff-text-muted line-through tabular-nums">
                            {ffFormatPrice(product.originalPriceUSD, currency)}
                          </span>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>

      {filterOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex justify-start">
          <div onClick={() => setFilterOpen(false)} className="absolute inset-0 bg-black/40" />
          <div className="relative w-72 bg-white h-full overflow-y-auto p-6 space-y-6">
            <div className="flex items-center justify-between border-b ff-border pb-3">
              <h2 className="text-sm font-semibold">{labels.filterTitle}</h2>
              <button type="button" aria-label={labels.closeAria} onClick={() => setFilterOpen(false)}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3 pb-4 border-b ff-border">
              <label className="flex items-center justify-between text-xs">
                <span>{labels.saleOnly}</span>
                <input
                  type="checkbox"
                  checked={saleOnly}
                  onChange={(e) => setSaleOnly(e.target.checked)}
                  className="ff-accent-check"
                />
              </label>
              <label className="flex items-center justify-between text-xs">
                <span>{labels.newSeasonOnly}</span>
                <input
                  type="checkbox"
                  checked={newSeasonOnly}
                  onChange={(e) => setNewSeasonOnly(e.target.checked)}
                  className="ff-accent-check"
                />
              </label>
            </div>
            <div className="space-y-2">
              <h3 className="text-xs font-semibold">{labels.brandTitle}</h3>
              {FF_UNIQUE_BRANDS.map((brand) => (
                <label key={brand} className="flex items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={selectedBrands.includes(brand)}
                    onChange={() => toggleBrand(brand)}
                    className="ff-accent-check"
                  />
                  <span className="ff-font-en">{brand}</span>
                </label>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setFilterOpen(false)}
              className="w-full h-11 ff-btn-ink text-xs font-medium"
            >
              {labels.showCountPre} {filteredProducts.length} {labels.productUnit}
            </button>
          </div>
        </div>
      )}

      {quickViewProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div onClick={() => setQuickViewProduct(null)} className="absolute inset-0 bg-black/50" />
          <div className="relative bg-white w-full max-w-3xl border ff-border grid grid-cols-1 md:grid-cols-2 overflow-hidden max-h-[92vh] overflow-y-auto">
            <button
              type="button"
              onClick={() => setQuickViewProduct(null)}
              aria-label={labels.closeAria}
              className="absolute top-3 end-3 z-10 w-9 h-9 bg-white border ff-border flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="ff-bg-studio p-8 flex items-center justify-center min-h-[280px]">
              <HandbagSVG
                silhouette={quickViewProduct.silhouette}
                bodyHex={quickViewProduct.swatches[quickViewSwatchIdx].body}
                trimHex={quickViewProduct.swatches[quickViewSwatchIdx].trim}
                hardwareHex={quickViewProduct.swatches[quickViewSwatchIdx].hardware}
                className="w-64 h-60"
              />
            </div>

            <div className="p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div>
                  <p className="ff-font-en text-xs font-bold uppercase tracking-widest">
                    {quickViewProduct.brand}
                  </p>
                  <h3 className="text-lg font-medium mt-1">
                    {labels.products[quickViewProduct.id]?.title ?? quickViewProduct.brand}
                  </h3>
                </div>

                <div className="flex items-center gap-2.5" dir="ltr">
                  <span
                    className={
                      quickViewProduct.discountPercent > 0
                        ? "ff-font-en text-lg font-semibold ff-text-sale tabular-nums"
                        : "ff-font-en text-lg font-semibold tabular-nums"
                    }
                  >
                    {ffFormatPrice(quickViewProduct.priceUSD, currency)}
                  </span>
                  {quickViewProduct.originalPriceUSD && (
                    <span className="ff-font-en text-xs ff-text-muted line-through tabular-nums">
                      {ffFormatPrice(quickViewProduct.originalPriceUSD, currency)}
                    </span>
                  )}
                </div>

                <div className="space-y-2">
                  <p className="text-xs ff-text-muted">
                    {labels.colorLabel}{" "}
                    <strong className="text-neutral-950">
                      {quickViewProduct.swatches[quickViewSwatchIdx].name}
                    </strong>
                  </p>
                  <div className="flex items-center gap-2.5">
                    {quickViewProduct.swatches.map((sw, idx) => (
                      <button
                        key={sw.id}
                        type="button"
                        onClick={() => setQuickViewSwatchIdx(idx)}
                        aria-label={sw.name}
                        className={
                          quickViewSwatchIdx === idx
                            ? "w-8 h-8 rounded-full border p-0.5 transition-all ff-border-ink scale-110"
                            : "w-8 h-8 rounded-full border p-0.5 transition-all ff-border"
                        }
                      >
                        <span
                          className="block w-full h-full rounded-full"
                          style={ffSwatchStyle(sw.body)}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="border-t ff-border pt-4 space-y-2 text-xs ff-text-muted">
                  <p>
                    <strong className="text-neutral-950">{labels.dimensionsLabel}</strong>{" "}
                    {labels.products[quickViewProduct.id]?.dimensions ?? ""}
                  </p>
                  <p>
                    <strong className="text-neutral-950">{labels.materialLabel}</strong>{" "}
                    {labels.products[quickViewProduct.id]?.material ?? ""}
                  </p>
                  <ul className="list-disc list-inside space-y-1 pt-1">
                    {labels.products[quickViewProduct.id]?.care.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="flex flex-col gap-2.5">
                <ProductActionButtons
                  locale={isRTL ? "ar" : "en"}
                  addLabel={labels.addToBagFull}
                  onAddToCart={(qty) => {
                    for (let i = 0; i < qty; i += 1) {
                      addToCart(quickViewProduct, quickViewSwatchIdx);
                    }
                  }}
                  onOrderNow={(qty) => {
                    const title =
                      labels.products[quickViewProduct.id]?.title ?? quickViewProduct.brand;
                    const variant = quickViewProduct.swatches[quickViewSwatchIdx]?.name;
                    setQuickViewProduct(null);
                    triggerPartixQuickOrder([
                      {
                        productId: quickViewProduct.id,
                        title,
                        variant,
                        unitPriceDzd: Math.round(quickViewProduct.priceUSD * FF_USD_TO_DZD),
                        qty,
                      },
                    ]);
                  }}
                />
                <button
                  type="button"
                  onClick={() => toggleWishlist(quickViewProduct)}
                  aria-label={labels.saveFavAria}
                  className="w-12 h-12 border ff-border flex items-center justify-center ff-hover-border-ink"
                >
                  <Heart
                    className={
                      wishlist.includes(quickViewProduct.id) ? "w-4 h-4 ff-heart-active" : "w-4 h-4"
                    }
                  />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {wishlistOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div onClick={() => setWishlistOpen(false)} className="absolute inset-0 bg-black/45" />
          <aside className="relative w-full max-w-sm bg-white h-full flex flex-col border-s ff-border">
            <div className="p-5 border-b ff-border flex items-center justify-between">
              <h3 className="text-sm font-semibold tabular-nums">
                {labels.wishlistTitle} ({wishlist.length})
              </h3>
              <button type="button" aria-label={labels.closeAria} onClick={() => setWishlistOpen(false)}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {wishlist.length === 0 ? (
                <p className="text-xs ff-text-muted text-center py-12">{labels.wishlistEmpty}</p>
              ) : (
                wishlist.map((id) => {
                  const p = FF_PRODUCTS.find((item) => item.id === id);
                  if (!p) return null;
                  return (
                    <div key={p.id} className="flex items-center gap-3 pb-4 border-b ff-border">
                      <div className="w-16 h-20 ff-bg-studio p-1.5 shrink-0">
                        <HandbagSVG
                          silhouette={p.silhouette}
                          bodyHex={p.swatches[0].body}
                          trimHex={p.swatches[0].trim}
                          hardwareHex={p.swatches[0].hardware}
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="ff-font-en text-xs font-bold">{p.brand}</p>
                        <p className="text-xs ff-text-muted truncate">
                          {labels.products[p.id]?.title ?? p.brand}
                        </p>
                        <p className="ff-font-en text-xs font-medium mt-1 tabular-nums" dir="ltr">
                          {ffFormatPrice(p.priceUSD, currency)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => addToCart(p, 0)}
                        className="px-3 h-9 ff-btn-ink text-[10px] font-medium shrink-0"
                      >
                        {labels.addShort}
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </aside>
        </div>
      )}

      {cartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div onClick={() => setCartOpen(false)} className="absolute inset-0 bg-black/45" />
          <aside className="relative w-full max-w-md bg-white h-full flex flex-col border-s ff-border">
            <div className="p-5 border-b ff-border flex items-center justify-between">
              <h3 className="text-sm font-semibold tabular-nums">
                {labels.bagTitle} ({cartCount})
              </h3>
              <button type="button" aria-label={labels.closeAria} onClick={() => setCartOpen(false)}>
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-5 py-3.5 ff-bg-studio border-b ff-border space-y-2">
              <div className="flex items-center gap-2 text-xs">
                <Truck className="w-4 h-4 shrink-0" />
                {subtotalUSD >= FF_FREE_SHIPPING_USD ? (
                  <span className="font-semibold">{labels.freeShipUnlocked}</span>
                ) : (
                  <span>
                    {labels.freeShipPre}{" "}
                    <strong className="ff-font-en tabular-nums" dir="ltr">
                      {ffFormatPrice(FF_FREE_SHIPPING_USD - subtotalUSD, currency)}
                    </strong>{" "}
                    {labels.freeShipPost}
                  </span>
                )}
              </div>
              <div className="w-full h-1 ff-bg-track overflow-hidden">
                <div
                  className="h-full ff-bg-ink transition-all duration-300"
                  style={ffProgressStyle(freeShippingProgress)}
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {cart.length === 0 ? (
                <p className="text-xs ff-text-muted text-center py-12">{labels.bagEmpty}</p>
              ) : (
                cart.map((item) => (
                  <div key={item.cartKey} className="flex gap-3 pb-4 border-b ff-border">
                    <div className="w-20 h-24 ff-bg-studio p-2 shrink-0">
                      <HandbagSVG
                        silhouette={item.silhouette}
                        bodyHex={item.swatch.body}
                        trimHex={item.swatch.trim}
                        hardwareHex={item.swatch.hardware}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="ff-font-en text-xs font-bold uppercase">{item.brand}</p>
                      <p className="text-xs ff-text-charcoal truncate">
                        {labels.products[item.id]?.title ?? item.brand}
                      </p>
                      <p className="text-[11px] ff-text-muted mt-0.5">{item.swatch.name}</p>
                      <div className="flex items-center justify-between mt-3">
                        <div className="flex items-center border ff-border">
                          <button
                            type="button"
                            aria-label="-"
                            onClick={() => updateCartQty(item.cartKey, -1)}
                            className="w-7 h-7 flex items-center justify-center"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="ff-font-en w-7 text-center text-xs tabular-nums">
                            {item.qty}
                          </span>
                          <button
                            type="button"
                            aria-label="+"
                            onClick={() => updateCartQty(item.cartKey, 1)}
                            className="w-7 h-7 flex items-center justify-center"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                        <div className="flex items-center gap-2.5">
                          <span className="ff-font-en text-xs font-semibold tabular-nums" dir="ltr">
                            {ffFormatPrice(item.priceUSD * item.qty, currency)}
                          </span>
                          <button
                            type="button"
                            aria-label={labels.closeAria}
                            onClick={() => updateCartQty(item.cartKey, -item.qty)}
                            className="ff-text-muted ff-hover-sale p-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {cart.length > 0 && (
              <div className="p-5 border-t ff-border space-y-3">
                <div className="flex justify-between text-xs">
                  <span className="ff-text-muted">{labels.subtotalLabel}</span>
                  <span className="ff-font-en font-semibold tabular-nums" dir="ltr">
                    {ffFormatPrice(subtotalUSD, currency)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setCartOpen(false);
                    setOrderConfirmed(null);
                    setCheckoutOpen(true);
                  }}
                  className="w-full h-12 ff-btn-ink text-xs font-semibold"
                >
                  {labels.checkoutCta}
                </button>
              </div>
            )}
          </aside>
        </div>
      )}

      {checkoutOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div onClick={() => setCheckoutOpen(false)} className="absolute inset-0 bg-black/55" />
          <div className="relative bg-white w-full max-w-lg max-h-[92vh] overflow-y-auto border ff-border p-6 sm:p-8">
            {orderConfirmed ? (
              <div className="text-center py-6 space-y-4">
                <CheckCircle2 className="w-12 h-12 mx-auto" />
                <h3 className="text-xl font-semibold">{labels.orderSuccessTitle}</h3>
                <p className="text-xs ff-text-muted">
                  {labels.orderRefLabel}{" "}
                  <strong className="ff-font-en text-neutral-950" dir="ltr">
                    {orderConfirmed.ref}
                  </strong>
                </p>
                <div className="ff-bg-studio p-4 text-xs text-start space-y-1.5">
                  <p>
                    {labels.orderCustomerLabel} <strong>{orderConfirmed.customer}</strong>
                  </p>
                  <p>
                    {labels.orderWilayaLabel} <strong>{orderConfirmed.wilaya}</strong>
                  </p>
                  <p>
                    {labels.orderDeliveryLabel}{" "}
                    <strong>
                      {orderConfirmed.deliveryMethod === "domicile"
                        ? labels.domicileTitle
                        : labels.stopDeskTitle}
                    </strong>
                  </p>
                  <p>
                    {labels.orderPaymentLabel}{" "}
                    <strong>
                      {orderConfirmed.paymentMethod === "cod" ? labels.payCod : labels.payCard}
                    </strong>
                  </p>
                  <p>
                    {labels.orderTotalLabel}{" "}
                    <strong className="ff-font-en tabular-nums" dir="ltr">
                      {orderConfirmed.totalText}
                    </strong>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setCart([]);
                    setCheckoutOpen(false);
                  }}
                  className="h-11 px-8 ff-btn-ink text-xs font-medium"
                >
                  {labels.backToShop}
                </button>
              </div>
            ) : (
              <form onSubmit={handleCheckoutSubmit} className="space-y-4">
                <div className="flex items-center justify-between border-b ff-border pb-3">
                  <h3 className="text-base font-semibold">{labels.checkoutTitle}</h3>
                  <button type="button" aria-label={labels.closeAria} onClick={() => setCheckoutOpen(false)}>
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-medium">{labels.fullNameLabel}</label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder={labels.fullNamePlaceholder}
                      className="w-full h-11 px-3 border ff-border text-xs outline-none ff-focus-ink"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium">{labels.phoneLabel}</label>
                    <input
                      type="tel"
                      required
                      dir="ltr"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder={labels.phonePlaceholder}
                      className="ff-font-en w-full h-11 px-3 border ff-border text-xs outline-none ff-focus-ink"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium">{labels.wilayaLabel}</label>
                  <select
                    value={wilaya}
                    onChange={(e) => setWilaya(e.target.value)}
                    className="w-full h-11 px-3 border ff-border text-xs bg-white outline-none ff-focus-ink"
                  >
                    {FF_ALGERIA_WILAYAS.map((w) => (
                      <option key={w} value={w}>
                        {w}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium">{labels.addressLabel}</label>
                  <input
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder={labels.addressPlaceholder}
                    className="w-full h-11 px-3 border ff-border text-xs outline-none ff-focus-ink"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setDeliveryMethod("domicile")}
                    className={deliveryBtnClass(deliveryMethod === "domicile")}
                  >
                    <p className="font-semibold">{labels.domicileTitle}</p>
                    <p className="ff-font-en text-[11px] ff-text-muted mt-0.5 tabular-nums" dir="ltr">
                      {ffFeeText(
                        subtotalUSD >= FF_FREE_SHIPPING_USD
                          ? 0
                          : currency === "USD"
                            ? FF_DOMICILE_FEE_USD
                            : FF_DOMICILE_FEE_DZD,
                        currency,
                        labels.freeLabel,
                      )}
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeliveryMethod("stopdesk")}
                    className={deliveryBtnClass(deliveryMethod === "stopdesk")}
                  >
                    <p className="font-semibold">{labels.stopDeskTitle}</p>
                    <p className="ff-font-en text-[11px] ff-text-muted mt-0.5 tabular-nums" dir="ltr">
                      {ffFeeText(
                        subtotalUSD >= FF_FREE_SHIPPING_USD
                          ? 0
                          : currency === "USD"
                            ? FF_STOPDESK_FEE_USD
                            : FF_STOPDESK_FEE_DZD,
                        currency,
                        labels.freeLabel,
                      )}
                    </p>
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("cod")}
                    className={paymentBtnClass(paymentMethod === "cod")}
                  >
                    <Banknote className="w-4 h-4 shrink-0" />
                    <span>{labels.payCod}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("card")}
                    className={paymentBtnClass(paymentMethod === "card")}
                  >
                    <CreditCard className="w-4 h-4 shrink-0" />
                    <span>{labels.payCard}</span>
                  </button>
                </div>

                <div className="ff-bg-studio p-4 space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span>
                      {labels.itemsLabel} ({cartCount})
                    </span>
                    <span className="ff-font-en tabular-nums" dir="ltr">
                      {ffFormatPrice(subtotalUSD, currency)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>{labels.singleFeeLabel}</span>
                    <span className="ff-font-en tabular-nums" dir="ltr">
                      {shippingInfo.label}
                    </span>
                  </div>
                  <div className="flex justify-between font-bold text-sm pt-2 border-t ff-border">
                    <span>{labels.finalTotalLabel}</span>
                    <span className="ff-font-en tabular-nums" dir="ltr">
                      {ffFormatPrice(orderTotalUSD, currency)}
                    </span>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full h-12 ff-btn-ink text-xs font-semibold flex items-center justify-center gap-2"
                >
                  <Check className="w-4 h-4" />
                  <span>{labels.confirmOrderBtn}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      <footer className="border-t ff-border bg-white mt-16">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-12 grid grid-cols-1 md:grid-cols-3 gap-8 border-b ff-border">
          {labels.guarantees.map((item, idx) => {
            const Icon = guaranteeIcons[idx] ?? ShieldCheck;
            return (
              <div key={item.title} className="flex items-start gap-3">
                <Icon className="w-5 h-5 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-semibold">{item.title}</h4>
                  <p className="text-[11px] ff-text-muted mt-1">{item.sub}</p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] ff-text-muted">
          <span className="ff-font-en font-bold tracking-[0.2em] text-neutral-950">
            {labels.brand}
          </span>
          <span>{labels.footerCopy}</span>
        </div>
      </footer>
    </div>
  );
}
