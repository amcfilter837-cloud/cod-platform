import React, { useEffect, useMemo, useState } from "react";
import ProductActionButtons from "@/theme/components/checkout/ProductActionButtons";
import { triggerPartixQuickOrder } from "@/theme/components/checkout/PartixCheckoutProvider";
import {
  Banknote,
  Check,
  CheckCircle2,
  CreditCard,
  Eye,
  Heart,
  Minus,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Tag,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import {
  CP_AGE_KEYS,
  CP_ALGERIA_WILAYAS,
  CP_DEPT_KEYS,
  CP_DESIGNER_BRANDS,
  CP_DOMICILE_FEE_DZD,
  CP_DOMICILE_FEE_USD,
  CP_FREE_SHIPPING_USD,
  CP_HERO_TILES,
  CP_PRODUCTS,
  CP_PROMO_CODE,
  CP_STOPDESK_FEE_DZD,
  CP_STOPDESK_FEE_USD,
  CP_SVG_SHADOW_HEX,
  CP_SVG_SOLE_BORDER_HEX,
  CP_SVG_SOLE_BOTTOM_HEX,
  CP_SVG_WHITE_HEX,
  CP_USD_TO_DZD,
  cpAgeBtnClass,
  cpBadgeEndPosClass,
  cpBadgeStartPosClass,
  cpBrandBtnClass,
  cpCloseBtnPosClass,
  cpCountBadgePosClass,
  cpCurrencyToggleLabel,
  cpDeptBtnClass,
  cpDrawerBorderClass,
  cpDrawerSideClass,
  cpFeeText,
  cpFormatDiscountPct,
  cpFormatNegPrice,
  cpFormatPrice,
  cpGenerateOrderRef,
  cpHeartClass,
  cpHeroMediaBorderClass,
  cpInputIconPosClass,
  cpInputPadClass,
  cpJoinToast,
  cpLabelMarginEndClass,
  cpLoadCart,
  cpLoadWishlist,
  cpOptionBtnClass,
  cpPriceClass,
  cpProgressStyle,
  cpSaveCart,
  cpSaveWishlist,
  cpSwatchBtnClass,
  cpSwatchStyle,
  cpTextAlignClass,
  type CpAgeKey,
  type CpCartItem,
  type CpCurrency,
  type CpDeliveryMethod,
  type CpDeptKey,
  type CpLocale,
  type CpOrderConfirmation,
  type CpPaymentMethod,
  type CpProduct,
  type CpSilhouette,
} from "@/theme/showcases/childsplay-data";

export interface ChildsplayProductCopy {
  title: string;
  fabric: string;
  care: string;
}

export interface ChildsplayLabels {
  brandWordmark: string;
  brandSubtitle: string;
  announcements: [string, string];
  depts: Record<CpDeptKey, string>;
  ages: Record<CpAgeKey, string>;
  searchAria: string;
  closeAria: string;
  searchPlaceholder: string;
  clearText: string;
  currencyAria: string;
  wishlistAria: string;
  bagAria: string;
  quickViewAria: string;
  saveFavAria: string;
  heroEyebrow: string;
  heroHeadline: string;
  heroSubline: string;
  heroCtaBoys: string;
  heroCtaGirls: string;
  heroCtaBaby: string;
  brandsLabel: string;
  agesLabel: string;
  allLabel: string;
  featuredTitle: string;
  pieceUnit: string;
  noMatches: string;
  resetAll: string;
  newBadge: string;
  addToBag: string;
  addShort: string;
  colorLabel: string;
  sizeLabel: string;
  fabricLabel: string;
  careLabel: string;
  wishlistTitle: string;
  wishlistEmpty: string;
  bagTitle: string;
  bagEmpty: string;
  freeShipUnlocked: string;
  freeShipPre: string;
  freeShipPost: string;
  promoPlaceholder: string;
  promoApply: string;
  promoAppliedLabel: string;
  promoError: string;
  promoToast: string;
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
  toastFavPre: string;
  toastFavPost: string;
  toastCartPre: string;
  toastCartPost: string;
  guarantees: Array<{ title: string; sub: string }>;
  footerCopy: string;
  products: Record<string, ChildsplayProductCopy>;
}

interface KidsItemSVGProps {
  silhouette: CpSilhouette;
  primaryHex: string;
  secondaryHex: string;
  accentHex: string;
  className?: string;
}

function KidsItemSVG({
  silhouette,
  primaryHex,
  secondaryHex,
  accentHex,
  className = "w-full h-full",
}: KidsItemSVGProps) {
  return (
    <svg
      viewBox="0 0 220 210"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <ellipse
        cx="110"
        cy="186"
        rx="58"
        ry="8"
        fill={CP_SVG_SHADOW_HEX}
        fillOpacity="0.06"
      />

      {silhouette === "puffer" && (
        <g>
          <path
            d="M84 52C84 30 136 30 136 52V62H84V52Z"
            fill={primaryHex}
            stroke={secondaryHex}
            strokeWidth="1.5"
          />
          <path
            d="M62 66L36 122L54 130L72 90V66H62Z"
            fill={primaryHex}
            stroke={secondaryHex}
            strokeWidth="1.4"
          />
          <path
            d="M158 66L184 122L166 130L148 90V66H158Z"
            fill={primaryHex}
            stroke={secondaryHex}
            strokeWidth="1.4"
          />
          <rect
            x="64"
            y="60"
            width="92"
            height="114"
            rx="14"
            fill={primaryHex}
            stroke={secondaryHex}
            strokeWidth="1.6"
          />
          <line x1="65" y1="88" x2="155" y2="88" stroke={secondaryHex} strokeOpacity="0.55" strokeWidth="1.5" />
          <line x1="65" y1="116" x2="155" y2="116" stroke={secondaryHex} strokeOpacity="0.55" strokeWidth="1.5" />
          <line x1="65" y1="144" x2="155" y2="144" stroke={secondaryHex} strokeOpacity="0.55" strokeWidth="1.5" />
          <line x1="110" y1="60" x2="110" y2="174" stroke={accentHex} strokeWidth="3" />
          <circle cx="88" cy="75" r="5" fill={CP_SVG_WHITE_HEX} fillOpacity="0.9" />
          <circle cx="88" cy="75" r="2.2" fill={accentHex} />
        </g>
      )}

      {(silhouette === "dress-plaid" || silhouette === "dress-floral" || silhouette === "tulle-dress") && (
        <g>
          <path
            d="M90 44C90 36 130 36 130 44L126 56H94L90 44Z"
            fill={CP_SVG_WHITE_HEX}
            fillOpacity="0.9"
            stroke={secondaryHex}
            strokeWidth="1.2"
          />
          <path
            d="M84 52L58 84L70 94L88 74V52H84Z"
            fill={primaryHex}
            stroke={secondaryHex}
            strokeWidth="1.3"
          />
          <path
            d="M136 52L162 84L150 94L132 74V52H136Z"
            fill={primaryHex}
            stroke={secondaryHex}
            strokeWidth="1.3"
          />
          <rect
            x="82"
            y="52"
            width="56"
            height="44"
            rx="6"
            fill={primaryHex}
            stroke={secondaryHex}
            strokeWidth="1.3"
          />
          <path
            d="M82 96H138L164 174C165 177 162 180 159 180H61C58 180 55 177 56 174L82 96Z"
            fill={primaryHex}
            stroke={secondaryHex}
            strokeWidth="1.4"
          />
          {silhouette === "dress-plaid" && (
            <g opacity="0.28">
              <line x1="94" y1="54" x2="80" y2="180" stroke={secondaryHex} strokeWidth="2.5" />
              <line x1="126" y1="54" x2="140" y2="180" stroke={secondaryHex} strokeWidth="2.5" />
              <line x1="68" y1="124" x2="152" y2="124" stroke={accentHex} strokeWidth="2" />
              <line x1="62" y1="150" x2="158" y2="150" stroke={secondaryHex} strokeWidth="2.5" />
            </g>
          )}
          {silhouette === "dress-floral" && (
            <g>
              <circle cx="88" cy="128" r="5" fill={secondaryHex} fillOpacity="0.7" />
              <circle cx="132" cy="138" r="6" fill={secondaryHex} fillOpacity="0.7" />
              <circle cx="108" cy="160" r="5" fill={secondaryHex} fillOpacity="0.7" />
              <circle cx="96" cy="132" r="2.5" fill={accentHex} />
              <circle cx="124" cy="142" r="2.5" fill={accentHex} />
            </g>
          )}
          {silhouette === "tulle-dress" && (
            <g stroke={secondaryHex} strokeOpacity="0.35" strokeWidth="1.2">
              <path d="M62 152Q110 166 158 152" />
              <path d="M58 168Q110 180 162 168" />
            </g>
          )}
          <rect x="80" y="92" width="60" height="8" rx="2" fill={secondaryHex} />
          <circle cx="110" cy="96" r="5" fill={accentHex} />
        </g>
      )}

      {silhouette === "romper" && (
        <g>
          <path d="M72 56L48 78L60 92L78 76V56H72Z" fill={primaryHex} stroke={secondaryHex} strokeWidth="1.3" />
          <path d="M148 56L172 78L160 92L142 76V56H148Z" fill={primaryHex} stroke={secondaryHex} strokeWidth="1.3" />
          <path
            d="M72 52H148V152H122V128H98V152H72V52Z"
            fill={primaryHex}
            stroke={secondaryHex}
            strokeWidth="1.4"
          />
          <path d="M90 52C90 62 130 62 130 52" fill={CP_SVG_WHITE_HEX} stroke={secondaryHex} strokeWidth="1.4" />
          <rect x="104" y="58" width="4" height="68" fill={secondaryHex} fillOpacity="0.8" />
          <rect x="108" y="58" width="4" height="68" fill={accentHex} fillOpacity="0.8" />
          <rect x="112" y="58" width="4" height="68" fill={secondaryHex} fillOpacity="0.8" />
          <rect x="70" y="148" width="30" height="8" rx="3" fill={secondaryHex} />
          <rect x="120" y="148" width="30" height="8" rx="3" fill={secondaryHex} />
        </g>
      )}

      {silhouette === "tracksuit" && (
        <g>
          <path d="M64 46L44 86L56 92L72 64V46H64Z" fill={primaryHex} stroke={secondaryHex} strokeWidth="1.2" />
          <path d="M156 46L176 86L164 92L148 64V46H156Z" fill={primaryHex} stroke={secondaryHex} strokeWidth="1.2" />
          <rect x="68" y="42" width="84" height="62" rx="8" fill={primaryHex} stroke={secondaryHex} strokeWidth="1.4" />
          <line x1="110" y1="42" x2="110" y2="104" stroke={secondaryHex} strokeWidth="2.4" />
          <rect x="78" y="60" width="22" height="5" rx="1.5" fill={secondaryHex} />
          <path
            d="M74 112H146L142 178H120L110 138L100 178H78L74 112Z"
            fill={primaryHex}
            stroke={secondaryHex}
            strokeWidth="1.4"
          />
          <line x1="78" y1="116" x2="142" y2="116" stroke={secondaryHex} strokeWidth="2" />
        </g>
      )}

      {silhouette === "sneaker" && (
        <g>
          <path
            d="M36 154H184C190 154 194 148 190 142L178 128L42 136L34 148C33 151 34 154 36 154Z"
            fill={CP_SVG_WHITE_HEX}
            stroke={CP_SVG_SOLE_BORDER_HEX}
            strokeWidth="1.5"
          />
          <path d="M36 154H184V160H38C36 160 35 157 36 154Z" fill={CP_SVG_SOLE_BOTTOM_HEX} />
          <path
            d="M44 138L62 96L92 104L118 88L152 114L178 128H44V138Z"
            fill={primaryHex}
            stroke={accentHex}
            strokeWidth="1.4"
          />
          <path d="M62 96L86 122L60 136L44 138L62 96Z" fill={secondaryHex} fillOpacity="0.85" />
          <path d="M126 116L152 114L176 128H136L126 116Z" fill={secondaryHex} fillOpacity="0.85" />
          <path d="M98 112L108 130H116L106 112H98Z" fill={CP_SVG_WHITE_HEX} />
          <line x1="114" y1="94" x2="128" y2="100" stroke={CP_SVG_WHITE_HEX} strokeWidth="2.5" strokeLinecap="round" />
          <line x1="124" y1="102" x2="138" y2="108" stroke={CP_SVG_WHITE_HEX} strokeWidth="2.5" strokeLinecap="round" />
        </g>
      )}

      {silhouette === "coat" && (
        <g>
          <path d="M68 48L44 128L60 132L78 72V48H68Z" fill={primaryHex} stroke={secondaryHex} strokeWidth="1.3" />
          <path d="M152 48L176 128L160 132L142 72V48H152Z" fill={primaryHex} stroke={secondaryHex} strokeWidth="1.3" />
          <path d="M68 44H152L160 176H60L68 44Z" fill={primaryHex} stroke={secondaryHex} strokeWidth="1.5" />
          <path d="M90 44L110 82L130 44H90Z" fill={secondaryHex} fillOpacity="0.22" />
          <circle cx="96" cy="96" r="3.5" fill={accentHex} />
          <circle cx="124" cy="96" r="3.5" fill={accentHex} />
          <circle cx="96" cy="120" r="3.5" fill={accentHex} />
          <circle cx="124" cy="120" r="3.5" fill={accentHex} />
          <rect x="62" y="106" width="96" height="8" rx="2" fill={secondaryHex} fillOpacity="0.7" />
        </g>
      )}

      {silhouette === "polo" && (
        <g>
          <path d="M68 52L42 104L58 112L76 74V52H68Z" fill={primaryHex} stroke={secondaryHex} strokeWidth="1.2" />
          <path d="M152 52L178 104L162 112L144 74V52H152Z" fill={primaryHex} stroke={secondaryHex} strokeWidth="1.2" />
          <rect x="70" y="48" width="80" height="114" rx="10" fill={primaryHex} stroke={secondaryHex} strokeWidth="1.4" />
          <g stroke={CP_SVG_WHITE_HEX} strokeOpacity="0.16" strokeWidth="2" strokeDasharray="4 4">
            <line x1="88" y1="54" x2="88" y2="156" />
            <line x1="110" y1="74" x2="110" y2="156" />
            <line x1="132" y1="54" x2="132" y2="156" />
          </g>
          <path d="M88 48L110 68L132 48H88Z" fill={secondaryHex} fillOpacity="0.25" />
          <circle cx="126" cy="80" r="4" fill={accentHex} />
        </g>
      )}

      {silhouette === "hoodie" && (
        <g>
          <path d="M80 54C80 28 140 28 140 54V66H80V54Z" fill={primaryHex} stroke={secondaryHex} strokeWidth="1.4" />
          <path d="M64 60L38 118L54 126L74 86V60H64Z" fill={primaryHex} stroke={secondaryHex} strokeWidth="1.3" />
          <path d="M156 60L182 118L166 126L146 86V60H156Z" fill={primaryHex} stroke={secondaryHex} strokeWidth="1.3" />
          <rect x="66" y="56" width="88" height="110" rx="12" fill={primaryHex} stroke={secondaryHex} strokeWidth="1.4" />
          <path d="M82 128H138L144 156H76L82 128Z" fill={secondaryHex} fillOpacity="0.22" />
          <rect x="44" y="88" width="14" height="8" rx="1.5" fill={secondaryHex} />
          <circle cx="51" cy="92" r="2" fill={accentHex} />
        </g>
      )}

      {silhouette === "boot" && (
        <g>
          <rect x="70" y="56" width="60" height="16" rx="8" fill={secondaryHex} />
          <path
            d="M74 68H126V132L172 146C178 148 180 156 176 164H72C68 164 66 158 66 152L74 68Z"
            fill={primaryHex}
            stroke={accentHex}
            strokeWidth="1.5"
          />
          <rect x="66" y="160" width="112" height="10" rx="4" fill={accentHex} />
          <line
            x1="126"
            y1="132"
            x2="122"
            y2="160"
            stroke={CP_SVG_WHITE_HEX}
            strokeOpacity="0.25"
            strokeWidth="1.5"
            strokeDasharray="3 3"
          />
        </g>
      )}

      {silhouette === "backpack" && (
        <g>
          <path
            d="M94 42V28C94 20 126 20 126 28V42"
            stroke={secondaryHex}
            strokeWidth="6"
            strokeLinecap="round"
          />
          <path
            d="M62 78C62 44 82 36 110 36C138 36 158 44 158 78V166C158 172 153 176 147 176H73C67 176 62 172 62 166V78Z"
            fill={primaryHex}
            stroke={secondaryHex}
            strokeWidth="1.6"
          />
          <rect
            x="74"
            y="106"
            width="72"
            height="58"
            rx="10"
            fill={secondaryHex}
            fillOpacity="0.18"
            stroke={secondaryHex}
            strokeWidth="1.4"
          />
          <line x1="78" y1="120" x2="142" y2="120" stroke={accentHex} strokeWidth="3" strokeLinecap="round" />
          <rect x="86" y="132" width="12" height="10" fill={CP_SVG_SHADOW_HEX} fillOpacity="0.28" />
          <rect x="110" y="132" width="12" height="10" fill={CP_SVG_SHADOW_HEX} fillOpacity="0.28" />
          <rect x="98" y="142" width="12" height="10" fill={CP_SVG_SHADOW_HEX} fillOpacity="0.28" />
        </g>
      )}
    </svg>
  );
}

interface ChildsplayShowcaseProps {
  isRTL: boolean;
  locale: CpLocale;
  labels: ChildsplayLabels;
}

export default function ChildsplayShowcase({
  isRTL,
  locale,
  labels,
}: ChildsplayShowcaseProps) {
  const [announcementIdx, setAnnouncementIdx] = useState(0);
  const [activeDept, setActiveDept] = useState<CpDeptKey>("all");
  const [selectedBrand, setSelectedBrand] = useState("");
  const [selectedAge, setSelectedAge] = useState<CpAgeKey>("all");
  const [currency, setCurrency] = useState<CpCurrency>("DZD");
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [cardSwatchMap, setCardSwatchMap] = useState<Record<string, number>>({});

  const [quickViewProduct, setQuickViewProduct] = useState<CpProduct | null>(null);
  const [quickViewSwatchIdx, setQuickViewSwatchIdx] = useState(0);
  const [quickViewSize, setQuickViewSize] = useState<Exclude<CpAgeKey, "all">>("4-6y");

  const [wishlist, setWishlist] = useState<string[]>(["moncler-puffer-boys"]);
  const [cart, setCart] = useState<CpCartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  const [promoInput, setPromoInput] = useState("");
  const [promoApplied, setPromoApplied] = useState(false);
  const [promoError, setPromoError] = useState("");

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [wilaya, setWilaya] = useState(CP_ALGERIA_WILAYAS[0]);
  const [address, setAddress] = useState("");
  const [deliveryMethod, setDeliveryMethod] = useState<CpDeliveryMethod>("domicile");
  const [paymentMethod, setPaymentMethod] = useState<CpPaymentMethod>("cod");
  const [orderConfirmed, setOrderConfirmed] = useState<CpOrderConfirmation | null>(null);

  const [toast, setToast] = useState("");

  useEffect(() => {
    setWishlist(cpLoadWishlist());
    setCart(cpLoadCart());
    setHydrated(true);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setAnnouncementIdx((prev) => (prev + 1) % labels.announcements.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [labels.announcements.length]);

  useEffect(() => {
    if (!hydrated) return;
    cpSaveWishlist(wishlist);
  }, [wishlist, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    cpSaveCart(cart);
  }, [cart, hydrated]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 2500);
    return () => clearTimeout(timer);
  }, [toast]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return CP_PRODUCTS.filter((p) => {
      const copy = labels.products[p.id];
      const matchDept =
        activeDept === "all" ||
        (activeDept === "new" && p.isNew) ||
        p.dept === activeDept;
      const matchBrand = !selectedBrand || p.brand === selectedBrand;
      const matchAge = selectedAge === "all" || p.ages.includes(selectedAge);
      const matchSearch =
        !q ||
        p.brand.toLowerCase().includes(q) ||
        (copy?.title ?? "").toLowerCase().includes(q) ||
        labels.depts[p.dept].toLowerCase().includes(q);
      return matchDept && matchBrand && matchAge && matchSearch;
    });
  }, [activeDept, selectedBrand, selectedAge, searchQuery, labels]);

  const openQuickView = (product: CpProduct) => {
    const swatchIdx = cardSwatchMap[product.id] ?? 0;
    setQuickViewProduct(product);
    setQuickViewSwatchIdx(swatchIdx);
    setQuickViewSize(product.ages[0]);
  };

  const toggleWishlist = (product: CpProduct) => {
    setWishlist((prev) => {
      const exists = prev.includes(product.id);
      setToast(
        exists
          ? labels.toastRemoved
          : cpJoinToast(labels.toastFavPre, product.brand, labels.toastFavPost),
      );
      return exists ? prev.filter((id) => id !== product.id) : [...prev, product.id];
    });
  };

  const addToCart = (
    product: CpProduct,
    swatchIdx = 0,
    sizeKey?: Exclude<CpAgeKey, "all">,
  ) => {
    const chosenSwatch = product.swatches[swatchIdx] ?? product.swatches[0];
    const chosenSize = sizeKey ?? product.ages[0];
    const cartKey = `${product.id}__${chosenSwatch.id}__${chosenSize}`;
    const title = labels.products[product.id]?.title ?? product.brand;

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
          title,
          priceUSD: product.priceUSD,
          isFullPrice: product.discountPercent === 0,
          silhouette: product.silhouette,
          swatch: chosenSwatch,
          sizeKey: chosenSize,
          qty: 1,
        },
      ];
    });
    setQuickViewProduct(null);
    setToast(cpJoinToast(labels.toastCartPre, product.brand, labels.toastCartPost));
  };

  const updateCartQty = (cartKey: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.cartKey === cartKey ? { ...item, qty: item.qty + delta } : item,
        )
        .filter((item) => item.qty > 0),
    );
  };

  const handleApplyPromo = (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (promoInput.trim().toUpperCase() === CP_PROMO_CODE) {
      setPromoApplied(true);
      setPromoError("");
      setToast(labels.promoToast);
    } else {
      setPromoApplied(false);
      setPromoError(labels.promoError);
    }
  };

  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const subtotalUSD = cart.reduce((sum, item) => sum + item.priceUSD * item.qty, 0);
  const fullPriceSubtotalUSD = cart
    .filter((item) => item.isFullPrice)
    .reduce((sum, item) => sum + item.priceUSD * item.qty, 0);
  const discountUSD = promoApplied ? Math.round(fullPriceSubtotalUSD * 0.2) : 0;
  const afterDiscountUSD = Math.max(0, subtotalUSD - discountUSD);
  const freeShippingProgress = Math.min(
    100,
    (afterDiscountUSD / CP_FREE_SHIPPING_USD) * 100,
  );
  const isFreeShipping = cart.length === 0 || afterDiscountUSD >= CP_FREE_SHIPPING_USD;

  const shippingFeeUSD = isFreeShipping
    ? 0
    : currency === "USD"
      ? deliveryMethod === "domicile"
        ? CP_DOMICILE_FEE_USD
        : CP_STOPDESK_FEE_USD
      : (deliveryMethod === "domicile" ? CP_DOMICILE_FEE_DZD : CP_STOPDESK_FEE_DZD) /
        CP_USD_TO_DZD;

  const shippingLabel = cpFeeText(
    deliveryMethod,
    currency,
    labels.freeLabel,
    isFreeShipping,
  );
  const orderTotalUSD = afterDiscountUSD + shippingFeeUSD;

  const handleCheckoutSubmit = (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim()) return;
    setOrderConfirmed({
      ref: cpGenerateOrderRef(),
      customer: fullName.trim(),
      wilaya,
      deliveryMethod,
      paymentMethod,
      totalText: cpFormatPrice(orderTotalUSD, currency),
    });
  };

  const resetFilters = () => {
    setActiveDept("all");
    setSelectedBrand("");
    setSelectedAge("all");
    setSearchQuery("");
  };

  const dir = isRTL ? "rtl" : "ltr";
  const alignClass = cpTextAlignClass(isRTL);
  const drawerSide = cpDrawerSideClass(isRTL);
  const drawerBorder = cpDrawerBorderClass(isRTL);
  const closePos = cpCloseBtnPosClass(isRTL);
  const badgeStart = cpBadgeStartPosClass(isRTL);
  const badgeEnd = cpBadgeEndPosClass(isRTL);
  const countBadgePos = cpCountBadgePosClass(isRTL);
  const inputIconPos = cpInputIconPosClass(isRTL);
  const inputPad = cpInputPadClass(isRTL);
  const labelMarginEnd = cpLabelMarginEndClass(isRTL);

  return (
    <div dir={dir} className="childsplay-shell">
      {toast && (
        <div className="cp-toast fixed bottom-6 left-1/2 -translate-x-1/2 z-[90] text-xs px-5 py-3 flex items-center gap-2 whitespace-nowrap">
          <Sparkles className="w-3.5 h-3.5 cp-text-gold shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      <div className="cp-announcement text-[11px] sm:text-xs py-2.5 px-4 text-center tracking-wide">
        {labels.announcements[announcementIdx]}
      </div>

      <header className="cp-header sticky top-0 z-40 backdrop-blur">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="h-16 flex items-center justify-between gap-2 sm:gap-4">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={() => setSearchOpen((s) => !s)}
                aria-label={labels.searchAria}
                className="cp-icon-btn flex items-center justify-center transition-colors"
              >
                <Search className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setCurrency((c) => (c === "DZD" ? "USD" : "DZD"))}
                aria-label={labels.currencyAria}
                className="cp-font-en cp-btn-subtle text-[11px] font-semibold px-2.5 min-h-[36px] tabular-nums transition-colors"
              >
                {cpCurrencyToggleLabel(currency)}
              </button>
            </div>

            <button
              type="button"
              onClick={resetFilters}
              className="text-center shrink-0 min-h-[44px] flex flex-col items-center justify-center"
            >
              <span className="cp-font-en block text-base sm:text-xl font-extrabold tracking-[0.22em] cp-text-ink">
                {labels.brandWordmark}
              </span>
              <span className="block text-[10px] cp-text-muted -mt-0.5">
                {labels.brandSubtitle}
              </span>
            </button>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setWishlistOpen(true)}
                aria-label={labels.wishlistAria}
                className="cp-icon-btn relative flex items-center justify-center transition-colors"
              >
                <Heart className="w-4 h-4" />
                {wishlist.length > 0 && (
                  <span
                    className={`cp-font-en cp-bg-ink absolute top-1.5 ${countBadgePos} min-w-[16px] h-[16px] px-1 text-[9px] font-bold flex items-center justify-center rounded-full tabular-nums`}
                  >
                    {wishlist.length}
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={() => setCartOpen(true)}
                aria-label={labels.bagAria}
                className="cp-icon-btn relative flex items-center justify-center transition-colors"
              >
                <ShoppingBag className="w-4 h-4" />
                {cartCount > 0 && (
                  <span
                    className={`cp-font-en cp-bg-gold absolute top-1.5 ${countBadgePos} min-w-[16px] h-[16px] px-1 text-[9px] font-bold flex items-center justify-center rounded-full tabular-nums`}
                  >
                    {cartCount}
                  </span>
                )}
              </button>
            </div>
          </div>

          {searchOpen && (
            <div className="py-3 border-t cp-divider flex items-center gap-3">
              <Search className="w-4 h-4 cp-text-muted shrink-0" />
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
                  className="text-xs cp-text-muted min-h-[36px] px-2"
                >
                  {labels.clearText}
                </button>
              )}
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label={labels.closeAria}
                className="cp-icon-btn flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          <nav className="flex items-center gap-5 sm:gap-6 py-2.5 border-t cp-divider overflow-x-auto cp-no-scrollbar text-xs">
            {CP_DEPT_KEYS.map((deptKey) => (
              <button
                key={deptKey}
                type="button"
                onClick={() => setActiveDept(deptKey)}
                className={`whitespace-nowrap pb-1 min-h-[36px] transition-colors ${cpDeptBtnClass(
                  activeDept === deptKey,
                )}`}
              >
                {labels.depts[deptKey]}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 pt-8 pb-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 border cp-border cp-bg-studio overflow-hidden">
          <div className="p-8 sm:p-12 lg:p-16 flex flex-col justify-center gap-6">
            <span className="text-[11px] font-semibold tracking-widest cp-text-gold">
              {labels.heroEyebrow}
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight cp-text-ink">
              {labels.heroHeadline}
            </h1>
            <p className="text-xs sm:text-sm cp-text-muted max-w-md leading-relaxed">
              {labels.heroSubline}
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => setActiveDept("boys")}
                className="cp-btn-primary h-11 px-6 text-xs font-semibold transition-colors"
              >
                {labels.heroCtaBoys}
              </button>
              <button
                type="button"
                onClick={() => setActiveDept("girls")}
                className="cp-btn-outline h-11 px-6 text-xs font-semibold transition-colors"
              >
                {labels.heroCtaGirls}
              </button>
              <button
                type="button"
                onClick={() => setActiveDept("baby")}
                className="cp-btn-subtle h-11 px-6 text-xs font-semibold transition-colors"
              >
                {labels.heroCtaBaby}
              </button>
            </div>
          </div>

          <div
            className={`relative cp-bg-white p-8 flex items-center justify-center min-h-[300px] ${cpHeroMediaBorderClass(
              isRTL,
            )}`}
          >
            <div className="grid grid-cols-2 gap-4 w-full max-w-md">
              {CP_HERO_TILES.map((tile) => (
                <div
                  key={tile.id}
                  className="cp-bg-studio p-4 aspect-square flex items-center justify-center"
                >
                  <KidsItemSVG
                    silhouette={tile.silhouette}
                    primaryHex={tile.primaryHex}
                    secondaryHex={tile.secondaryHex}
                    accentHex={tile.accentHex}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-4 space-y-3 border-b cp-divider">
        <div className="flex items-center gap-2 overflow-x-auto cp-no-scrollbar pb-1">
          <span className={`text-[11px] font-semibold cp-text-muted shrink-0 ${labelMarginEnd}`}>
            {labels.brandsLabel}
          </span>
          <button
            type="button"
            onClick={() => setSelectedBrand("")}
            className={`px-3.5 min-h-[36px] text-[11px] whitespace-nowrap transition-colors ${cpBrandBtnClass(
              !selectedBrand,
            )}`}
          >
            {labels.allLabel}
          </button>
          {CP_DESIGNER_BRANDS.map((brand) => (
            <button
              key={brand}
              type="button"
              onClick={() => setSelectedBrand((prev) => (prev === brand ? "" : brand))}
              className={`cp-font-en px-3.5 min-h-[36px] text-[11px] font-medium whitespace-nowrap transition-colors ${cpBrandBtnClass(
                selectedBrand === brand,
              )}`}
            >
              {brand}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 overflow-x-auto cp-no-scrollbar">
          <span className={`text-[11px] font-semibold cp-text-muted shrink-0 ${labelMarginEnd}`}>
            {labels.agesLabel}
          </span>
          {CP_AGE_KEYS.map((ageKey) => (
            <button
              key={ageKey}
              type="button"
              onClick={() => setSelectedAge(ageKey)}
              className={`px-3.5 min-h-[36px] text-[11px] whitespace-nowrap transition-colors ${cpAgeBtnClass(
                selectedAge === ageKey,
              )}`}
            >
              {labels.ages[ageKey]}
            </button>
          ))}
        </div>
      </section>

      <main className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10">
        <div className="flex items-center justify-between mb-6 gap-3">
          <h2 className="text-lg sm:text-xl font-semibold cp-text-ink truncate">
            {activeDept === "all" ? labels.featuredTitle : labels.depts[activeDept]}
            {selectedBrand && (
              <span className="cp-font-en text-sm cp-text-muted mx-2">— {selectedBrand}</span>
            )}
          </h2>
          <span className="text-xs cp-text-muted shrink-0">
            <strong className="cp-font-en cp-text-ink tabular-nums">
              {filteredProducts.length}
            </strong>{" "}
            {labels.pieceUnit}
          </span>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="border cp-border py-20 text-center space-y-4">
            <p className="text-sm cp-text-muted">{labels.noMatches}</p>
            <button
              type="button"
              onClick={resetFilters}
              className="cp-btn-primary h-11 px-6 text-xs font-medium"
            >
              {labels.resetAll}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 sm:gap-x-6 gap-y-10">
            {filteredProducts.map((product) => {
              const swatchIdx = cardSwatchMap[product.id] ?? 0;
              const swatch = product.swatches[swatchIdx] ?? product.swatches[0];
              const isFav = wishlist.includes(product.id);
              const copy = labels.products[product.id];

              return (
                <article key={product.id} className="group flex flex-col">
                  <div className="relative cp-bg-studio aspect-[4/5] p-5 flex items-center justify-center overflow-hidden">
                    {product.discountPercent > 0 ? (
                      <span
                        className={`cp-font-en cp-bg-sale absolute top-3 ${badgeStart} text-[10px] font-bold px-2 py-0.5 tabular-nums`}
                        dir="ltr"
                      >
                        {cpFormatDiscountPct(product.discountPercent)}
                      </span>
                    ) : product.isNew ? (
                      <span
                        className={`cp-bg-white border cp-border cp-text-ink absolute top-3 ${badgeStart} text-[10px] font-medium px-2 py-0.5`}
                      >
                        {labels.newBadge}
                      </span>
                    ) : null}

                    <button
                      type="button"
                      onClick={() => toggleWishlist(product)}
                      aria-label={labels.saveFavAria}
                      className={`cp-icon-btn absolute top-1.5 ${badgeEnd} flex items-center justify-center hover:scale-110 transition-transform`}
                    >
                      <Heart className={`w-4 h-4 ${cpHeartClass(isFav)}`} />
                    </button>

                    <button
                      type="button"
                      onClick={() => openQuickView(product)}
                      className="w-full h-full flex items-center justify-center transition-transform duration-500 group-hover:scale-105"
                    >
                      <KidsItemSVG
                        silhouette={product.silhouette}
                        primaryHex={swatch.primaryHex}
                        secondaryHex={swatch.secondaryHex}
                        accentHex={swatch.accentHex}
                      />
                    </button>

                    <div className="absolute inset-x-3 bottom-3 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => addToCart(product, swatchIdx, product.ages[0])}
                        className="cp-btn-primary flex-1 h-9 text-[11px] font-medium"
                      >
                        {labels.addToBag}
                      </button>
                      <button
                        type="button"
                        onClick={() => openQuickView(product)}
                        aria-label={labels.quickViewAria}
                        className="cp-btn-subtle w-9 h-9 flex items-center justify-center"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className={`pt-3.5 space-y-1.5 ${alignClass}`}>
                    <h3 className="cp-font-en text-xs font-bold uppercase tracking-wider cp-text-ink truncate">
                      {product.brand}
                    </h3>
                    <button
                      type="button"
                      onClick={() => openQuickView(product)}
                      className="text-xs cp-text-muted line-clamp-1 hover:opacity-80 block w-full text-start"
                    >
                      {copy?.title ?? product.brand}
                    </button>

                    <div className="flex items-center gap-1.5 pt-0.5 flex-wrap">
                      {product.swatches.map((sw, idx) => (
                        <button
                          key={sw.id}
                          type="button"
                          onClick={() =>
                            setCardSwatchMap((prev) => ({ ...prev, [product.id]: idx }))
                          }
                          aria-label={sw.label[locale]}
                          className={`w-5 h-5 rounded-full border p-[1px] transition-all ${cpSwatchBtnClass(
                            swatchIdx === idx,
                          )}`}
                        >
                          <span
                            className="block w-full h-full rounded-full"
                            style={cpSwatchStyle(sw.primaryHex)}
                          />
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center gap-2 pt-0.5" dir="ltr">
                      <span
                        className={`cp-font-en text-xs sm:text-sm font-semibold tabular-nums ${cpPriceClass(
                          product.discountPercent > 0,
                        )}`}
                      >
                        {cpFormatPrice(product.priceUSD, currency)}
                      </span>
                      {product.originalPriceUSD && (
                        <span className="cp-font-en text-[11px] cp-text-muted line-through tabular-nums">
                          {cpFormatPrice(product.originalPriceUSD, currency)}
                        </span>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      {quickViewProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setQuickViewProduct(null)}
            className="cp-overlay-modal absolute inset-0"
          />
          <div className="relative cp-bg-white w-full max-w-3xl border cp-border grid grid-cols-1 md:grid-cols-2 overflow-hidden max-h-[92vh] overflow-y-auto">
            <button
              type="button"
              onClick={() => setQuickViewProduct(null)}
              aria-label={labels.closeAria}
              className={`cp-btn-subtle cp-icon-btn absolute top-2 ${closePos} z-10 flex items-center justify-center`}
            >
              <X className="w-4 h-4" />
            </button>

            <div className="cp-bg-studio p-8 flex items-center justify-center min-h-[260px]">
              <KidsItemSVG
                silhouette={quickViewProduct.silhouette}
                primaryHex={quickViewProduct.swatches[quickViewSwatchIdx].primaryHex}
                secondaryHex={quickViewProduct.swatches[quickViewSwatchIdx].secondaryHex}
                accentHex={quickViewProduct.swatches[quickViewSwatchIdx].accentHex}
                className="w-64 h-60"
              />
            </div>

            <div className="p-6 sm:p-8 flex flex-col justify-between gap-5">
              <div className="space-y-4">
                <div>
                  <p className="cp-font-en text-xs font-bold uppercase tracking-widest cp-text-gold">
                    {quickViewProduct.brand}
                  </p>
                  <h3 className="text-lg font-semibold cp-text-ink mt-1">
                    {labels.products[quickViewProduct.id]?.title ?? quickViewProduct.brand}
                  </h3>
                </div>

                <div className="flex items-center gap-2.5" dir="ltr">
                  <span
                    className={`cp-font-en text-lg font-bold tabular-nums ${cpPriceClass(
                      quickViewProduct.discountPercent > 0,
                    )}`}
                  >
                    {cpFormatPrice(quickViewProduct.priceUSD, currency)}
                  </span>
                  {quickViewProduct.originalPriceUSD && (
                    <span className="cp-font-en text-xs cp-text-muted line-through tabular-nums">
                      {cpFormatPrice(quickViewProduct.originalPriceUSD, currency)}
                    </span>
                  )}
                </div>

                <div className="space-y-1.5">
                  <p className="text-xs cp-text-muted">
                    {labels.colorLabel}{" "}
                    <strong className="cp-text-ink">
                      {quickViewProduct.swatches[quickViewSwatchIdx].label[locale]}
                    </strong>
                  </p>
                  <div className="flex items-center gap-2 flex-wrap">
                    {quickViewProduct.swatches.map((sw, idx) => (
                      <button
                        key={sw.id}
                        type="button"
                        onClick={() => setQuickViewSwatchIdx(idx)}
                        aria-label={sw.label[locale]}
                        className={`w-7 h-7 rounded-full border p-0.5 ${cpSwatchBtnClass(
                          quickViewSwatchIdx === idx,
                        )}`}
                      >
                        <span
                          className="block w-full h-full rounded-full"
                          style={cpSwatchStyle(sw.primaryHex)}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <p className="text-xs cp-text-muted">{labels.sizeLabel}</p>
                  <div className="flex flex-wrap gap-2">
                    {quickViewProduct.ages.map((ageKey) => (
                      <button
                        key={ageKey}
                        type="button"
                        onClick={() => setQuickViewSize(ageKey)}
                        className={`px-3 min-h-[44px] text-xs transition-colors ${cpBrandBtnClass(
                          quickViewSize === ageKey,
                        )}`}
                      >
                        {labels.ages[ageKey]}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="border-t cp-divider pt-3 space-y-1.5 text-xs cp-text-muted">
                  <p>
                    <strong className="cp-text-ink">{labels.fabricLabel}</strong>{" "}
                    {labels.products[quickViewProduct.id]?.fabric}
                  </p>
                  <p>
                    <strong className="cp-text-ink">{labels.careLabel}</strong>{" "}
                    {labels.products[quickViewProduct.id]?.care}
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-2.5">
                <ProductActionButtons
                  locale={locale}
                  addLabel={labels.addToBag}
                  onAddToCart={(qty) => {
                    for (let i = 0; i < qty; i += 1) {
                      addToCart(quickViewProduct, quickViewSwatchIdx, quickViewSize);
                    }
                  }}
                  onOrderNow={(qty) => {
                    const title =
                      labels.products[quickViewProduct.id]?.title ?? quickViewProduct.brand;
                    const variant = `${quickViewProduct.swatches[quickViewSwatchIdx]?.label[locale] ?? ""} / ${labels.ages[quickViewSize] ?? quickViewSize}`;
                    setQuickViewProduct(null);
                    triggerPartixQuickOrder([
                      {
                        productId: quickViewProduct.id,
                        title,
                        variant,
                        unitPriceDzd: Math.round(quickViewProduct.priceUSD * CP_USD_TO_DZD),
                        qty,
                      },
                    ]);
                  }}
                />
                <button
                  type="button"
                  onClick={() => toggleWishlist(quickViewProduct)}
                  aria-label={labels.saveFavAria}
                  className="cp-btn-subtle w-full h-11 flex items-center justify-center gap-2 text-xs"
                >
                  <Heart
                    className={`w-4 h-4 ${cpHeartClass(
                      wishlist.includes(quickViewProduct.id),
                    )}`}
                  />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {wishlistOpen && (
        <div className={`fixed inset-0 z-50 flex ${drawerSide}`}>
          <div
            onClick={() => setWishlistOpen(false)}
            className="cp-overlay-drawer absolute inset-0"
          />
          <aside className={`relative w-full max-w-sm cp-bg-white h-full flex flex-col ${drawerBorder}`}>
            <div className="p-5 border-b cp-divider flex items-center justify-between">
              <h3 className="text-sm font-semibold">
                {labels.wishlistTitle}{" "}
                <span className="cp-font-en tabular-nums">({wishlist.length})</span>
              </h3>
              <button
                type="button"
                onClick={() => setWishlistOpen(false)}
                aria-label={labels.closeAria}
                className="cp-icon-btn flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {wishlist.length === 0 ? (
                <p className="text-xs cp-text-muted text-center py-12">
                  {labels.wishlistEmpty}
                </p>
              ) : (
                wishlist.map((id) => {
                  const p = CP_PRODUCTS.find((item) => item.id === id);
                  if (!p) return null;
                  return (
                    <div key={p.id} className="flex items-center gap-3 pb-4 border-b cp-divider">
                      <div className="w-16 h-20 cp-bg-studio p-1.5 shrink-0">
                        <KidsItemSVG
                          silhouette={p.silhouette}
                          primaryHex={p.swatches[0].primaryHex}
                          secondaryHex={p.swatches[0].secondaryHex}
                          accentHex={p.swatches[0].accentHex}
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="cp-font-en text-xs font-bold">{p.brand}</p>
                        <p className="text-xs cp-text-muted truncate">
                          {labels.products[p.id]?.title ?? p.brand}
                        </p>
                        <p className="cp-font-en text-xs font-semibold mt-1 tabular-nums" dir="ltr">
                          {cpFormatPrice(p.priceUSD, currency)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => addToCart(p, 0, p.ages[0])}
                        className="cp-btn-primary px-3 min-h-[36px] text-[10px] font-medium"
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
        <div className={`fixed inset-0 z-50 flex ${drawerSide}`}>
          <div
            onClick={() => setCartOpen(false)}
            className="cp-overlay-drawer absolute inset-0"
          />
          <aside className={`relative w-full max-w-md cp-bg-white h-full flex flex-col ${drawerBorder}`}>
            <div className="p-5 border-b cp-divider flex items-center justify-between">
              <h3 className="text-sm font-semibold">
                {labels.bagTitle}{" "}
                <span className="cp-font-en tabular-nums">({cartCount})</span>
              </h3>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                aria-label={labels.closeAria}
                className="cp-icon-btn flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-5 py-3.5 cp-bg-studio border-b cp-divider space-y-2">
              <div className="flex items-center gap-2 text-xs">
                <Truck className="w-4 h-4 cp-text-gold shrink-0" />
                {afterDiscountUSD >= CP_FREE_SHIPPING_USD ? (
                  <span className="font-semibold">{labels.freeShipUnlocked}</span>
                ) : (
                  <span>
                    {labels.freeShipPre}{" "}
                    <strong className="cp-font-en tabular-nums" dir="ltr">
                      {cpFormatPrice(CP_FREE_SHIPPING_USD - afterDiscountUSD, currency)}
                    </strong>{" "}
                    {labels.freeShipPost}
                  </span>
                )}
              </div>
              <div className="cp-progress-track w-full h-1 overflow-hidden">
                <div
                  className="cp-progress-bar h-full transition-all duration-300"
                  style={cpProgressStyle(freeShippingProgress)}
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {cart.length === 0 ? (
                <p className="text-xs cp-text-muted text-center py-12">
                  {labels.bagEmpty}
                </p>
              ) : (
                cart.map((item) => (
                  <div key={item.cartKey} className="flex gap-3 pb-4 border-b cp-divider">
                    <div className="w-20 h-24 cp-bg-studio p-2 shrink-0">
                      <KidsItemSVG
                        silhouette={item.silhouette}
                        primaryHex={item.swatch.primaryHex}
                        secondaryHex={item.swatch.secondaryHex}
                        accentHex={item.swatch.accentHex}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="cp-font-en text-xs font-bold uppercase">{item.brand}</p>
                      <p className="text-xs cp-text-ink truncate">{item.title}</p>
                      <p className="text-[11px] cp-text-muted mt-0.5">
                        {item.swatch.label[locale]} — {labels.ages[item.sizeKey]}
                      </p>
                      <div className="flex items-center justify-between mt-3">
                        <div className="flex items-center border cp-border">
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.cartKey, -1)}
                            className="w-8 h-8 flex items-center justify-center"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="cp-font-en w-7 text-center text-xs tabular-nums">
                            {item.qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.cartKey, 1)}
                            className="w-8 h-8 flex items-center justify-center"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                        <div className="flex items-center gap-2.5">
                          <span className="cp-font-en text-xs font-semibold tabular-nums" dir="ltr">
                            {cpFormatPrice(item.priceUSD * item.qty, currency)}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.cartKey, -item.qty)}
                            className="cp-icon-trash w-8 h-8 flex items-center justify-center"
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
              <div className="p-5 border-t cp-divider space-y-3">
                <form onSubmit={handleApplyPromo} className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag
                      className={`w-3.5 h-3.5 cp-text-muted absolute ${inputIconPos} top-1/2 -translate-y-1/2`}
                    />
                    <input
                      type="text"
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value)}
                      placeholder={labels.promoPlaceholder}
                      className={`cp-font-en cp-input w-full h-10 ${inputPad} text-xs`}
                    />
                  </div>
                  <button
                    type="submit"
                    className="cp-btn-outline h-10 px-4 text-xs font-medium transition-colors"
                  >
                    {labels.promoApply}
                  </button>
                </form>
                {promoError && <p className="text-[11px] cp-text-sale">{promoError}</p>}
                {promoApplied && (
                  <div className="flex justify-between text-xs cp-text-success font-medium">
                    <span>{labels.promoAppliedLabel}</span>
                    <span className="cp-font-en tabular-nums" dir="ltr">
                      {cpFormatNegPrice(discountUSD, currency)}
                    </span>
                  </div>
                )}

                <div className="flex justify-between text-sm font-bold pt-1">
                  <span>{labels.subtotalLabel}</span>
                  <span className="cp-font-en tabular-nums" dir="ltr">
                    {cpFormatPrice(afterDiscountUSD, currency)}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setCartOpen(false);
                    setOrderConfirmed(null);
                    setCheckoutOpen(true);
                  }}
                  className="cp-btn-primary w-full h-12 text-xs font-semibold"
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
          <div
            onClick={() => setCheckoutOpen(false)}
            className="cp-overlay-checkout absolute inset-0"
          />
          <div className="relative cp-bg-white w-full max-w-lg max-h-[92vh] overflow-y-auto border cp-border p-6 sm:p-8">
            {orderConfirmed ? (
              <div className="text-center py-6 space-y-4">
                <CheckCircle2 className="w-12 h-12 mx-auto cp-text-gold" />
                <h3 className="text-xl font-semibold">{labels.orderSuccessTitle}</h3>
                <p className="text-xs cp-text-muted">
                  {labels.orderRefLabel}{" "}
                  <strong className="cp-font-en cp-text-ink">{orderConfirmed.ref}</strong>
                </p>
                <div className={`cp-bg-studio p-4 text-xs space-y-1.5 ${alignClass}`}>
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
                      {orderConfirmed.paymentMethod === "cod"
                        ? labels.payCod
                        : labels.payCard}
                    </strong>
                  </p>
                  <p>
                    {labels.orderTotalLabel}{" "}
                    <strong className="cp-font-en tabular-nums" dir="ltr">
                      {orderConfirmed.totalText}
                    </strong>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setCart([]);
                    setPromoApplied(false);
                    setPromoInput("");
                    setCheckoutOpen(false);
                  }}
                  className="cp-btn-primary h-11 px-8 text-xs font-medium"
                >
                  {labels.backToShop}
                </button>
              </div>
            ) : (
              <form onSubmit={handleCheckoutSubmit} className="space-y-4">
                <div className="flex items-center justify-between border-b cp-divider pb-3">
                  <h3 className="text-base font-semibold">{labels.checkoutTitle}</h3>
                  <button
                    type="button"
                    onClick={() => setCheckoutOpen(false)}
                    aria-label={labels.closeAria}
                    className="cp-icon-btn flex items-center justify-center"
                  >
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
                      className="cp-input w-full h-11 px-3 text-xs"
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
                      className="cp-font-en cp-input w-full h-11 px-3 text-xs"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium">{labels.wilayaLabel}</label>
                  <select
                    value={wilaya}
                    onChange={(e) => setWilaya(e.target.value)}
                    className="cp-input w-full h-11 px-3 text-xs"
                  >
                    {CP_ALGERIA_WILAYAS.map((w) => (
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
                    className="cp-input w-full h-11 px-3 text-xs"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setDeliveryMethod("domicile")}
                    className={`p-3 border ${alignClass} text-xs min-h-[56px] ${cpOptionBtnClass(
                      deliveryMethod === "domicile",
                    )}`}
                  >
                    <p className="font-semibold">{labels.domicileTitle}</p>
                    <p className="cp-font-en text-[11px] cp-text-muted mt-0.5 tabular-nums" dir="ltr">
                      {cpFeeText("domicile", currency, labels.freeLabel, isFreeShipping)}
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeliveryMethod("stopdesk")}
                    className={`p-3 border ${alignClass} text-xs min-h-[56px] ${cpOptionBtnClass(
                      deliveryMethod === "stopdesk",
                    )}`}
                  >
                    <p className="font-semibold">{labels.stopDeskTitle}</p>
                    <p className="cp-font-en text-[11px] cp-text-muted mt-0.5 tabular-nums" dir="ltr">
                      {cpFeeText("stopdesk", currency, labels.freeLabel, isFreeShipping)}
                    </p>
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("cod")}
                    className={`p-3 border flex items-center gap-2 text-xs min-h-[48px] ${cpOptionBtnClass(
                      paymentMethod === "cod",
                    )}`}
                  >
                    <Banknote className="w-4 h-4 shrink-0" />
                    <span>{labels.payCod}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("card")}
                    className={`p-3 border flex items-center gap-2 text-xs min-h-[48px] ${cpOptionBtnClass(
                      paymentMethod === "card",
                    )}`}
                  >
                    <CreditCard className="w-4 h-4 shrink-0" />
                    <span>{labels.payCard}</span>
                  </button>
                </div>

                <div className="cp-bg-studio p-4 space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span>
                      {labels.itemsLabel}{" "}
                      <span className="cp-font-en tabular-nums">({cartCount})</span>
                    </span>
                    <span className="cp-font-en tabular-nums" dir="ltr">
                      {cpFormatPrice(subtotalUSD, currency)}
                    </span>
                  </div>
                  {promoApplied && (
                    <div className="flex justify-between cp-text-success">
                      <span>{labels.promoAppliedLabel}</span>
                      <span className="cp-font-en tabular-nums" dir="ltr">
                        {cpFormatNegPrice(discountUSD, currency)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>{labels.singleFeeLabel}</span>
                    <span className="cp-font-en tabular-nums" dir="ltr">
                      {shippingLabel}
                    </span>
                  </div>
                  <div className="flex justify-between font-bold text-sm pt-2 border-t cp-divider">
                    <span>{labels.finalTotalLabel}</span>
                    <span className="cp-font-en tabular-nums" dir="ltr">
                      {cpFormatPrice(orderTotalUSD, currency)}
                    </span>
                  </div>
                </div>

                <button
                  type="submit"
                  className="cp-btn-primary w-full h-12 text-xs font-semibold flex items-center justify-center gap-2"
                >
                  <Check className="w-4 h-4" />
                  <span>{labels.confirmOrderBtn}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      <footer className="border-t cp-divider cp-bg-white mt-16">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-12 grid grid-cols-1 md:grid-cols-3 gap-8 border-b cp-divider">
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 shrink-0 mt-0.5 cp-text-gold" />
            <div>
              <h4 className="text-xs font-semibold">{labels.guarantees[0]?.title}</h4>
              <p className="text-[11px] cp-text-muted mt-1">{labels.guarantees[0]?.sub}</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Truck className="w-5 h-5 shrink-0 mt-0.5 cp-text-gold" />
            <div>
              <h4 className="text-xs font-semibold">{labels.guarantees[1]?.title}</h4>
              <p className="text-[11px] cp-text-muted mt-1">{labels.guarantees[1]?.sub}</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <RotateCcw className="w-5 h-5 shrink-0 mt-0.5 cp-text-gold" />
            <div>
              <h4 className="text-xs font-semibold">{labels.guarantees[2]?.title}</h4>
              <p className="text-[11px] cp-text-muted mt-1">{labels.guarantees[2]?.sub}</p>
            </div>
          </div>
        </div>
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] cp-text-muted">
          <span className="cp-font-en font-bold tracking-[0.2em] cp-text-ink">
            {labels.brandWordmark}
          </span>
          <span>{labels.footerCopy}</span>
        </div>
      </footer>
    </div>
  );
}
