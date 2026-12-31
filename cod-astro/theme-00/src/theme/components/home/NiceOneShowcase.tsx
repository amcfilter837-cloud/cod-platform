import React, { useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  ChevronDown,
  CreditCard,
  Eye,
  Heart,
  Minus,
  Percent,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  ShoppingBag,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Star,
  Timer,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import {
  NO_ALGERIA_WILAYAS,
  NO_CATEGORIES,
  NO_DEFAULT_WILAYA_INDEX,
  NO_DZD_DOMICILE_FEE,
  NO_DZD_STOPDESK_FEE,
  NO_FREE_SHIPPING_DZD,
  NO_FREE_SHIPPING_SAR,
  NO_INITIAL_SECONDS,
  NO_PATCH_XS,
  NO_PATCH_YS,
  NO_PRODUCTS,
  NO_PROMO_CODE,
  NO_RESET_SECONDS,
  NO_SAR_DELIVERY_FEE,
  NO_SKIN_TYPES,
  NO_STRINGS,
  NO_SVG_FONT,
  NO_SVG_GRAY_TEXT,
  NO_SVG_HYALU_LABEL,
  NO_SVG_LIGHT_OIL_LABEL,
  NO_SVG_MUTED_TEXT,
  NO_SVG_NIACIN_LABEL,
  NO_SVG_PATCH_FILL,
  NO_SVG_ROSY_LABEL,
  NO_SVG_SHADOW_HEX,
  NO_SVG_SKIN1004_LABEL,
  NO_SVG_SOMEBYMI_LABEL,
  NO_SVG_SPF_LABEL,
  NO_SVG_STROKE_LIGHT,
  NO_SVG_STROKE_MED,
  NO_SVG_STROKE_SUB,
  NO_SVG_TXA_LABEL,
  NO_SVG_VASELINE_LABEL,
  NO_SVG_WHITE_HEX,
  noBrandPair,
  noCatBtnClass,
  noCountTag,
  noCurrencyToggleLabel,
  noDarkPillClass,
  noFormatDiscount,
  noFormatNegPrice,
  noFormatPrice,
  noGenerateOrderRef,
  noGetPrice,
  noHeartClass,
  noIsValidDzPhone,
  noLoadCart,
  noLoadWishlist,
  noOptionBtnClass,
  noProgressStyle,
  noPurplePillClass,
  noReviewsParen,
  noReviewsTag,
  noSaveCart,
  noSaveWishlist,
  noToastAdded,
  type NoCartEntry,
  type NoCategoryId,
  type NoCurrency,
  type NoDeliveryType,
  type NoOrderConfirmation,
  type NoProduct,
  type NoSarPayMethod,
  type NoSortBy,
} from "@/theme/showcases/niceone-data";

function SkincareSVG({
  product,
  className = "w-full h-full",
}: {
  product: NoProduct;
  className?: string;
}) {
  const { body, accent, cap, labelBg, text } = product.palette;

  if (product.shape === "pump") {
    return (
      <svg viewBox="0 0 180 210" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
        <ellipse cx="90" cy="192" rx="46" ry="7" fill={NO_SVG_SHADOW_HEX} fillOpacity="0.08" />
        <path d="M74 28 H108 C113 28 117 31 117 35 H96 V52 H84 V35 H74 Z" fill={cap} />
        <rect x="80" y="50" width="20" height="14" rx="2" fill={cap} opacity="0.88" />
        <rect x="46" y="64" width="88" height="122" rx="20" fill={body} stroke={NO_SVG_STROKE_LIGHT} strokeWidth="2" />
        <rect x="54" y="76" width="10" height="96" rx="5" fill={NO_SVG_WHITE_HEX} fillOpacity="0.7" />
        <rect x="56" y="92" width="68" height="66" rx="8" fill={labelBg} stroke={accent} strokeOpacity="0.25" strokeWidth="1" />
        <rect x="56" y="92" width="68" height="10" rx="4" fill={accent} />
        <text x="90" y="124" textAnchor="middle" fill={text} fontSize="13" fontWeight="800" fontFamily={NO_SVG_FONT}>
          {product.brand}
        </text>
        <text x="90" y="139" textAnchor="middle" fill={NO_SVG_MUTED_TEXT} fontSize="6.5" fontWeight="600" fontFamily={NO_SVG_FONT}>
          {product.size}
        </text>
        <rect x="70" y="146" width="40" height="3" rx="1.5" fill={accent} opacity="0.5" />
      </svg>
    );
  }

  if (product.shape === "tube") {
    const shortBrand = product.brand.length > 10 ? product.brand.split(" ")[0] : product.brand;
    return (
      <svg viewBox="0 0 180 210" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
        <ellipse cx="90" cy="192" rx="34" ry="6.5" fill={NO_SVG_SHADOW_HEX} fillOpacity="0.08" />
        <rect x="50" y="24" width="80" height="8" rx="2" fill={accent} opacity="0.85" />
        <path d="M50 32 H130 L118 158 H62 L50 32 Z" fill={body} stroke={NO_SVG_STROKE_LIGHT} strokeWidth="1.5" />
        <rect x="64" y="54" width="52" height="84" rx="4" fill={labelBg} fillOpacity="0.85" />
        <text x="90" y="88" textAnchor="middle" fill={text} fontSize="9.5" fontWeight="800" fontFamily={NO_SVG_FONT}>
          {shortBrand}
        </text>
        <line x1="72" y1="98" x2="108" y2="98" stroke={accent} strokeWidth="1.5" />
        <text x="90" y="114" textAnchor="middle" fill={accent} fontSize="8" fontWeight="700" fontFamily={NO_SVG_FONT}>
          {product.category === "sunscreen" ? NO_SVG_SPF_LABEL : product.size}
        </text>
        <rect x="74" y="122" width="32" height="3" rx="1.5" fill={accent} opacity="0.45" />
        <rect x="72" y="158" width="36" height="28" rx="5" fill={cap} stroke={NO_SVG_STROKE_MED} strokeWidth="1.5" />
      </svg>
    );
  }

  if (product.shape === "sunserum") {
    return (
      <svg viewBox="0 0 180 210" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
        <ellipse cx="90" cy="192" rx="34" ry="6.5" fill={NO_SVG_SHADOW_HEX} fillOpacity="0.08" />
        <rect x="72" y="24" width="36" height="26" rx="6" fill={cap} stroke={NO_SVG_STROKE_MED} strokeWidth="1.5" />
        <rect x="64" y="50" width="52" height="10" rx="3" fill={accent} />
        <rect x="56" y="60" width="68" height="126" rx="16" fill={body} stroke={accent} strokeOpacity="0.35" strokeWidth="1.5" />
        <rect x="64" y="88" width="52" height="72" rx="6" fill={labelBg} />
        <text x="90" y="114" textAnchor="middle" fill={text} fontSize="9.5" fontWeight="800" fontFamily={NO_SVG_FONT}>
          {NO_SVG_SKIN1004_LABEL}
        </text>
        <text x="90" y="128" textAnchor="middle" fill={accent} fontSize="7.5" fontWeight="700" fontFamily={NO_SVG_FONT}>
          {NO_SVG_HYALU_LABEL}
        </text>
        <rect x="70" y="138" width="40" height="12" rx="6" fill={accent} />
        <text x="90" y="146.5" textAnchor="middle" fill={NO_SVG_WHITE_HEX} fontSize="6.5" fontWeight="700" fontFamily={NO_SVG_FONT}>
          {NO_SVG_SPF_LABEL}
        </text>
      </svg>
    );
  }

  if (product.shape === "dropper") {
    return (
      <svg viewBox="0 0 180 210" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
        <ellipse cx="90" cy="192" rx="34" ry="6.5" fill={NO_SVG_SHADOW_HEX} fillOpacity="0.08" />
        <rect x="79" y="20" width="22" height="30" rx="11" fill={cap} stroke={NO_SVG_STROKE_MED} strokeWidth="1.5" />
        <rect x="71" y="48" width="38" height="18" rx="4" fill={NO_SVG_WHITE_HEX} stroke={NO_SVG_STROKE_MED} strokeWidth="1.5" />
        <rect x="54" y="70" width="72" height="116" rx="14" fill={body} stroke={NO_SVG_STROKE_LIGHT} strokeWidth="2" />
        <rect x="58" y="96" width="64" height="68" rx="4" fill={labelBg} stroke={NO_SVG_STROKE_SUB} strokeWidth="1" />
        <rect x="58" y="96" width="64" height="6" fill={accent} />
        <text x="90" y="122" textAnchor="middle" fill={text} fontSize={product.brand.length > 8 ? "8.5" : "11"} fontWeight="800" fontFamily={NO_SVG_FONT}>
          {product.brand}
        </text>
        <text x="90" y="138" textAnchor="middle" fill={accent} fontSize="7.5" fontWeight="700" fontFamily={NO_SVG_FONT}>
          {product.brand === "Anua" ? NO_SVG_TXA_LABEL : NO_SVG_NIACIN_LABEL}
        </text>
        <text x="90" y="152" textAnchor="middle" fill={NO_SVG_GRAY_TEXT} fontSize="6.5" fontFamily={NO_SVG_FONT}>
          {product.size}
        </text>
      </svg>
    );
  }

  if (product.shape === "oil") {
    return (
      <svg viewBox="0 0 180 210" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
        <ellipse cx="90" cy="192" rx="38" ry="6.5" fill={NO_SVG_SHADOW_HEX} fillOpacity="0.08" />
        <path d="M72 28 H110 C114 28 116 32 114 35 H95 V54 H85 V35 H72 Z" fill={cap} stroke={NO_SVG_STROKE_MED} strokeWidth="1.2" />
        <rect x="78" y="52" width="24" height="14" rx="2" fill={cap} stroke={NO_SVG_STROKE_MED} strokeWidth="1.2" />
        <rect x="52" y="66" width="76" height="120" rx="14" fill={body} stroke={accent} strokeOpacity="0.35" strokeWidth="1.5" />
        <rect x="58" y="96" width="64" height="62" rx="5" fill={labelBg} />
        <text x="90" y="122" textAnchor="middle" fill={text} fontSize="9.5" fontWeight="800" fontFamily={NO_SVG_FONT}>
          {NO_SVG_SKIN1004_LABEL}
        </text>
        <text x="90" y="136" textAnchor="middle" fill={accent} fontSize="7" fontWeight="700" fontFamily={NO_SVG_FONT}>
          {NO_SVG_LIGHT_OIL_LABEL}
        </text>
        <text x="90" y="148" textAnchor="middle" fill={NO_SVG_GRAY_TEXT} fontSize="6.5" fontFamily={NO_SVG_FONT}>
          {product.size}
        </text>
      </svg>
    );
  }

  if (product.shape === "patch") {
    return (
      <svg viewBox="0 0 180 210" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
        <ellipse cx="90" cy="186" rx="52" ry="6" fill={NO_SVG_SHADOW_HEX} fillOpacity="0.08" />
        <rect x="34" y="30" width="112" height="148" rx="12" fill={body} stroke={accent} strokeWidth="2" />
        <rect x="34" y="30" width="112" height="36" rx="10" fill={accent} />
        <text x="90" y="52" textAnchor="middle" fill={NO_SVG_WHITE_HEX} fontSize="10" fontWeight="800" fontFamily={NO_SVG_FONT}>
          {NO_SVG_SOMEBYMI_LABEL}
        </text>
        <rect x="46" y="78" width="88" height="86" rx="8" fill={labelBg} stroke={accent} strokeOpacity="0.25" />
        {NO_PATCH_YS.map((cy) =>
          NO_PATCH_XS.map((cx) => (
            <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="7.5" fill={NO_SVG_PATCH_FILL} stroke={accent} strokeOpacity="0.45" strokeWidth="1.2" />
          )),
        )}
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 180 210" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="90" cy="166" rx="54" ry="8" fill={NO_SVG_SHADOW_HEX} fillOpacity="0.09" />
      <rect x="38" y="68" width="104" height="34" rx="12" fill={cap} />
      <rect x="46" y="75" width="88" height="6" rx="3" fill={NO_SVG_WHITE_HEX} fillOpacity="0.35" />
      <rect x="42" y="98" width="96" height="60" rx="18" fill={body} stroke={accent} strokeOpacity="0.35" strokeWidth="1.5" />
      <rect x="54" y="108" width="72" height="38" rx="8" fill={labelBg} />
      <text x="90" y="128" textAnchor="middle" fill={text} fontSize="12" fontWeight="800" fontFamily={NO_SVG_FONT}>
        {NO_SVG_VASELINE_LABEL}
      </text>
      <text x="90" y="140" textAnchor="middle" fill={accent} fontSize="6.5" fontWeight="700" fontFamily={NO_SVG_FONT}>
        {NO_SVG_ROSY_LABEL}
      </text>
    </svg>
  );
}

interface FilterPanelProps {
  bestSellerOnly: boolean;
  setBestSellerOnly: (v: boolean) => void;
  flashOnly: boolean;
  setFlashOnly: (v: boolean) => void;
  uniqueBrands: string[];
  selectedBrand: string;
  setSelectedBrand: (v: string) => void;
  selectedSkinType: string;
  setSelectedSkinType: (v: string) => void;
  onReset: () => void;
}

function FilterPanel({
  bestSellerOnly,
  setBestSellerOnly,
  flashOnly,
  setFlashOnly,
  uniqueBrands,
  selectedBrand,
  setSelectedBrand,
  selectedSkinType,
  setSelectedSkinType,
  onReset,
}: FilterPanelProps) {
  return (
    <div className="space-y-6 text-xs">
      <div className="space-y-2.5">
        <h4 className="font-bold no-text-ink text-sm">{NO_STRINGS.offersHeading}</h4>
        <label className="no-bg-studio flex items-center justify-between p-2.5 rounded-xl cursor-pointer min-h-[40px]">
          <span className="font-semibold">{NO_STRINGS.bestSellerOnly}</span>
          <input
            type="checkbox"
            checked={bestSellerOnly}
            onChange={(e) => setBestSellerOnly(e.target.checked)}
            className="no-checkbox-purple w-4 h-4"
          />
        </label>
        <label className="no-bg-studio flex items-center justify-between p-2.5 rounded-xl cursor-pointer min-h-[40px]">
          <span className="font-semibold no-text-crimson">{NO_STRINGS.flashOnly}</span>
          <input
            type="checkbox"
            checked={flashOnly}
            onChange={(e) => setFlashOnly(e.target.checked)}
            className="no-checkbox-crimson w-4 h-4"
          />
        </label>
      </div>

      <div className="space-y-2">
        <h4 className="font-bold no-text-ink text-sm">{NO_STRINGS.brandHeading}</h4>
        <div className="flex flex-wrap gap-1.5">
          {uniqueBrands.map((brand) => (
            <button
              key={brand}
              type="button"
              onClick={() => setSelectedBrand(brand)}
              className={`px-3 py-1.5 rounded-full text-[11px] font-medium transition-colors ${noDarkPillClass(
                selectedBrand === brand,
              )}`}
            >
              {brand}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <h4 className="font-bold no-text-ink text-sm">{NO_STRINGS.skinTypeHeading}</h4>
        <div className="flex flex-wrap gap-1.5">
          {NO_SKIN_TYPES.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setSelectedSkinType(st)}
              className={`px-3 py-1.5 rounded-full text-[11px] font-medium transition-colors ${noPurplePillClass(
                selectedSkinType === st,
              )}`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      <button
        type="button"
        onClick={onReset}
        className="no-reset-btn w-full h-10 rounded-full font-semibold flex items-center justify-center gap-1.5 transition-colors"
      >
        <RotateCcw className="w-3.5 h-3.5" />
        <span>{NO_STRINGS.resetFilters}</span>
      </button>
    </div>
  );
}

export default function NiceOneShowcase() {
  const [currency, setCurrency] = useState<NoCurrency>("SAR");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<NoCategoryId>("all");
  const [selectedBrand, setSelectedBrand] = useState(NO_STRINGS.allLabel);
  const [selectedSkinType, setSelectedSkinType] = useState(NO_STRINGS.allLabel);
  const [bestSellerOnly, setBestSellerOnly] = useState(false);
  const [flashOnly, setFlashOnly] = useState(false);
  const [sortBy, setSortBy] = useState<NoSortBy>("bestseller");
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const [secondsLeft, setSecondsLeft] = useState(NO_INITIAL_SECONDS);

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : NO_RESET_SECONDS));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const hh = String(Math.floor(secondsLeft / 3600)).padStart(2, "0");
  const mm = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, "0");
  const ss = String(secondsLeft % 60).padStart(2, "0");

  const [wishlist, setWishlist] = useState<string[]>([]);
  const [cart, setCart] = useState<NoCartEntry[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setWishlist(noLoadWishlist());
    setCart(noLoadCart());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    noSaveWishlist(wishlist);
  }, [wishlist, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    noSaveCart(cart);
  }, [cart, hydrated]);

  const [quickViewProduct, setQuickViewProduct] = useState<NoProduct | null>(null);
  const [qvQty, setQvQty] = useState(1);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [bagOpen, setBagOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [toast, setToast] = useState("");

  const [promoInput, setPromoInput] = useState("");
  const [promoApplied, setPromoApplied] = useState(false);

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [phoneError, setPhoneError] = useState("");
  const [address, setAddress] = useState("");
  const [sarPayMethod, setSarPayMethod] = useState<NoSarPayMethod>("apple");
  const [wilaya, setWilaya] = useState(NO_ALGERIA_WILAYAS[NO_DEFAULT_WILAYA_INDEX]);
  const [deliveryType, setDeliveryType] = useState<NoDeliveryType>("domicile");
  const [orderConfirmed, setOrderConfirmed] = useState<NoOrderConfirmation | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 2500);
    return () => clearTimeout(timer);
  }, [toast]);

  const uniqueBrands = useMemo(
    () => [NO_STRINGS.allLabel, ...Array.from(new Set(NO_PRODUCTS.map((p) => p.brand)))],
    [],
  );

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = NO_PRODUCTS.filter((p) => {
      if (activeCategory === "flash" && !p.flashSale) return false;
      if (
        activeCategory !== "all" &&
        activeCategory !== "flash" &&
        p.category !== activeCategory
      ) {
        return false;
      }
      if (selectedBrand !== NO_STRINGS.allLabel && p.brand !== selectedBrand) return false;
      if (
        selectedSkinType !== NO_STRINGS.allLabel &&
        !p.skinTypes.includes(selectedSkinType)
      ) {
        return false;
      }
      if (bestSellerOnly && !p.bestSeller) return false;
      if (flashOnly && !p.flashSale) return false;
      if (q) {
        const hay = `${p.brand} ${p.brandAr} ${p.name}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "discount") return b.discount - a.discount;
      if (sortBy === "price_asc") return a.priceSAR - b.priceSAR;
      if (sortBy === "price_desc") return b.priceSAR - a.priceSAR;
      if (sortBy === "rating") return b.rating - a.rating || b.reviews - a.reviews;
      return (b.bestSeller ? 1 : 0) - (a.bestSeller ? 1 : 0) || b.reviews - a.reviews;
    });
  }, [
    activeCategory,
    selectedBrand,
    selectedSkinType,
    bestSellerOnly,
    flashOnly,
    sortBy,
    searchQuery,
  ]);

  const toggleWishlist = (id: string) => {
    setWishlist((prev) => {
      const exists = prev.includes(id);
      setToast(exists ? NO_STRINGS.toastFavRemoved : NO_STRINGS.toastFavAdded);
      return exists ? prev.filter((x) => x !== id) : [...prev, id];
    });
  };

  const addToCart = (product: NoProduct, qty = 1) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.id === product.id ? { ...i, qty: i.qty + qty } : i,
        );
      }
      return [...prev, { id: product.id, qty }];
    });
    setToast(noToastAdded(NO_STRINGS.toastCartAddedPre, product.brandAr));
  };

  const updateCartQty = (id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((i) => (i.id === id ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0),
    );
  };

  const cartDetailed = useMemo(
    () =>
      cart
        .map((item) => {
          const product = NO_PRODUCTS.find((p) => p.id === item.id);
          return product ? { ...item, product } : null;
        })
        .filter((entry): entry is NoCartEntry & { product: NoProduct } => Boolean(entry)),
    [cart],
  );

  const cartCount = cartDetailed.reduce((sum, i) => sum + i.qty, 0);
  const subtotalSAR = cartDetailed.reduce(
    (sum, i) => sum + i.product.priceSAR * i.qty,
    0,
  );
  const subtotalDisplay = noGetPrice(subtotalSAR, currency);
  const discountDisplay = promoApplied ? subtotalDisplay * 0.1 : 0;

  const freeShippingThreshold =
    currency === "SAR" ? NO_FREE_SHIPPING_SAR : NO_FREE_SHIPPING_DZD;
  const remainingForFree = Math.max(
    0,
    freeShippingThreshold - (subtotalDisplay - discountDisplay),
  );
  const freeProgressPct = Math.min(
    100,
    ((subtotalDisplay - discountDisplay) / freeShippingThreshold) * 100,
  );

  const deliveryFee =
    cartDetailed.length === 0
      ? 0
      : remainingForFree === 0
        ? 0
        : currency === "SAR"
          ? NO_SAR_DELIVERY_FEE
          : deliveryType === "domicile"
            ? NO_DZD_DOMICILE_FEE
            : NO_DZD_STOPDESK_FEE;

  const grandTotal = subtotalDisplay - discountDisplay + deliveryFee;

  const handleApplyPromo = () => {
    if (promoInput.trim().toUpperCase() === NO_PROMO_CODE) {
      setPromoApplied(true);
      setToast(NO_STRINGS.promoAppliedToast);
    } else {
      setToast(NO_STRINGS.promoErrorToast);
    }
  };

  const handleResetFilters = () => {
    setActiveCategory("all");
    setSelectedBrand(NO_STRINGS.allLabel);
    setSelectedSkinType(NO_STRINGS.allLabel);
    setBestSellerOnly(false);
    setFlashOnly(false);
    setSearchQuery("");
  };

  const handleCheckoutSubmit = (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setPhoneError("");
    if (currency === "DZD" && !noIsValidDzPhone(phone)) {
      setPhoneError(NO_STRINGS.phoneErrorDz);
      return;
    }
    setOrderConfirmed({
      ref: noGenerateOrderRef(),
      name: fullName.trim(),
      phone: phone.trim(),
      location: currency === "DZD" ? wilaya : address.trim(),
      total: noFormatPrice(grandTotal, currency),
    });
  };

  const sarPayOptions: Array<{ id: NoSarPayMethod; label: string; icon: typeof Smartphone }> = [
    { id: "apple", label: NO_STRINGS.payApple, icon: Smartphone },
    { id: "card", label: NO_STRINGS.payCard, icon: CreditCard },
    { id: "tabby", label: NO_STRINGS.payTabby, icon: Sparkles },
  ];

  return (
    <div dir="rtl" className="niceone-shell">
      {toast && (
        <div className="no-toast fixed bottom-6 left-1/2 -translate-x-1/2 z-[90] text-xs font-medium px-5 py-3 rounded-full shadow-xl flex items-center gap-2 max-w-[92vw]">
          <Sparkles className="w-3.5 h-3.5 no-text-crimson shrink-0" />
          <span className="truncate">{toast}</span>
        </div>
      )}

      <div className="no-promo-strip text-[11px] py-2 px-4 text-center font-medium">
        {NO_STRINGS.promoStripPre}{" "}
        <span className="font-bold no-text-pink-soft no-font-num" dir="ltr">
          {noFormatPrice(freeShippingThreshold, currency)}
        </span>
        {NO_STRINGS.promoStripMid}{" "}
        <span className="no-code-pill font-bold no-font-num px-2 py-0.5 rounded">
          {NO_PROMO_CODE}
        </span>
      </div>

      <header className="no-header sticky top-0 z-40 backdrop-blur-md">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="h-16 sm:h-[72px] flex items-center justify-between gap-2 sm:gap-6">
            <button
              type="button"
              onClick={handleResetFilters}
              className="flex flex-col items-start shrink-0 leading-none min-h-[44px] justify-center"
            >
              <span className="text-xl sm:text-2xl font-bold no-text-ink tracking-tight">
                {NO_STRINGS.brandAr}
              </span>
              <span className="text-[10px] font-bold tracking-[0.22em] no-text-purple no-font-num uppercase mt-0.5" dir="ltr">
                {NO_STRINGS.brandEn}
              </span>
            </button>

            <div className="hidden md:block flex-1 max-w-2xl relative">
              <Search className="w-4 h-4 no-text-muted absolute top-3 right-4" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={NO_STRINGS.searchDesktopPlaceholder}
                className="no-search-input w-full h-10 pr-11 pl-10 rounded-full text-xs transition-all"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label={NO_STRINGS.closeAria}
                  className="absolute top-3 left-3.5 no-text-muted"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setCurrency((c) => (c === "SAR" ? "DZD" : "SAR"))}
                className="no-curr-btn no-font-num min-h-[38px] px-2.5 sm:px-3 rounded-full text-[11px] font-bold transition-colors shrink-0"
                title={NO_STRINGS.currencyTitle}
              >
                {noCurrencyToggleLabel(currency)}
              </button>

              <button
                type="button"
                onClick={() => setWishlistOpen(true)}
                aria-label={NO_STRINGS.wishlistAria}
                className="no-icon-btn relative rounded-full flex items-center justify-center transition-colors"
              >
                <Heart className="w-5 h-5 no-text-ink" />
                {wishlist.length > 0 && (
                  <span className="no-bg-crimson no-font-num absolute top-0.5 right-0.5 min-w-[17px] h-[17px] px-1 rounded-full text-[10px] font-bold flex items-center justify-center">
                    {wishlist.length}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setBagOpen(true)}
                aria-label={NO_STRINGS.bagAria}
                className="no-btn-primary relative min-h-[40px] px-3 sm:px-3.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-colors"
              >
                <ShoppingBag className="w-4 h-4" />
                <span className="hidden sm:inline">{NO_STRINGS.bagLabel}</span>
                {cartCount > 0 && (
                  <span className="no-bg-crimson no-font-num min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-bold flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </button>
            </div>
          </div>

          <div className="md:hidden pb-3 relative">
            <Search className="w-4 h-4 no-text-muted absolute top-2.5 right-3.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={NO_STRINGS.searchMobilePlaceholder}
              className="no-search-input w-full h-9 pr-10 pl-8 rounded-full text-xs"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label={NO_STRINGS.closeAria}
                className="absolute top-2.5 left-3 no-text-muted"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        <nav className="no-cat-nav">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-2 overflow-x-auto no-no-scrollbar py-2.5">
            {NO_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                className={`px-4 min-h-[34px] rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${noCatBtnClass(
                  activeCategory === cat.id,
                  cat.id === "flash",
                )}`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </nav>
      </header>

      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-4">
        <div className="no-bg-studio border no-border rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="no-bg-purple-tint inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold">
              <Percent className="w-3.5 h-3.5 shrink-0" />
              <span>{NO_STRINGS.heroBadge}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold no-text-ink">
              {NO_STRINGS.heroTitle}
            </h1>
            <p className="text-xs sm:text-sm no-text-muted max-w-2xl">
              {NO_STRINGS.heroSub}
            </p>
          </div>

          <div className="no-bg-white border no-border rounded-2xl p-4 flex items-center gap-4 shrink-0 shadow-sm">
            <div className="no-bg-purple-tint w-10 h-10 rounded-xl flex items-center justify-center">
              <Timer className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] font-semibold no-text-muted">
                {NO_STRINGS.timerLabel}
              </p>
              <div className="flex items-center gap-1.5 mt-1 no-font-num font-bold text-base no-text-ink" dir="ltr">
                <span className="no-bg-ink px-2 py-0.5 rounded-md min-w-[32px] text-center">{hh}</span>
                <span className="no-text-purple">:</span>
                <span className="no-bg-ink px-2 py-0.5 rounded-md min-w-[32px] text-center">{mm}</span>
                <span className="no-text-purple">:</span>
                <span className="no-bg-crimson px-2 py-0.5 rounded-md min-w-[32px] text-center">{ss}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <main className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col lg:flex-row gap-8">
          <aside className="hidden lg:block w-64 shrink-0">
            <div className="sticky top-36 no-bg-white border no-border rounded-2xl p-5">
              <div className="flex items-center gap-2 pb-4 mb-4 border-b no-border">
                <SlidersHorizontal className="w-4 h-4 no-text-purple" />
                <h3 className="font-bold text-sm">{NO_STRINGS.filterHeading}</h3>
              </div>
              <FilterPanel
                bestSellerOnly={bestSellerOnly}
                setBestSellerOnly={setBestSellerOnly}
                flashOnly={flashOnly}
                setFlashOnly={setFlashOnly}
                uniqueBrands={uniqueBrands}
                selectedBrand={selectedBrand}
                setSelectedBrand={setSelectedBrand}
                selectedSkinType={selectedSkinType}
                setSelectedSkinType={setSelectedSkinType}
                onReset={handleResetFilters}
              />
            </div>
          </aside>

          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5 pb-3 border-b no-border">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setMobileFilterOpen(true)}
                  className="lg:hidden min-h-[38px] px-3.5 rounded-full border no-border no-bg-studio text-xs font-semibold flex items-center gap-1.5"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5 no-text-purple" />
                  <span>{NO_STRINGS.filterBtn}</span>
                </button>
                <p className="text-xs no-text-muted">
                  {NO_STRINGS.showingPre}{" "}
                  <strong className="no-text-ink no-font-num">{filteredProducts.length}</strong>{" "}
                  {NO_STRINGS.showingPost}
                </p>
              </div>

              <div className="relative flex items-center gap-2">
                <span className="text-xs no-text-muted hidden sm:inline">
                  {NO_STRINGS.sortLabel}
                </span>
                <div className="relative">
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as NoSortBy)}
                    className="no-select appearance-none h-9 pl-8 pr-4 rounded-full text-xs font-semibold cursor-pointer"
                  >
                    <option value="bestseller">{NO_STRINGS.sortBest}</option>
                    <option value="discount">{NO_STRINGS.sortDiscount}</option>
                    <option value="price_asc">{NO_STRINGS.sortPriceAsc}</option>
                    <option value="price_desc">{NO_STRINGS.sortPriceDesc}</option>
                    <option value="rating">{NO_STRINGS.sortRating}</option>
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 no-text-muted absolute left-3 top-2.5 pointer-events-none" />
                </div>
              </div>
            </div>

            {filteredProducts.length === 0 ? (
              <div className="no-bg-studio py-20 text-center rounded-3xl border no-border">
                <p className="text-sm font-bold no-text-ink">{NO_STRINGS.noMatches}</p>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="no-btn-primary mt-4 h-11 px-6 rounded-full text-xs font-semibold"
                >
                  {NO_STRINGS.showAllProducts}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3.5 sm:gap-5">
                {filteredProducts.map((product) => {
                  const isFav = wishlist.includes(product.id);
                  return (
                    <article
                      key={product.id}
                      className="no-card group rounded-2xl overflow-hidden flex flex-col transition-all duration-300 hover:shadow-lg"
                    >
                      <div className="no-bg-studio relative aspect-[4/4.3] p-3 sm:p-4 flex items-center justify-center overflow-hidden">
                        <div className="absolute top-2.5 right-2.5 z-10 flex flex-col items-start gap-1.5">
                          <span
                            className="no-bg-crimson no-font-num px-2 py-0.5 rounded-full text-[10px] font-bold"
                            dir="ltr"
                          >
                            {noFormatDiscount(product.discount)}
                          </span>
                          {product.bestSeller && (
                            <span className="no-bg-ink px-2 py-0.5 rounded-full text-[10px] font-semibold">
                              {NO_STRINGS.badgeBest}
                            </span>
                          )}
                          {product.flashSale && (
                            <span className="no-bg-purple px-2 py-0.5 rounded-full text-[10px] font-semibold inline-flex items-center gap-1">
                              <Timer className="w-2.5 h-2.5" />
                              <span>{NO_STRINGS.badgeFlash}</span>
                            </span>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => toggleWishlist(product.id)}
                          aria-label={NO_STRINGS.wishlistAria}
                          className="no-heart-btn absolute top-2.5 left-2.5 z-10 w-8 h-8 rounded-full flex items-center justify-center hover:scale-105 transition-transform"
                        >
                          <Heart className={`w-4 h-4 ${noHeartClass(isFav)}`} />
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setQuickViewProduct(product);
                            setQvQty(1);
                          }}
                          className="w-full h-full flex items-center justify-center transition-transform duration-300 group-hover:scale-105"
                        >
                          <SkincareSVG product={product} className="w-full h-full max-h-[185px]" />
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setQuickViewProduct(product);
                            setQvQty(1);
                          }}
                          className="no-qv-pill hidden sm:flex absolute bottom-3 left-1/2 -translate-x-1/2 h-8 px-3.5 rounded-full text-[11px] font-semibold items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap"
                        >
                          <Eye className="w-3.5 h-3.5 no-text-purple" />
                          <span>{NO_STRINGS.quickView}</span>
                        </button>
                      </div>

                      <div className="p-3 sm:p-4 flex flex-col flex-1 gap-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-bold no-text-purple truncate">
                            {product.brandAr}
                          </span>
                          <span className="inline-flex items-center gap-0.5 text-[11px] no-font-num shrink-0" dir="ltr">
                            <Star className="w-3 h-3 no-text-amber fill-current" />
                            <strong>{product.rating.toFixed(1)}</strong>
                            <span className="no-text-gray-400">{noReviewsParen(product.reviews)}</span>
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            setQuickViewProduct(product);
                            setQvQty(1);
                          }}
                          className="no-card-title text-xs sm:text-[13px] font-semibold no-text-ink leading-snug line-clamp-2 text-right transition-colors min-h-[34px]"
                        >
                          {product.name}
                        </button>

                        <div className="mt-auto pt-2.5 flex items-end justify-between gap-2">
                          <div className="flex flex-col no-font-num leading-tight" dir="ltr">
                            <span className="text-[11px] no-text-gray-400 line-through">
                              {noFormatPrice(noGetPrice(product.originalSAR, currency), currency)}
                            </span>
                            <span className="text-sm sm:text-base font-bold no-text-crimson">
                              {noFormatPrice(noGetPrice(product.priceSAR, currency), currency)}
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={() => addToCart(product, 1)}
                            aria-label={NO_STRINGS.quickAddAria}
                            className="no-btn-primary w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-colors shadow-sm"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </main>

      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="no-bg-studio border no-border rounded-2xl p-5 flex items-center gap-4">
            <div className="no-bg-white border no-border w-11 h-11 rounded-full flex items-center justify-center no-text-purple shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs sm:text-sm font-bold no-text-ink">{NO_STRINGS.trust1Title}</h4>
              <p className="text-[11px] no-text-muted mt-0.5">{NO_STRINGS.trust1Sub}</p>
            </div>
          </div>

          <div className="no-bg-studio border no-border rounded-2xl p-5 flex items-center gap-4">
            <div className="no-bg-white border no-border w-11 h-11 rounded-full flex items-center justify-center no-text-purple shrink-0">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs sm:text-sm font-bold no-text-ink">{NO_STRINGS.trust2Title}</h4>
              <p className="text-[11px] no-text-muted mt-0.5">
                {NO_STRINGS.trust2Pre}{" "}
                <span className="no-font-num" dir="ltr">
                  {noFormatPrice(freeShippingThreshold, currency)}
                </span>
              </p>
            </div>
          </div>

          <div className="no-bg-studio border no-border rounded-2xl p-5 flex items-center gap-4">
            <div className="no-bg-white border no-border w-11 h-11 rounded-full flex items-center justify-center no-text-purple shrink-0">
              <CreditCard className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs sm:text-sm font-bold no-text-ink">{NO_STRINGS.trust3Title}</h4>
              <p className="text-[11px] no-text-muted mt-0.5">{NO_STRINGS.trust3Sub}</p>
            </div>
          </div>
        </div>
      </section>

      <footer className="no-footer mt-6">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <div className="text-center sm:text-start">
            <span className="text-lg font-bold">{NO_STRINGS.brandAr}</span>
            <span className="mx-2 no-text-purple">|</span>
            <span className="no-font-num font-bold tracking-[0.18em] no-text-purple-light uppercase">
              {NO_STRINGS.brandEn}
            </span>
            <p className="no-text-gray-400 mt-1">{NO_STRINGS.footerTag}</p>
          </div>
          <p className="text-[11px] no-text-gray-400">{NO_STRINGS.footerCopy}</p>
        </div>
      </footer>

      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex justify-end">
          <div
            onClick={() => setMobileFilterOpen(false)}
            className="no-overlay-50 absolute inset-0"
          />
          <aside className="relative w-full max-w-xs no-bg-white h-full p-5 overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between pb-4 mb-4 border-b no-border">
              <h3 className="font-bold text-sm">{NO_STRINGS.filterMobileHeading}</h3>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                aria-label={NO_STRINGS.closeAria}
                className="no-icon-btn rounded-full flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <FilterPanel
              bestSellerOnly={bestSellerOnly}
              setBestSellerOnly={setBestSellerOnly}
              flashOnly={flashOnly}
              setFlashOnly={setFlashOnly}
              uniqueBrands={uniqueBrands}
              selectedBrand={selectedBrand}
              setSelectedBrand={setSelectedBrand}
              selectedSkinType={selectedSkinType}
              setSelectedSkinType={setSelectedSkinType}
              onReset={handleResetFilters}
            />
          </aside>
        </div>
      )}

      {quickViewProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setQuickViewProduct(null)}
            className="no-overlay-60 absolute inset-0 backdrop-blur-sm"
          />
          <div className="relative no-bg-white rounded-3xl w-full max-w-3xl overflow-hidden shadow-2xl grid grid-cols-1 md:grid-cols-2 border no-border max-h-[92vh] overflow-y-auto">
            <button
              type="button"
              onClick={() => setQuickViewProduct(null)}
              aria-label={NO_STRINGS.closeAria}
              className="no-heart-btn absolute top-3 left-3 z-10 w-9 h-9 rounded-full flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="no-bg-studio p-8 flex items-center justify-center min-h-[260px]">
              <SkincareSVG product={quickViewProduct} className="w-full max-w-[240px]" />
            </div>

            <div className="p-6 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold no-text-purple">
                    {noBrandPair(quickViewProduct.brand, quickViewProduct.brandAr)}
                  </span>
                  <span className="no-bg-crimson no-font-num px-2 py-0.5 rounded-full text-[10px] font-bold" dir="ltr">
                    {noFormatDiscount(quickViewProduct.discount)}
                  </span>
                </div>

                <h3 className="text-lg font-bold no-text-ink leading-snug">
                  {quickViewProduct.name}
                </h3>

                <div className="flex items-center gap-2 text-xs no-font-num">
                  <Star className="w-4 h-4 no-text-amber fill-current" />
                  <strong>{quickViewProduct.rating.toFixed(1)}</strong>
                  <span className="no-text-muted">
                    {noReviewsTag(quickViewProduct.reviews, NO_STRINGS.qvReviewsSuffix)}
                  </span>
                </div>

                <div className="flex items-baseline gap-2.5 no-font-num" dir="ltr">
                  <span className="text-2xl font-bold no-text-crimson">
                    {noFormatPrice(noGetPrice(quickViewProduct.priceSAR, currency), currency)}
                  </span>
                  <span className="text-sm no-text-gray-400 line-through">
                    {noFormatPrice(noGetPrice(quickViewProduct.originalSAR, currency), currency)}
                  </span>
                </div>

                <div className="space-y-1.5 pt-2 border-t no-border text-xs">
                  <p className="font-bold no-text-ink">{NO_STRINGS.qvBenefitsTitle}</p>
                  <ul className="space-y-1 no-text-slate">
                    {quickViewProduct.benefits.map((b, i) => (
                      <li key={i} className="flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 no-text-purple shrink-0" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-1.5 text-xs">
                  <p className="font-bold no-text-ink">{NO_STRINGS.qvIngredientsTitle}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {quickViewProduct.ingredients.map((ing, i) => (
                      <span
                        key={i}
                        className="no-bg-studio px-2.5 py-1 rounded-full text-[11px] font-medium no-text-slate"
                      >
                        {ing}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <div className="flex items-center border no-border rounded-full h-11 overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setQvQty((q) => Math.max(1, q - 1))}
                    className="no-qty-btn w-9 h-full flex items-center justify-center"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-8 text-center text-xs font-bold no-font-num">{qvQty}</span>
                  <button
                    type="button"
                    onClick={() => setQvQty((q) => q + 1)}
                    className="no-qty-btn w-9 h-full flex items-center justify-center"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    addToCart(quickViewProduct, qvQty);
                    setQuickViewProduct(null);
                    setBagOpen(true);
                  }}
                  className="no-btn-primary flex-1 h-11 rounded-full text-xs font-bold transition-colors"
                >
                  {NO_STRINGS.addToCart}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {wishlistOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div onClick={() => setWishlistOpen(false)} className="no-overlay-50 absolute inset-0" />
          <aside className="relative w-full max-w-md no-bg-white h-full flex flex-col shadow-2xl">
            <div className="p-5 border-b no-border flex items-center justify-between">
              <h3 className="font-bold">
                {NO_STRINGS.wishlistTitle}{" "}
                <span className="no-font-num">{noCountTag(wishlist.length)}</span>
              </h3>
              <button
                type="button"
                onClick={() => setWishlistOpen(false)}
                aria-label={NO_STRINGS.closeAria}
                className="no-icon-btn rounded-full flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {wishlist.length === 0 ? (
                <p className="text-xs no-text-muted text-center py-14">
                  {NO_STRINGS.wishlistEmpty}
                </p>
              ) : (
                wishlist.map((id) => {
                  const p = NO_PRODUCTS.find((x) => x.id === id);
                  if (!p) return null;
                  return (
                    <div key={p.id} className="flex gap-3 pb-4 border-b no-border">
                      <div className="no-bg-studio w-20 h-20 rounded-xl p-2 shrink-0">
                        <SkincareSVG product={p} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[11px] font-bold no-text-purple">{p.brandAr}</p>
                        <p className="text-xs font-semibold line-clamp-2">{p.name}</p>
                        <p className="text-xs font-bold no-text-crimson mt-1 no-font-num" dir="ltr">
                          {noFormatPrice(noGetPrice(p.priceSAR, currency), currency)}
                        </p>
                        <div className="flex items-center gap-2 mt-2">
                          <button
                            type="button"
                            onClick={() => addToCart(p, 1)}
                            className="no-btn-primary h-8 px-3 rounded-full text-[10px] font-semibold"
                          >
                            {NO_STRINGS.addToCart}
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleWishlist(p.id)}
                            className="no-trash-btn w-8 h-8 flex items-center justify-center"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </aside>
        </div>
      )}

      {bagOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div onClick={() => setBagOpen(false)} className="no-overlay-50 absolute inset-0" />
          <aside className="relative w-full max-w-md no-bg-white h-full flex flex-col shadow-2xl">
            <div className="no-bg-ink p-5 flex items-center justify-between">
              <h3 className="font-bold">
                {NO_STRINGS.bagTitle}{" "}
                <span className="no-font-num">{noCountTag(cartCount)}</span>
              </h3>
              <button
                type="button"
                onClick={() => setBagOpen(false)}
                aria-label={NO_STRINGS.closeAria}
                className="w-10 h-10 flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="no-bg-studio px-5 py-3 border-b no-border text-[11px]">
              {remainingForFree === 0 && subtotalDisplay > 0 ? (
                <p className="font-bold no-text-purple">{NO_STRINGS.freeUnlocked}</p>
              ) : (
                <p className="no-text-slate">
                  {NO_STRINGS.freeAwayPre}{" "}
                  <strong className="no-font-num no-text-ink" dir="ltr">
                    {noFormatPrice(remainingForFree, currency)}
                  </strong>{" "}
                  {NO_STRINGS.freeAwayPost}
                </p>
              )}
              <div className="no-progress-track w-full h-1.5 rounded-full mt-2 overflow-hidden">
                <div
                  className="no-progress-bar h-full transition-all duration-300"
                  style={noProgressStyle(freeProgressPct)}
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {cartDetailed.length === 0 ? (
                <p className="text-xs no-text-muted text-center py-14">
                  {NO_STRINGS.bagEmpty}
                </p>
              ) : (
                cartDetailed.map((item) => (
                  <div key={item.id} className="flex gap-3 pb-4 border-b no-border">
                    <div className="no-bg-studio w-20 h-20 rounded-xl p-2 shrink-0">
                      <SkincareSVG product={item.product} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[11px] font-bold no-text-purple">{item.product.brandAr}</p>
                      <p className="text-xs font-semibold line-clamp-2">{item.product.name}</p>
                      <div className="flex items-center justify-between mt-2.5 gap-2">
                        <div className="flex items-center border no-border rounded-full overflow-hidden">
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.id, -1)}
                            className="no-qty-btn w-8 h-8 flex items-center justify-center"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-7 text-center text-xs font-bold no-font-num">
                            {item.qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.id, 1)}
                            className="no-qty-btn w-8 h-8 flex items-center justify-center"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold no-font-num no-text-crimson" dir="ltr">
                            {noFormatPrice(
                              noGetPrice(item.product.priceSAR, currency) * item.qty,
                              currency,
                            )}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.id, -item.qty)}
                            className="no-trash-btn w-8 h-8 flex items-center justify-center"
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

            {cartDetailed.length > 0 && (
              <div className="p-5 border-t no-border space-y-3 no-bg-white">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder={NO_STRINGS.promoPlaceholder}
                    className="no-input no-font-num flex-1 h-10 px-3 rounded-full text-xs"
                  />
                  <button
                    type="button"
                    onClick={handleApplyPromo}
                    className="no-promo-btn h-10 px-4 rounded-full text-xs font-bold"
                  >
                    {NO_STRINGS.promoApply}
                  </button>
                </div>

                <div className="space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span className="no-text-muted">{NO_STRINGS.subtotal}</span>
                    <span className="font-bold no-font-num" dir="ltr">
                      {noFormatPrice(subtotalDisplay, currency)}
                    </span>
                  </div>
                  {promoApplied && (
                    <div className="flex justify-between no-text-purple font-semibold">
                      <span>{NO_STRINGS.promoDiscountLabel}</span>
                      <span className="no-font-num" dir="ltr">
                        {noFormatNegPrice(discountDisplay, currency)}
                      </span>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setBagOpen(false);
                    setOrderConfirmed(null);
                    setPhoneError("");
                    setCheckoutOpen(true);
                  }}
                  className="no-btn-primary w-full h-12 rounded-full text-xs font-bold transition-colors"
                >
                  {NO_STRINGS.checkoutBtn}
                </button>
              </div>
            )}
          </aside>
        </div>
      )}

      {checkoutOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setCheckoutOpen(false)}
            className="no-overlay-60 absolute inset-0 backdrop-blur-sm"
          />
          <div className="relative no-bg-white rounded-3xl w-full max-w-lg max-h-[92vh] overflow-y-auto p-6 shadow-2xl border no-border">
            {orderConfirmed ? (
              <div className="text-center py-6 space-y-4">
                <CheckCircle2 className="w-14 h-14 mx-auto no-text-purple" />
                <h3 className="text-2xl font-bold">{NO_STRINGS.orderSuccessTitle}</h3>
                <p className="text-xs no-text-muted">
                  {NO_STRINGS.orderRefLabel}{" "}
                  <strong className="no-text-purple no-font-num">{orderConfirmed.ref}</strong>
                </p>
                <div className="no-bg-studio rounded-2xl p-4 text-xs space-y-1.5 text-start border no-border">
                  <p>
                    {NO_STRINGS.orderNameLabel} <strong>{orderConfirmed.name}</strong>
                  </p>
                  <p>
                    {NO_STRINGS.orderPhoneLabel}{" "}
                    <strong className="no-font-num" dir="ltr">{orderConfirmed.phone}</strong>
                  </p>
                  <p>
                    {NO_STRINGS.orderLocLabel} <strong>{orderConfirmed.location}</strong>
                  </p>
                  <p className="pt-2 border-t no-border text-sm">
                    {NO_STRINGS.orderTotalLabel}{" "}
                    <strong className="no-text-crimson no-font-num" dir="ltr">
                      {orderConfirmed.total}
                    </strong>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setCart([]);
                    setPromoApplied(false);
                    setCheckoutOpen(false);
                  }}
                  className="no-btn-primary h-11 px-8 rounded-full text-xs font-bold"
                >
                  {NO_STRINGS.backToStore}
                </button>
              </div>
            ) : (
              <form onSubmit={handleCheckoutSubmit} className="space-y-4 text-xs">
                <div className="flex items-center justify-between border-b no-border pb-3">
                  <h3 className="text-lg font-bold">
                    {currency === "DZD"
                      ? NO_STRINGS.checkoutTitleDz
                      : NO_STRINGS.checkoutTitleSar}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setCheckoutOpen(false)}
                    aria-label={NO_STRINGS.closeAria}
                    className="no-icon-btn rounded-full flex items-center justify-center"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div>
                  <label className="font-bold block mb-1">{NO_STRINGS.fullName}</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={NO_STRINGS.fullNamePlaceholder}
                    className="no-input w-full h-11 px-3 rounded-xl"
                  />
                </div>

                <div>
                  <label className="font-bold block mb-1">{NO_STRINGS.phone}</label>
                  <input
                    type="tel"
                    required
                    dir="ltr"
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      if (phoneError) setPhoneError("");
                    }}
                    placeholder={
                      currency === "DZD"
                        ? NO_STRINGS.phonePlaceholderDz
                        : NO_STRINGS.phonePlaceholderSar
                    }
                    className="no-input no-font-num w-full h-11 px-3 rounded-xl"
                  />
                  {phoneError && (
                    <p className="text-[11px] no-text-crimson mt-1 font-semibold">
                      {phoneError}
                    </p>
                  )}
                </div>

                {currency === "DZD" ? (
                  <>
                    <div>
                      <label className="font-bold block mb-1">{NO_STRINGS.wilaya}</label>
                      <select
                        value={wilaya}
                        onChange={(e) => setWilaya(e.target.value)}
                        className="no-input w-full h-11 px-3 rounded-xl"
                      >
                        {NO_ALGERIA_WILAYAS.map((w) => (
                          <option key={w} value={w}>
                            {w}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setDeliveryType("domicile")}
                        className={`p-3 rounded-xl border text-start transition-colors min-h-[56px] ${noOptionBtnClass(
                          deliveryType === "domicile",
                        )}`}
                      >
                        <p className="font-bold">{NO_STRINGS.domicile}</p>
                        <p className="text-[11px] no-text-muted no-font-num" dir="ltr">
                          {remainingForFree === 0
                            ? NO_STRINGS.free
                            : noFormatPrice(NO_DZD_DOMICILE_FEE, "DZD")}
                        </p>
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeliveryType("stopdesk")}
                        className={`p-3 rounded-xl border text-start transition-colors min-h-[56px] ${noOptionBtnClass(
                          deliveryType === "stopdesk",
                        )}`}
                      >
                        <p className="font-bold">{NO_STRINGS.stopDesk}</p>
                        <p className="text-[11px] no-text-muted no-font-num" dir="ltr">
                          {remainingForFree === 0
                            ? NO_STRINGS.free
                            : noFormatPrice(NO_DZD_STOPDESK_FEE, "DZD")}
                        </p>
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="space-y-2">
                    <label className="font-bold block">{NO_STRINGS.payMethodLabel}</label>
                    <div className="grid grid-cols-3 gap-2">
                      {sarPayOptions.map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setSarPayMethod(m.id)}
                          className={`p-2.5 rounded-xl border flex flex-col items-center gap-1 transition-colors min-h-[60px] justify-center ${noOptionBtnClass(
                            sarPayMethod === m.id,
                          )}`}
                        >
                          <m.icon className="w-4 h-4" />
                          <span className="font-bold text-[11px]">{m.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <label className="font-bold block mb-1">{NO_STRINGS.address}</label>
                  <input
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder={NO_STRINGS.addressPlaceholder}
                    className="no-input w-full h-11 px-3 rounded-xl"
                  />
                </div>

                <div className="no-bg-studio rounded-2xl p-4 space-y-1.5 border no-border">
                  <div className="flex justify-between">
                    <span>{NO_STRINGS.subtotal}</span>
                    <span className="no-font-num font-semibold" dir="ltr">
                      {noFormatPrice(subtotalDisplay, currency)}
                    </span>
                  </div>
                  {promoApplied && (
                    <div className="flex justify-between no-text-purple">
                      <span>{NO_STRINGS.promoDiscountLabel}</span>
                      <span className="no-font-num" dir="ltr">
                        {noFormatNegPrice(discountDisplay, currency)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>{NO_STRINGS.deliveryFee}</span>
                    <span className="no-font-num font-semibold" dir="ltr">
                      {deliveryFee === 0
                        ? NO_STRINGS.free
                        : noFormatPrice(deliveryFee, currency)}
                    </span>
                  </div>
                  <div className="flex justify-between font-bold text-sm pt-2 border-t no-border">
                    <span>{NO_STRINGS.finalTotal}</span>
                    <span className="no-text-crimson no-font-num" dir="ltr">
                      {noFormatPrice(grandTotal, currency)}
                    </span>
                  </div>
                </div>

                <button
                  type="submit"
                  className="no-btn-primary w-full h-12 rounded-full font-bold transition-colors"
                >
                  {NO_STRINGS.confirmOrder}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
