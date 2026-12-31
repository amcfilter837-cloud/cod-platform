import React, { useEffect, useMemo, useState } from "react";
import ProductActionButtons from "@/theme/components/checkout/ProductActionButtons";
import { triggerPartixQuickOrder } from "@/theme/components/checkout/PartixCheckoutProvider";
import {
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  Gift,
  Heart,
  MapPin,
  MessageCircle,
  Minus,
  PackageCheck,
  PenTool,
  Phone,
  Plus,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import {
  NG_ALGERIA_WILAYAS,
  NG_BUILDER_BOXES,
  NG_BUILDER_ITEMS,
  NG_BUILDER_STEPS,
  NG_CARD_THEMES,
  NG_CATEGORIES,
  NG_CONTACT_PHONE,
  NG_DEFAULT_WILAYA_INDEX,
  NG_DOMICILE_FEE_DA,
  NG_ENGRAVING_SHORTCUTS,
  NG_FREE_SHIPPING_DA,
  NG_PRODUCTS,
  NG_PROMO_CODE,
  NG_REVIEWS,
  NG_RIBBON_COLORS,
  NG_STOPDESK_FEE_DA,
  NG_SVG_BORDER,
  NG_SVG_COFFEE_DARK,
  NG_SVG_COFFEE_LIGHT,
  NG_SVG_CREAM,
  NG_SVG_DARK,
  NG_SVG_DEFAULTS,
  NG_SVG_ENVELOPE,
  NG_SVG_ENVELOPE_BORDER,
  NG_SVG_FLAME,
  NG_SVG_FLAME_INNER,
  NG_SVG_FONT_AR,
  NG_SVG_FONT_DISPLAY,
  NG_SVG_GOLD,
  NG_SVG_GOLD_LIGHT,
  NG_SVG_IVORY,
  NG_SVG_SURFACE,
  NG_SVG_WOOD_BASE,
  NG_SVG_WOOD_DARK,
  NG_SVG_WOOD_GOLD,
  NG_SVG_WOOD_LIGHT,
  NG_SVG_WOOD_MID,
  NG_SVG_WOOD_TEXT,
  ngAlignClass,
  ngBadgeEndPosClass,
  ngBadgeStartPosClass,
  ngCardNote,
  ngCatBtnClass,
  ngCustomBoxTitle,
  ngDeliveryBtnClass,
  ngDrawerSideClass,
  ngEngravingPlaceholder,
  ngFormatDA,
  ngFormatNegDA,
  ngGenerateOrderRef,
  ngHeartClass,
  ngInputClearPosClass,
  ngInputIconPosClass,
  ngIsDarkColor,
  ngJoinToast,
  ngLoadCart,
  ngLoadWishlist,
  ngOptionBtnClass,
  ngPriceTag,
  ngProgressStyle,
  ngRibbonBtnClass,
  ngSaveCart,
  ngSaveWishlist,
  ngStepBtnClass,
  ngStepLabel,
  ngSwatchBtnClass,
  ngSwatchStyle,
  type NgBuilderBox,
  type NgBuilderItem,
  type NgCardTheme,
  type NgCartItem,
  type NgCategoryKey,
  type NgDeliveryType,
  type NgLocale,
  type NgOrderConfirmation,
  type NgProduct,
  type NgRibbonColor,
  type NgSilhouette,
} from "@/theme/showcases/nish-gift-data";

export interface NishGiftLabels {
  announcements: [string, string, string, string];
  brandPrimary: string;
  brandAccent: string;
  brandSub: string;
  searchAria: string;
  searchPlaceholder: string;
  wishlistAria: string;
  cartAria: string;
  closeAria: string;
  categories: Record<NgCategoryKey, string>;
  heroBadge: string;
  heroLine1: string;
  heroLine2: string;
  heroSub: string;
  heroCtaBuild: string;
  heroCtaShop: string;
  heroCard1: string;
  heroCard2: string;
  shortcutTitle: string;
  shortcutSub: string;
  shortcutCta: string;
  shortcutFrom: string;
  catalogTitle: string;
  catalogCountSuffix: string;
  showAll: string;
  noMatches: string;
  resetFilters: string;
  previewBtn: string;
  addToCartBtn: string;
  favAria: string;
  colorLabel: string;
  engravingLabel: string;
  engravingPlaceholder: string;
  reviewsTitle: string;
  reviewsSub: string;
  footerDesc: string;
  footerWhyTitle: string;
  footerWhy1: string;
  footerWhy2: string;
  footerWhy3: string;
  footerWhy4: string;
  footerCatsTitle: string;
  footerContactTitle: string;
  footerLocation: string;
  footerWhatsappCta: string;
  footerCopy: string;
  builderTitle: string;
  builderSub: string;
  stepLabels: [string, string, string, string];
  livePreviewPrefix: string;
  step1Heading: string;
  ribbonLabel: string;
  step2Heading: string;
  step3Heading: string;
  engravingFieldLabel: string;
  engravingFieldPlaceholder: string;
  cardThemeLabel: string;
  cardMsgLabel: string;
  step4Heading: string;
  summaryBox: string;
  summaryRibbon: string;
  summaryItem: string;
  summaryEngraving: string;
  noEngraving: string;
  summaryTotal: string;
  addCustomBoxBtn: string;
  prevBtn: string;
  nextBtn: string;
  wishlistTitle: string;
  wishlistEmpty: string;
  cartTitle: string;
  cartEmpty: string;
  freeShipUnlocked: string;
  freeShipPre: string;
  freeShipPost: string;
  promoPlaceholder: string;
  promoApply: string;
  promoAppliedToast: string;
  promoErrorToast: string;
  promoDiscountLabel: string;
  subtotalLabel: string;
  checkoutCta: string;
  checkoutTitle: string;
  fullNameLabel: string;
  fullNamePlaceholder: string;
  phoneLabel: string;
  phonePlaceholder: string;
  wilayaLabel: string;
  domicileTitle: string;
  domicileFeeNote: string;
  stopDeskTitle: string;
  stopDeskFeeNote: string;
  addressLabel: string;
  addressPlaceholder: string;
  giftToggleLabel: string;
  recipientNamePlaceholder: string;
  recipientPhonePlaceholder: string;
  giftNotePlaceholder: string;
  itemsLabel: string;
  deliveryLabel: string;
  freeLabel: string;
  finalTotalLabel: string;
  confirmOrderBtn: string;
  orderSuccessTitle: string;
  orderRefLabel: string;
  orderClientLabel: string;
  orderPhoneLabel: string;
  orderWilayaLabel: string;
  orderDeliveryLabel: string;
  orderGiftNotePre: string;
  orderGiftNotePost: string;
  orderRecipientFallback: string;
  orderTotalLabel: string;
  backToShopBtn: string;
  toastAddedPre: string;
  toastAddedPost: string;
  customBoxPrefix: string;
  engravingPrefix: string;
}

interface GiftSVGProps {
  silhouette?: NgSilhouette;
  primaryColorHex?: string;
  ribbonColorHex?: string;
  engravingText?: string;
  locale: NgLocale;
  className?: string;
}

function GiftSVG({
  silhouette = "box",
  primaryColorHex = NG_SVG_CREAM,
  ribbonColorHex = NG_SVG_GOLD,
  engravingText = "",
  locale,
  className = "w-full h-full",
}: GiftSVGProps) {
  const isDark = ngIsDarkColor(primaryColorHex);
  const textColor = isDark ? NG_SVG_SURFACE : NG_SVG_DARK;
  const displayText = engravingText.trim() ? engravingText.trim().slice(0, 14) : "";
  const defaults = NG_SVG_DEFAULTS[locale];

  return (
    <svg
      viewBox="0 0 240 200"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <ellipse
        cx="120"
        cy="176"
        rx="68"
        ry="8"
        fill={NG_SVG_DARK}
        fillOpacity="0.08"
      />

      {silhouette === "box" && (
        <g>
          <rect x="52" y="74" width="136" height="96" rx="6" fill={primaryColorHex} stroke={NG_SVG_BORDER} strokeWidth="1.5" />
          <rect x="46" y="54" width="148" height="28" rx="5" fill={primaryColorHex} stroke={NG_SVG_BORDER} strokeWidth="1.5" />
          <rect x="110" y="54" width="20" height="116" fill={ribbonColorHex} />
          <rect x="46" y="64" width="148" height="8" fill={ribbonColorHex} fillOpacity="0.9" />
          <path d="M120 54 C96 22, 68 38, 108 54 Z" fill={ribbonColorHex} />
          <path d="M120 54 C144 22, 172 38, 132 54 Z" fill={ribbonColorHex} />
          <circle cx="120" cy="54" r="6" fill={ribbonColorHex} stroke={NG_SVG_IVORY} strokeWidth="1.5" />
          {displayText && (
            <g>
              <rect x="66" y="106" width="108" height="32" rx="4" fill={NG_SVG_IVORY} fillOpacity="0.94" stroke={ribbonColorHex} strokeWidth="1.2" />
              <text
                x="120"
                y="126"
                textAnchor="middle"
                fill={NG_SVG_DARK}
                fontSize="11"
                fontWeight="700"
                fontFamily={NG_SVG_FONT_AR}
              >
                {displayText}
              </text>
            </g>
          )}
        </g>
      )}

      {silhouette === "mug" && (
        <g>
          <path d="M158 76 C192 76, 192 136, 158 136" stroke={primaryColorHex} strokeWidth="12" strokeLinecap="round" fill="none" />
          <path d="M158 76 C192 76, 192 136, 158 136" stroke={NG_SVG_BORDER} strokeWidth="1.2" fill="none" />
          <rect x="66" y="54" width="96" height="114" rx="14" fill={primaryColorHex} stroke={NG_SVG_BORDER} strokeWidth="1.5" />
          <ellipse cx="114" cy="58" rx="46" ry="8" fill={isDark ? NG_SVG_COFFEE_DARK : NG_SVG_COFFEE_LIGHT} />
          <line x1="88" y1="126" x2="140" y2="126" stroke={ribbonColorHex} strokeWidth="1.5" strokeLinecap="round" />
          <text
            x="114"
            y="112"
            textAnchor="middle"
            fill={displayText ? textColor : ribbonColorHex}
            fontSize={displayText ? "12" : "11"}
            fontWeight="700"
            fontFamily={NG_SVG_FONT_AR}
          >
            {displayText || defaults.mug}
          </text>
        </g>
      )}

      {silhouette === "candle" && (
        <g>
          <path d="M120 34 C128 46, 126 56, 120 56 C114 56, 112 46, 120 34 Z" fill={NG_SVG_FLAME} />
          <path d="M120 42 C123 48, 122 54, 120 54 C118 54, 117 48, 120 42 Z" fill={NG_SVG_FLAME_INNER} />
          <rect x="119" y="55" width="2" height="10" fill={NG_SVG_DARK} />
          <rect x="74" y="64" width="92" height="104" rx="10" fill={primaryColorHex} stroke={NG_SVG_BORDER} strokeWidth="1.5" />
          <rect x="86" y="88" width="68" height="54" rx="3" fill={NG_SVG_IVORY} stroke={ribbonColorHex} strokeWidth="1.2" />
          <text
            x="120"
            y="112"
            textAnchor="middle"
            fill={NG_SVG_DARK}
            fontSize="9"
            fontWeight="700"
            fontFamily={NG_SVG_FONT_DISPLAY}
          >
            {displayText ? displayText.slice(0, 10) : defaults.candle}
          </text>
          <text x="120" y="128" textAnchor="middle" fill={ribbonColorHex} fontSize="7" fontWeight="600">
            {defaults.candleSub}
          </text>
        </g>
      )}

      {silhouette === "plaque" && (
        <g>
          <rect x="64" y="158" width="112" height="14" rx="4" fill={NG_SVG_WOOD_BASE} />
          <rect x="54" y="40" width="132" height="122" rx="10" fill={primaryColorHex} stroke={NG_SVG_GOLD} strokeWidth="2" />
          <rect
            x="64"
            y="50"
            width="112"
            height="102"
            rx="6"
            fill="none"
            stroke={isDark ? NG_SVG_WOOD_LIGHT : NG_SVG_WOOD_DARK}
            strokeWidth="1.2"
            strokeDasharray="4 3"
          />
          <text
            x="120"
            y="100"
            textAnchor="middle"
            fill={isDark ? NG_SVG_SURFACE : NG_SVG_WOOD_TEXT}
            fontSize="13"
            fontWeight="700"
            fontFamily={NG_SVG_FONT_AR}
          >
            {displayText || defaults.plaque}
          </text>
          <text
            x="120"
            y="122"
            textAnchor="middle"
            fill={isDark ? NG_SVG_WOOD_GOLD : NG_SVG_WOOD_BASE}
            fontSize="9"
            fontWeight="600"
          >
            {defaults.plaqueYear}
          </text>
        </g>
      )}

      {silhouette === "prayer" && (
        <g>
          <rect x="58" y="44" width="124" height="124" rx="10" fill={primaryColorHex} stroke={NG_SVG_BORDER} strokeWidth="1.5" />
          <path d="M84 148 V94 C84 68, 156 68, 156 94 V148" stroke={ribbonColorHex} strokeWidth="3" fill="none" />
          <path d="M96 148 V98 C96 80, 144 80, 144 98 V148" stroke={ribbonColorHex} strokeWidth="1.5" strokeDasharray="3 3" fill="none" />
          <circle cx="120" cy="112" r="14" stroke={ribbonColorHex} strokeWidth="2.5" strokeDasharray="2 4" fill="none" />
          {displayText && (
            <text
              x="120"
              y="160"
              textAnchor="middle"
              fill={textColor}
              fontSize="10"
              fontWeight="700"
              fontFamily={NG_SVG_FONT_AR}
            >
              {displayText}
            </text>
          )}
        </g>
      )}

      {silhouette === "baby" && (
        <g>
          <rect x="52" y="66" width="136" height="92" rx="18" fill={primaryColorHex} stroke={NG_SVG_BORDER} strokeWidth="1.5" />
          <rect x="52" y="106" width="136" height="12" fill={ribbonColorHex} fillOpacity="0.85" />
          <circle cx="152" cy="70" r="18" fill={NG_SVG_WOOD_LIGHT} stroke={NG_SVG_GOLD} strokeWidth="2" />
          <circle cx="152" cy="70" r="8" fill={NG_SVG_IVORY} />
          <text
            x="104"
            y="95"
            textAnchor="middle"
            fill={textColor}
            fontSize="11"
            fontWeight="700"
            fontFamily={NG_SVG_FONT_AR}
          >
            {displayText || defaults.baby}
          </text>
        </g>
      )}

      {silhouette === "card" && (
        <g>
          <rect x="46" y="62" width="148" height="102" rx="6" fill={NG_SVG_ENVELOPE} stroke={NG_SVG_ENVELOPE_BORDER} strokeWidth="1.2" />
          <rect x="58" y="38" width="124" height="108" rx="4" fill={primaryColorHex} stroke={ribbonColorHex} strokeWidth="1.5" />
          <circle cx="120" cy="146" r="11" fill={ribbonColorHex} />
          <circle cx="120" cy="146" r="7" fill="none" stroke={NG_SVG_IVORY} strokeWidth="1" />
          <text
            x="120"
            y="88"
            textAnchor="middle"
            fill={textColor}
            fontSize="11"
            fontWeight="700"
            fontFamily={NG_SVG_FONT_AR}
          >
            {displayText || defaults.card}
          </text>
          <line x1="86" y1="104" x2="154" y2="104" stroke={ribbonColorHex} strokeWidth="1" />
          <line x1="94" y1="114" x2="146" y2="114" stroke={ribbonColorHex} strokeWidth="1" strokeOpacity="0.6" />
        </g>
      )}
    </svg>
  );
}

interface NishGiftShowcaseProps {
  isRTL: boolean;
  locale: NgLocale;
  labels: NishGiftLabels;
  whatsappHref?: string | null;
}

export default function NishGiftShowcase({
  isRTL,
  locale,
  labels,
  whatsappHref = null,
}: NishGiftShowcaseProps) {
  const [announcementIdx, setAnnouncementIdx] = useState(0);
  const [activeCategory, setActiveCategory] = useState<NgCategoryKey>("all");
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const [builderOpen, setBuilderOpen] = useState(false);
  const [builderStep, setBuilderStep] = useState(1);
  const [selectedBox, setSelectedBox] = useState<NgBuilderBox>(NG_BUILDER_BOXES[0]);
  const [selectedRibbon, setSelectedRibbon] = useState<NgRibbonColor>(NG_RIBBON_COLORS[0]);
  const [selectedGiftItem, setSelectedGiftItem] = useState<NgBuilderItem>(NG_BUILDER_ITEMS[0]);
  const [selectedCardTheme, setSelectedCardTheme] = useState<NgCardTheme>(NG_CARD_THEMES[0]);
  const [engravingName, setEngravingName] = useState("");
  const [cardMessage, setCardMessage] = useState(NG_CARD_THEMES[0].defaultMsg[locale]);

  const [quickViewProduct, setQuickViewProduct] = useState<NgProduct | null>(null);
  const [quickSwatch, setQuickSwatch] = useState("");
  const [quickEngraving, setQuickEngraving] = useState("");

  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [toast, setToast] = useState("");

  const [promoInput, setPromoInput] = useState("");
  const [promoApplied, setPromoApplied] = useState(false);

  const [wishlist, setWishlist] = useState<string[]>([]);
  const [cart, setCart] = useState<NgCartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [wilaya, setWilaya] = useState(NG_ALGERIA_WILAYAS[NG_DEFAULT_WILAYA_INDEX]);
  const [address, setAddress] = useState("");
  const [deliveryType, setDeliveryType] = useState<NgDeliveryType>("domicile");
  const [isGiftOrder, setIsGiftOrder] = useState(false);
  const [recipientName, setRecipientName] = useState("");
  const [recipientPhone, setRecipientPhone] = useState("");
  const [giftNote, setGiftNote] = useState("");
  const [orderConfirmed, setOrderConfirmed] = useState<NgOrderConfirmation | null>(null);

  const [cardSwatches, setCardSwatches] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    for (const p of NG_PRODUCTS) {
      initial[p.id] = p.swatches[0];
    }
    return initial;
  });

  useEffect(() => {
    setWishlist(ngLoadWishlist());
    setCart(ngLoadCart());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    ngSaveWishlist(wishlist);
  }, [wishlist, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    ngSaveCart(cart);
  }, [cart, hydrated]);

  useEffect(() => {
    const timer = setInterval(() => {
      setAnnouncementIdx((prev) => (prev + 1) % labels.announcements.length);
    }, 4200);
    return () => clearInterval(timer);
  }, [labels.announcements.length]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 2800);
    return () => clearTimeout(timer);
  }, [toast]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return NG_PRODUCTS.filter((p) => {
      const matchCat = activeCategory === "all" || p.category === activeCategory;
      const matchSearch =
        !q ||
        p.title[locale].toLowerCase().includes(q) ||
        labels.categories[p.category].toLowerCase().includes(q) ||
        p.description[locale].toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [activeCategory, searchQuery, locale, labels.categories]);

  const toggleWishlist = (productId: string) => {
    setWishlist((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId],
    );
  };

  const addToCart = (item: Omit<NgCartItem, "qty">) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.cartKey === item.cartKey);
      if (existing) {
        return prev.map((i) =>
          i.cartKey === item.cartKey ? { ...i, qty: i.qty + 1 } : i,
        );
      }
      return [...prev, { ...item, qty: 1 }];
    });
    setToast(ngJoinToast(labels.toastAddedPre, item.title, labels.toastAddedPost));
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

  const openQuickView = (product: NgProduct) => {
    setQuickViewProduct(product);
    setQuickSwatch(cardSwatches[product.id] ?? product.swatches[0]);
    setQuickEngraving("");
  };

  const handleAddCustomBox = () => {
    const totalBoxPrice = selectedBox.priceDA + selectedGiftItem.priceDA;
    addToCart({
      cartKey: `custom-${selectedBox.id}-${selectedGiftItem.id}-${selectedRibbon.hex}-${engravingName}`,
      title: ngCustomBoxTitle(labels.customBoxPrefix, selectedGiftItem.label[locale]),
      category: selectedBox.label[locale],
      priceDA: totalBoxPrice,
      silhouette: selectedGiftItem.silhouette,
      primaryColorHex: selectedBox.colorHex,
      ribbonColorHex: selectedRibbon.hex,
      engraving: engravingName.trim() || labels.noEngraving,
      cardNote: ngCardNote(selectedCardTheme.name[locale], cardMessage),
    });
    setBuilderOpen(false);
    setCartOpen(true);
  };

  const applyPromo = () => {
    if (promoInput.trim().toUpperCase() === NG_PROMO_CODE) {
      setPromoApplied(true);
      setToast(labels.promoAppliedToast);
    } else {
      setToast(labels.promoErrorToast);
    }
  };

  const cartCount = cart.reduce((sum, i) => sum + i.qty, 0);
  const subtotalDA = cart.reduce((sum, i) => sum + i.priceDA * i.qty, 0);
  const discountDA = promoApplied ? Math.round(subtotalDA * 0.1) : 0;
  const remainingForFreeShipping = Math.max(
    0,
    NG_FREE_SHIPPING_DA - (subtotalDA - discountDA),
  );
  const deliveryFeeDA =
    cart.length === 0
      ? 0
      : subtotalDA - discountDA >= NG_FREE_SHIPPING_DA
        ? 0
        : deliveryType === "domicile"
          ? NG_DOMICILE_FEE_DA
          : NG_STOPDESK_FEE_DA;
  const totalDA = subtotalDA - discountDA + deliveryFeeDA;
  const builderTotalDA = selectedBox.priceDA + selectedGiftItem.priceDA;
  const freeProgressPct = Math.min(
    100,
    ((subtotalDA - discountDA) / NG_FREE_SHIPPING_DA) * 100,
  );

  const handleCheckoutSubmit = (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim()) return;
    setOrderConfirmed({
      ref: ngGenerateOrderRef(),
      name: fullName.trim(),
      phone: phone.trim(),
      wilaya,
      deliveryFeeDA,
      deliveryType,
      isGift: isGiftOrder,
      recipientName: recipientName.trim(),
      total: ngFormatDA(totalDA),
    });
  };

  const scrollToCatalog = () => {
    const el = document.getElementById("ng-catalog");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  const dir = isRTL ? "rtl" : "ltr";
  const alignClass = ngAlignClass(isRTL);
  const drawerSide = ngDrawerSideClass(isRTL);
  const badgeStart = ngBadgeStartPosClass(isRTL);
  const badgeEnd = ngBadgeEndPosClass(isRTL);
  const inputIconPos = ngInputIconPosClass(isRTL);
  const inputClearPos = ngInputClearPosClass(isRTL);
  const defaults = NG_SVG_DEFAULTS[locale];

  return (
    <div dir={dir} className="nish-gift-shell">
      {toast && (
        <div className="ng-toast fixed bottom-6 left-1/2 -translate-x-1/2 z-[90] text-xs font-medium px-5 py-3 rounded-full shadow-xl flex items-center gap-2 max-w-[92vw]">
          <Sparkles className="w-3.5 h-3.5 ng-text-gold shrink-0" />
          <span className="truncate">{toast}</span>
        </div>
      )}

      <div className="ng-announcement text-[11px] sm:text-xs py-2.5 px-4 text-center font-medium tracking-wide">
        {labels.announcements[announcementIdx]}
      </div>

      <header className="ng-header sticky top-0 z-40 backdrop-blur-md">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="h-16 flex items-center justify-between gap-2 sm:gap-4">
            <button
              type="button"
              onClick={() => {
                setActiveCategory("all");
                setSearchQuery("");
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="flex items-center gap-2.5 shrink-0 min-h-[44px]"
            >
              <div className="ng-bg-ink w-9 h-9 rounded-full flex items-center justify-center shrink-0">
                <Gift className="w-4 h-4 ng-text-gold-light" />
              </div>
              <div className={`${alignClass} leading-none`}>
                <span className="ng-font-display text-base sm:text-xl font-bold tracking-wider ng-text-ink block" dir="ltr">
                  {labels.brandPrimary}{" "}
                  <span className="ng-text-gold">{labels.brandAccent}</span>
                </span>
                <span className="text-[10px] ng-text-muted font-medium">
                  {labels.brandSub}
                </span>
              </div>
            </button>

            <div className="flex items-center gap-1 sm:gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setSearchOpen((s) => !s)}
                aria-label={labels.searchAria}
                className="ng-icon-btn rounded-full flex items-center justify-center transition-colors"
              >
                <Search className="w-4 h-4 ng-text-ink" />
              </button>

              <button
                type="button"
                onClick={() => setWishlistOpen(true)}
                aria-label={labels.wishlistAria}
                className="ng-icon-btn relative rounded-full flex items-center justify-center transition-colors"
              >
                <Heart className="w-4 h-4 ng-text-ink" />
                {wishlist.length > 0 && (
                  <span className="ng-bg-gold absolute top-1 right-1 min-w-[17px] h-[17px] rounded-full text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {wishlist.length}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setCartOpen(true)}
                aria-label={labels.cartAria}
                className="ng-btn-primary relative min-h-[44px] sm:min-h-[38px] px-3.5 rounded-full text-xs font-semibold flex items-center gap-2 transition-colors"
              >
                <ShoppingBag className="w-4 h-4" />
                <span className="hidden sm:inline tabular-nums" dir="ltr">
                  {ngFormatDA(subtotalDA)}
                </span>
                {cartCount > 0 && (
                  <span className="ng-cart-count min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {cartCount}
                  </span>
                )}
              </button>
            </div>
          </div>

          {searchOpen && (
            <div className="pb-3 relative">
              <Search className={`w-4 h-4 ng-text-muted absolute ${inputIconPos} top-3`} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={labels.searchPlaceholder}
                autoFocus
                className="ng-input w-full h-10 px-10 rounded-full text-xs"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label={labels.closeAria}
                  className={`absolute ${inputClearPos} top-2.5 w-5 h-5 ng-text-muted flex items-center justify-center`}
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          )}

          <nav className="flex items-center gap-1.5 overflow-x-auto ng-no-scrollbar pb-3">
            {NG_CATEGORIES.map((catKey) => (
              <button
                key={catKey}
                type="button"
                onClick={() => setActiveCategory(catKey)}
                className={`px-3.5 min-h-[36px] rounded-full text-xs font-medium whitespace-nowrap transition-colors ${ngCatBtnClass(
                  activeCategory === catKey,
                )}`}
              >
                {labels.categories[catKey]}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <section className="ng-hero">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div className={`space-y-5 ${alignClass}`}>
            <span className="ng-bg-blush inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span>{labels.heroBadge}</span>
            </span>

            <h1 className="text-3xl sm:text-5xl font-bold leading-[1.2] tracking-tight ng-text-ink">
              {labels.heroLine1}
              <span className="block ng-text-gold">{labels.heroLine2}</span>
            </h1>

            <p className="text-sm sm:text-base ng-text-mid leading-relaxed max-w-lg">
              {labels.heroSub}
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setBuilderStep(1);
                  setBuilderOpen(true);
                }}
                className="ng-btn-primary h-12 px-7 rounded-full text-sm font-semibold flex items-center gap-2 transition-colors shadow-sm"
              >
                <Gift className="w-4 h-4" />
                <span>{labels.heroCtaBuild}</span>
              </button>

              <button
                type="button"
                onClick={scrollToCatalog}
                className="ng-btn-outline h-12 px-7 rounded-full text-sm font-semibold transition-colors"
              >
                {labels.heroCtaShop}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 max-w-lg mx-auto w-full">
            <div className="ng-bg-white rounded-2xl border ng-border p-5 shadow-sm flex flex-col items-center">
              <GiftSVG
                silhouette="box"
                primaryColorHex={NG_SVG_CREAM}
                ribbonColorHex={NG_SVG_GOLD}
                engravingText={defaults.heroBoxText}
                locale={locale}
                className="w-full h-36 sm:h-40"
              />
              <span className="text-xs font-semibold ng-text-mid mt-2 text-center">
                {labels.heroCard1}
              </span>
            </div>
            <div className="ng-bg-white rounded-2xl border ng-border p-5 shadow-sm flex flex-col items-center translate-y-4">
              <GiftSVG
                silhouette="mug"
                primaryColorHex={NG_SVG_DARK}
                ribbonColorHex={NG_SVG_GOLD_LIGHT}
                engravingText={defaults.heroMugText}
                locale={locale}
                className="w-full h-36 sm:h-40"
              />
              <span className="text-xs font-semibold ng-text-mid mt-2 text-center">
                {labels.heroCard2}
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold ng-text-ink">
              {labels.shortcutTitle}
            </h2>
            <p className="text-xs ng-text-muted mt-1">{labels.shortcutSub}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              setBuilderStep(3);
              setBuilderOpen(true);
            }}
            className="text-xs font-semibold ng-text-gold hover:underline flex items-center gap-1 min-h-[36px]"
          >
            <span>{labels.shortcutCta}</span>
            {isRTL ? (
              <ChevronLeft className="w-3.5 h-3.5" />
            ) : (
              <ChevronRight className="w-3.5 h-3.5" />
            )}
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {NG_ENGRAVING_SHORTCUTS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveCategory("engraving");
                scrollToCatalog();
              }}
              className={`ng-shortcut-card group rounded-2xl p-4 ${alignClass} transition-all hover:shadow-md flex flex-col`}
            >
              <div className="ng-bg-surface rounded-xl p-3 mb-3 flex items-center justify-center aspect-[4/3]">
                <GiftSVG
                  silhouette={item.silhouette}
                  primaryColorHex={item.silhouette === "plaque" ? NG_SVG_WOOD_MID : NG_SVG_IVORY}
                  ribbonColorHex={NG_SVG_GOLD}
                  locale={locale}
                  className="w-full h-full group-hover:scale-105 transition-transform"
                />
              </div>
              <h3 className="text-xs sm:text-sm font-bold ng-text-ink">
                {item.title[locale]}
              </h3>
              <p className="text-[11px] ng-text-muted mt-0.5 line-clamp-1">
                {item.sub[locale]}
              </p>
              <span className="text-xs font-bold ng-text-gold mt-2 tabular-nums" dir="ltr">
                {labels.shortcutFrom} {ngFormatDA(item.priceDA)}
              </span>
            </button>
          ))}
        </div>
      </section>

      <main id="ng-catalog" className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="flex items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold ng-text-ink">
              {activeCategory === "all"
                ? labels.catalogTitle
                : labels.categories[activeCategory]}
            </h2>
            <p className="text-xs ng-text-muted mt-0.5">
              <span className="tabular-nums">{filteredProducts.length}</span>{" "}
              {labels.catalogCountSuffix}
            </p>
          </div>
          {activeCategory !== "all" && (
            <button
              type="button"
              onClick={() => setActiveCategory("all")}
              className="text-xs font-semibold ng-text-gold hover:underline min-h-[36px]"
            >
              {labels.showAll}
            </button>
          )}
        </div>

        {filteredProducts.length === 0 ? (
          <div className="ng-bg-surface border ng-border rounded-2xl py-16 text-center space-y-3">
            <p className="text-sm ng-text-mid">{labels.noMatches}</p>
            <button
              type="button"
              onClick={() => {
                setActiveCategory("all");
                setSearchQuery("");
              }}
              className="ng-btn-primary h-11 px-6 rounded-full text-xs font-semibold"
            >
              {labels.resetFilters}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filteredProducts.map((product) => {
              const isFav = wishlist.includes(product.id);
              const currentColor = cardSwatches[product.id] ?? product.swatches[0];
              const badgeText = product.badge?.[locale] ?? null;

              return (
                <article
                  key={product.id}
                  className="ng-product-card group rounded-2xl overflow-hidden flex flex-col hover:shadow-lg transition-all"
                >
                  <div className="ng-bg-surface-70 relative p-5 aspect-[4/3] flex items-center justify-center overflow-hidden">
                    {badgeText && (
                      <span
                        className={`ng-bg-ink absolute top-3 ${badgeStart} z-10 px-2.5 py-1 rounded-full text-[10px] font-semibold`}
                      >
                        {badgeText}
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() => toggleWishlist(product.id)}
                      aria-label={labels.favAria}
                      className={`ng-card-action absolute top-2.5 ${badgeEnd} z-10 w-9 h-9 rounded-full flex items-center justify-center`}
                    >
                      <Heart className={`w-4 h-4 ${ngHeartClass(isFav)}`} />
                    </button>

                    <button
                      type="button"
                      onClick={() => openQuickView(product)}
                      className="w-full h-full flex items-center justify-center transition-transform duration-300 group-hover:scale-105"
                    >
                      <GiftSVG
                        silhouette={product.silhouette}
                        primaryColorHex={currentColor}
                        ribbonColorHex={product.ribbonColorHex}
                        locale={locale}
                      />
                    </button>

                    <button
                      type="button"
                      onClick={() => openQuickView(product)}
                      className={`ng-card-action absolute bottom-3 ${badgeEnd} min-h-[34px] px-3 rounded-full text-[11px] font-semibold flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity`}
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>{labels.previewBtn}</span>
                    </button>
                  </div>

                  <div className="p-4 flex flex-col flex-1 gap-2.5">
                    <span className="text-[10px] font-semibold ng-text-gold">
                      {labels.categories[product.category]}
                    </span>
                    <button
                      type="button"
                      onClick={() => openQuickView(product)}
                      className={`ng-product-title text-sm font-bold ng-text-ink leading-snug line-clamp-2 ${alignClass}`}
                    >
                      {product.title[locale]}
                    </button>

                    <div className="flex items-center gap-1.5 flex-wrap">
                      {product.swatches.map((hex) => (
                        <button
                          key={hex}
                          type="button"
                          onClick={() =>
                            setCardSwatches((prev) => ({ ...prev, [product.id]: hex }))
                          }
                          aria-label={labels.colorLabel}
                          className={`w-5 h-5 rounded-full border-2 transition-transform ${ngSwatchBtnClass(
                            currentColor === hex,
                          )}`}
                          style={ngSwatchStyle(hex)}
                        />
                      ))}
                    </div>

                    <div className="mt-auto pt-3 space-y-2.5">
                      <div className="flex items-baseline gap-2" dir="ltr">
                        <span className="text-base font-bold ng-text-ink tabular-nums">
                          {ngFormatDA(product.priceDA)}
                        </span>
                        {product.originalPriceDA && (
                          <span className="text-xs ng-text-muted-soft line-through tabular-nums">
                            {ngFormatDA(product.originalPriceDA)}
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          addToCart({
                            cartKey: `${product.id}-${currentColor}`,
                            title: product.title[locale],
                            category: labels.categories[product.category],
                            priceDA: product.priceDA,
                            silhouette: product.silhouette,
                            primaryColorHex: currentColor,
                            ribbonColorHex: product.ribbonColorHex,
                          })
                        }
                        className="ng-btn-primary w-full h-11 rounded-full text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span>{labels.addToCartBtn}</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      <section className="ng-reviews-band py-14">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8 space-y-1.5">
            <h2 className="text-2xl font-bold ng-text-ink">{labels.reviewsTitle}</h2>
            <p className="text-xs ng-text-muted">{labels.reviewsSub}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {NG_REVIEWS.map((r) => (
              <div
                key={r.id}
                className="ng-bg-white rounded-2xl border ng-border p-6 space-y-3 shadow-sm"
              >
                <div className="flex items-center gap-0.5 ng-text-gold">
                  {Array.from({ length: r.rating }).map((_, idx) => (
                    <Star key={idx} className="w-4 h-4 fill-current" />
                  ))}
                </div>
                <p className="text-xs sm:text-sm ng-text-soft leading-relaxed">
                  {r.text[locale]}
                </p>
                <div className="pt-2 border-t ng-border-surface flex items-center justify-between text-[11px]">
                  <span className="font-bold ng-text-ink">{r.name[locale]}</span>
                  <span className="ng-text-muted">{r.wilaya[locale]}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="ng-footer">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 text-xs">
          <div className="space-y-3">
            <div className="ng-font-display text-2xl font-bold tracking-wider" dir="ltr">
              {labels.brandPrimary}{" "}
              <span className="ng-text-gold-light">{labels.brandAccent}</span>
            </div>
            <p className="ng-text-footer-muted leading-relaxed">{labels.footerDesc}</p>
          </div>

          <div className="space-y-3">
            <h4 className="font-bold">{labels.footerWhyTitle}</h4>
            <ul className="space-y-2 ng-text-footer-muted">
              <li className="flex items-center gap-2">
                <Truck className="w-4 h-4 ng-text-gold-light shrink-0" />
                <span>{labels.footerWhy1}</span>
              </li>
              <li className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 ng-text-gold-light shrink-0" />
                <span>{labels.footerWhy2}</span>
              </li>
              <li className="flex items-center gap-2">
                <PenTool className="w-4 h-4 ng-text-gold-light shrink-0" />
                <span>{labels.footerWhy3}</span>
              </li>
              <li className="flex items-center gap-2">
                <PackageCheck className="w-4 h-4 ng-text-gold-light shrink-0" />
                <span>{labels.footerWhy4}</span>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="font-bold">{labels.footerCatsTitle}</h4>
            <ul className="space-y-2 ng-text-footer-muted">
              {NG_CATEGORIES.slice(1).map((catKey) => (
                <li key={catKey}>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveCategory(catKey);
                      scrollToCatalog();
                    }}
                    className="ng-footer-link transition-colors min-h-[28px]"
                  >
                    {labels.categories[catKey]}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="font-bold">{labels.footerContactTitle}</h4>
            <p className="flex items-center gap-2 ng-text-footer-muted">
              <Phone className="w-4 h-4 ng-text-gold-light shrink-0" />
              <span dir="ltr" className="tabular-nums">{NG_CONTACT_PHONE}</span>
            </p>
            <p className="flex items-center gap-2 ng-text-footer-muted">
              <MapPin className="w-4 h-4 ng-text-gold-light shrink-0" />
              <span>{labels.footerLocation}</span>
            </p>
            {whatsappHref && (
              <a
                href={whatsappHref}
                target="_blank"
                rel="noreferrer"
                className="ng-btn-gold inline-flex items-center gap-2 h-11 px-5 rounded-full font-semibold transition-colors mt-2"
              >
                <MessageCircle className="w-4 h-4" />
                <span>{labels.footerWhatsappCta}</span>
              </a>
            )}
          </div>
        </div>
        <div className="ng-footer-bottom py-5 text-center text-[11px] px-4">
          {labels.footerCopy}
        </div>
      </footer>

      {builderOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setBuilderOpen(false)}
            className="ng-overlay-65 absolute inset-0 backdrop-blur-sm"
          />
          <div className="relative ng-bg-base rounded-3xl w-full max-w-4xl max-h-[92vh] overflow-y-auto shadow-2xl border ng-border p-6 sm:p-8">
            <div className="flex items-center justify-between border-b ng-border pb-4 mb-6">
              <div>
                <h3 className="text-xl font-bold ng-text-ink">{labels.builderTitle}</h3>
                <p className="text-xs ng-text-muted mt-0.5">{labels.builderSub}</p>
              </div>
              <button
                type="button"
                onClick={() => setBuilderOpen(false)}
                aria-label={labels.closeAria}
                className="ng-icon-btn rounded-full flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-4 gap-2 mb-6 text-center text-[11px] font-semibold">
              {NG_BUILDER_STEPS.map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setBuilderStep(n)}
                  className={`py-2 rounded-full border transition-colors ${ngStepBtnClass(
                    builderStep,
                    n,
                  )}`}
                >
                  {ngStepLabel(n, labels.stepLabels[n - 1])}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
              <div className="ng-bg-surface rounded-2xl p-6 border ng-border flex flex-col items-center justify-center min-h-[260px]">
                <GiftSVG
                  silhouette={builderStep === 1 ? "box" : selectedGiftItem.silhouette}
                  primaryColorHex={selectedBox.colorHex}
                  ribbonColorHex={selectedRibbon.hex}
                  engravingText={engravingName}
                  locale={locale}
                  className="w-60 h-52"
                />
                <p className="text-xs font-semibold ng-text-mid mt-3 text-center">
                  {labels.livePreviewPrefix} {selectedBox.label[locale]}
                </p>
              </div>

              <div className="space-y-4">
                {builderStep === 1 && (
                  <div className="space-y-4">
                    <h4 className="text-sm font-bold ng-text-ink">{labels.step1Heading}</h4>
                    <div className="space-y-2.5">
                      {NG_BUILDER_BOXES.map((box) => (
                        <button
                          key={box.id}
                          type="button"
                          onClick={() => setSelectedBox(box)}
                          className={`w-full p-3.5 rounded-xl border ${alignClass} flex items-center justify-between transition-all ${ngOptionBtnClass(
                            selectedBox.id === box.id,
                          )}`}
                        >
                          <div className="flex items-center gap-3">
                            <span
                              className="w-7 h-7 rounded-full border ng-border-strong shrink-0"
                              style={ngSwatchStyle(box.colorHex)}
                            />
                            <span className="text-xs font-bold">{box.label[locale]}</span>
                          </div>
                          <span className="text-xs font-bold ng-text-gold tabular-nums" dir="ltr">
                            {ngFormatDA(box.priceDA)}
                          </span>
                        </button>
                      ))}
                    </div>
                    <div className="space-y-2 pt-2">
                      <label className="text-xs font-bold block">{labels.ribbonLabel}</label>
                      <div className="flex items-center gap-2 flex-wrap">
                        {NG_RIBBON_COLORS.map((r) => (
                          <button
                            key={r.id}
                            type="button"
                            onClick={() => setSelectedRibbon(r)}
                            title={r.label[locale]}
                            aria-label={r.label[locale]}
                            className={`w-8 h-8 rounded-full border-2 transition-transform ${ngRibbonBtnClass(
                              selectedRibbon.hex === r.hex,
                            )}`}
                            style={ngSwatchStyle(r.hex)}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {builderStep === 2 && (
                  <div className="space-y-3">
                    <h4 className="text-sm font-bold ng-text-ink">{labels.step2Heading}</h4>
                    {NG_BUILDER_ITEMS.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSelectedGiftItem(item)}
                        className={`w-full p-3.5 rounded-xl border ${alignClass} flex items-center justify-between transition-all ${ngOptionBtnClass(
                          selectedGiftItem.id === item.id,
                        )}`}
                      >
                        <span className="text-xs font-bold">{item.label[locale]}</span>
                        <span className="text-xs font-bold ng-text-gold tabular-nums" dir="ltr">
                          {ngFormatDA(item.priceDA)}
                        </span>
                      </button>
                    ))}
                  </div>
                )}

                {builderStep === 3 && (
                  <div className="space-y-4">
                    <h4 className="text-sm font-bold ng-text-ink">{labels.step3Heading}</h4>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold block">
                        {labels.engravingFieldLabel}
                      </label>
                      <input
                        type="text"
                        maxLength={18}
                        value={engravingName}
                        onChange={(e) => setEngravingName(e.target.value)}
                        placeholder={labels.engravingFieldPlaceholder}
                        className="ng-input w-full h-11 px-3 rounded-xl text-xs"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold block">
                        {labels.cardThemeLabel}
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {NG_CARD_THEMES.map((t) => (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => {
                              setSelectedCardTheme(t);
                              setCardMessage(t.defaultMsg[locale]);
                            }}
                            className={`px-3 min-h-[36px] rounded-full text-[11px] font-semibold border ${ngCatBtnClass(
                              selectedCardTheme.id === t.id,
                            )}`}
                          >
                            {t.name[locale]}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold block">
                        {labels.cardMsgLabel}
                      </label>
                      <textarea
                        rows={3}
                        value={cardMessage}
                        onChange={(e) => setCardMessage(e.target.value)}
                        className="ng-input w-full p-3 rounded-xl text-xs"
                      />
                    </div>
                  </div>
                )}

                {builderStep === 4 && (
                  <div className="space-y-4">
                    <h4 className="text-sm font-bold ng-text-ink">{labels.step4Heading}</h4>
                    <div className="ng-bg-white rounded-2xl border ng-border p-4 space-y-2 text-xs">
                      <div className="flex justify-between gap-2">
                        <span className="ng-text-muted">{labels.summaryBox}</span>
                        <span className="font-semibold">
                          {ngPriceTag(selectedBox.label[locale], selectedBox.priceDA)}
                        </span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="ng-text-muted">{labels.summaryRibbon}</span>
                        <span className="font-semibold">{selectedRibbon.label[locale]}</span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="ng-text-muted">{labels.summaryItem}</span>
                        <span className="font-semibold">
                          {ngPriceTag(selectedGiftItem.label[locale], selectedGiftItem.priceDA)}
                        </span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="ng-text-muted">{labels.summaryEngraving}</span>
                        <span className="font-semibold ng-text-gold">
                          {engravingName.trim() || labels.noEngraving}
                        </span>
                      </div>
                      <div className="flex justify-between pt-2 border-t ng-border text-sm font-bold">
                        <span>{labels.summaryTotal}</span>
                        <span className="ng-text-gold tabular-nums" dir="ltr">
                          {ngFormatDA(builderTotalDA)}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleAddCustomBox}
                      className="ng-btn-primary w-full h-12 rounded-full text-xs font-bold flex items-center justify-center gap-2 transition-colors"
                    >
                      <ShoppingBag className="w-4 h-4" />
                      <span>{labels.addCustomBoxBtn}</span>
                    </button>
                  </div>
                )}

                <div className="flex items-center justify-between pt-4 border-t ng-border">
                  <button
                    type="button"
                    disabled={builderStep === 1}
                    onClick={() => setBuilderStep((s) => Math.max(1, s - 1))}
                    className="ng-btn-outline h-10 px-4 rounded-full text-xs font-semibold disabled:opacity-40 flex items-center gap-1"
                  >
                    {isRTL ? (
                      <ChevronRight className="w-4 h-4" />
                    ) : (
                      <ChevronLeft className="w-4 h-4" />
                    )}
                    <span>{labels.prevBtn}</span>
                  </button>

                  {builderStep < 4 && (
                    <button
                      type="button"
                      onClick={() => setBuilderStep((s) => Math.min(4, s + 1))}
                      className="ng-btn-gold h-10 px-5 rounded-full text-xs font-semibold flex items-center gap-1"
                    >
                      <span>{labels.nextBtn}</span>
                      {isRTL ? (
                        <ChevronLeft className="w-4 h-4" />
                      ) : (
                        <ChevronRight className="w-4 h-4" />
                      )}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {quickViewProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setQuickViewProduct(null)}
            className="ng-overlay-60 absolute inset-0 backdrop-blur-sm"
          />
          <div className="relative ng-bg-white rounded-3xl w-full max-w-3xl overflow-hidden shadow-2xl grid grid-cols-1 md:grid-cols-2 max-h-[92vh] overflow-y-auto">
            <button
              type="button"
              onClick={() => setQuickViewProduct(null)}
              aria-label={labels.closeAria}
              className={`ng-card-action absolute top-3 ${badgeEnd} z-10 w-9 h-9 rounded-full flex items-center justify-center`}
            >
              <X className="w-4 h-4" />
            </button>

            <div className="ng-bg-surface p-8 flex items-center justify-center min-h-[260px]">
              <GiftSVG
                silhouette={quickViewProduct.silhouette}
                primaryColorHex={quickSwatch || quickViewProduct.swatches[0]}
                ribbonColorHex={quickViewProduct.ribbonColorHex}
                engravingText={quickEngraving}
                locale={locale}
                className="w-60 h-52"
              />
            </div>

            <div className="p-6 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <span className="text-[11px] font-bold ng-text-gold">
                  {labels.categories[quickViewProduct.category]}
                </span>
                <h3 className="text-lg font-bold ng-text-ink">
                  {quickViewProduct.title[locale]}
                </h3>
                <p className="text-xs ng-text-mid leading-relaxed">
                  {quickViewProduct.description[locale]}
                </p>
                <div className="text-xl font-bold ng-text-ink tabular-nums" dir="ltr">
                  {ngFormatDA(quickViewProduct.priceDA)}
                </div>

                <div className="flex items-center gap-2 pt-1 flex-wrap">
                  <span className="text-xs font-semibold">{labels.colorLabel}</span>
                  {quickViewProduct.swatches.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => setQuickSwatch(hex)}
                      aria-label={labels.colorLabel}
                      className={`w-6 h-6 rounded-full border-2 ${ngSwatchBtnClass(
                        quickSwatch === hex,
                      )}`}
                      style={ngSwatchStyle(hex)}
                    />
                  ))}
                </div>

                {quickViewProduct.allowsEngraving && (
                  <div className="space-y-1.5 pt-2">
                    <label className="text-xs font-semibold block">
                      {labels.engravingLabel}
                    </label>
                    <input
                      type="text"
                      maxLength={16}
                      value={quickEngraving}
                      onChange={(e) => setQuickEngraving(e.target.value)}
                      placeholder={labels.engravingPlaceholder}
                      className="ng-input w-full h-11 px-3 rounded-xl text-xs"
                    />
                  </div>
                )}
              </div>

              <ProductActionButtons
                locale={locale}
                addLabel={labels.addToCartBtn}
                onAddToCart={(qty) => {
                  for (let i = 0; i < qty; i += 1) {
                    addToCart({
                      cartKey: `${quickViewProduct.id}-${quickSwatch}-${quickEngraving}`,
                      title: quickViewProduct.title[locale],
                      category: labels.categories[quickViewProduct.category],
                      priceDA: quickViewProduct.priceDA,
                      silhouette: quickViewProduct.silhouette,
                      primaryColorHex: quickSwatch || quickViewProduct.swatches[0],
                      ribbonColorHex: quickViewProduct.ribbonColorHex,
                      engraving: quickEngraving.trim() || undefined,
                    });
                  }
                  setQuickViewProduct(null);
                }}
                onOrderNow={(qty) => {
                  const item = {
                    productId: quickViewProduct.id,
                    title: quickViewProduct.title[locale],
                    variant: quickEngraving.trim() || undefined,
                    unitPriceDzd: Math.round(quickViewProduct.priceDA),
                    qty,
                  };
                  setQuickViewProduct(null);
                  triggerPartixQuickOrder([item]);
                }}
              />
            </div>
          </div>
        </div>
      )}

      {wishlistOpen && (
        <div className={`fixed inset-0 z-50 flex ${drawerSide}`}>
          <div
            onClick={() => setWishlistOpen(false)}
            className="ng-overlay-50 absolute inset-0"
          />
          <aside className="relative w-full max-w-md ng-bg-base h-full flex flex-col shadow-2xl">
            <div className="p-5 border-b ng-border flex items-center justify-between">
              <h3 className="font-bold text-base">
                {labels.wishlistTitle}{" "}
                <span className="tabular-nums">({wishlist.length})</span>
              </h3>
              <button
                type="button"
                onClick={() => setWishlistOpen(false)}
                aria-label={labels.closeAria}
                className="ng-icon-btn rounded-full flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {wishlist.length === 0 ? (
                <p className="text-xs ng-text-muted text-center py-14">
                  {labels.wishlistEmpty}
                </p>
              ) : (
                wishlist.map((id) => {
                  const p = NG_PRODUCTS.find((item) => item.id === id);
                  if (!p) return null;
                  return (
                    <div key={p.id} className="flex gap-3 pb-4 border-b ng-border">
                      <div className="w-20 h-20 ng-bg-surface rounded-xl p-2 shrink-0">
                        <GiftSVG
                          silhouette={p.silhouette}
                          primaryColorHex={p.swatches[0]}
                          ribbonColorHex={p.ribbonColorHex}
                          locale={locale}
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold ng-text-ink line-clamp-2">
                          {p.title[locale]}
                        </p>
                        <p className="text-xs font-bold ng-text-gold mt-1 tabular-nums" dir="ltr">
                          {ngFormatDA(p.priceDA)}
                        </p>
                        <div className="flex items-center gap-2 mt-2">
                          <button
                            type="button"
                            onClick={() =>
                              addToCart({
                                cartKey: `${p.id}-${p.swatches[0]}`,
                                title: p.title[locale],
                                category: labels.categories[p.category],
                                priceDA: p.priceDA,
                                silhouette: p.silhouette,
                                primaryColorHex: p.swatches[0],
                                ribbonColorHex: p.ribbonColorHex,
                              })
                            }
                            className="ng-btn-primary h-8 px-3 rounded-full text-[10px] font-semibold"
                          >
                            {labels.addToCartBtn}
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleWishlist(p.id)}
                            className="ng-trash-btn w-8 h-8 flex items-center justify-center"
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

      {cartOpen && (
        <div className={`fixed inset-0 z-50 flex ${drawerSide}`}>
          <div
            onClick={() => setCartOpen(false)}
            className="ng-overlay-50 absolute inset-0"
          />
          <aside className="relative w-full max-w-md ng-bg-base h-full flex flex-col shadow-2xl">
            <div className="ng-bg-ink p-5 flex items-center justify-between">
              <h3 className="font-bold text-base">
                {labels.cartTitle}{" "}
                <span className="tabular-nums">({cartCount})</span>
              </h3>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                aria-label={labels.closeAria}
                className="w-10 h-10 flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="ng-bg-surface px-5 py-3 border-b ng-border text-[11px]">
              {remainingForFreeShipping === 0 && subtotalDA > 0 ? (
                <p className="font-bold ng-text-gold">{labels.freeShipUnlocked}</p>
              ) : (
                <p className="ng-text-mid">
                  {labels.freeShipPre}{" "}
                  <strong className="tabular-nums" dir="ltr">
                    {ngFormatDA(remainingForFreeShipping)}
                  </strong>{" "}
                  {labels.freeShipPost}
                </p>
              )}
              <div className="ng-progress-track w-full h-1.5 rounded-full mt-2 overflow-hidden">
                <div
                  className="ng-progress-bar h-full transition-all"
                  style={ngProgressStyle(freeProgressPct)}
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {cart.length === 0 ? (
                <p className="text-xs ng-text-muted text-center py-14">
                  {labels.cartEmpty}
                </p>
              ) : (
                cart.map((item) => (
                  <div key={item.cartKey} className="flex gap-3 pb-4 border-b ng-border">
                    <div className="w-20 h-20 ng-bg-surface rounded-xl p-2 shrink-0">
                      <GiftSVG
                        silhouette={item.silhouette}
                        primaryColorHex={item.primaryColorHex}
                        ribbonColorHex={item.ribbonColorHex}
                        engravingText={item.engraving}
                        locale={locale}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold ng-text-ink line-clamp-2">
                        {item.title}
                      </p>
                      {item.engraving && (
                        <p className="text-[10px] ng-text-gold mt-0.5">
                          {ngEngravingPlaceholder(labels.engravingPrefix, item.engraving)}
                        </p>
                      )}
                      {item.cardNote && (
                        <p className="text-[10px] ng-text-muted line-clamp-1">
                          {item.cardNote}
                        </p>
                      )}
                      <div className="flex items-center justify-between mt-2.5 gap-2">
                        <div className="flex items-center border ng-border-strong rounded-full overflow-hidden ng-bg-white">
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.cartKey, -1)}
                            className="w-8 h-8 flex items-center justify-center"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-7 text-center text-xs font-bold tabular-nums">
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
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold tabular-nums" dir="ltr">
                            {ngFormatDA(item.priceDA * item.qty)}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.cartKey, -item.qty)}
                            className="ng-trash-btn w-8 h-8 flex items-center justify-center"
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
              <div className="p-5 border-t ng-border ng-bg-white space-y-3">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder={labels.promoPlaceholder}
                    className="ng-input flex-1 h-10 px-3 rounded-full text-xs"
                  />
                  <button
                    type="button"
                    onClick={applyPromo}
                    className="ng-btn-surface h-10 px-4 rounded-full text-xs font-semibold"
                  >
                    {labels.promoApply}
                  </button>
                </div>

                <div className="space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span className="ng-text-muted">{labels.subtotalLabel}</span>
                    <span className="tabular-nums font-semibold" dir="ltr">
                      {ngFormatDA(subtotalDA)}
                    </span>
                  </div>
                  {promoApplied && (
                    <div className="flex justify-between ng-text-gold">
                      <span>{labels.promoDiscountLabel}</span>
                      <span className="tabular-nums font-semibold" dir="ltr">
                        {ngFormatNegDA(discountDA)}
                      </span>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setCartOpen(false);
                    setOrderConfirmed(null);
                    setCheckoutOpen(true);
                  }}
                  className="ng-btn-primary w-full h-12 rounded-full text-xs font-bold transition-colors"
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
            className="ng-overlay-65 absolute inset-0 backdrop-blur-sm"
          />
          <div className="relative ng-bg-base rounded-3xl w-full max-w-lg max-h-[92vh] overflow-y-auto p-6 shadow-2xl border ng-border">
            {orderConfirmed ? (
              <div className="text-center py-6 space-y-4">
                <CheckCircle2 className="w-14 h-14 mx-auto ng-text-gold" />
                <h3 className="text-2xl font-bold ng-text-ink">
                  {labels.orderSuccessTitle}
                </h3>
                <p className="text-xs ng-text-mid">
                  {labels.orderRefLabel}{" "}
                  <strong className="ng-text-gold tabular-nums">{orderConfirmed.ref}</strong>
                </p>
                <div className={`ng-bg-white rounded-2xl p-4 text-xs ${alignClass} space-y-1.5 border ng-border`}>
                  <p>
                    {labels.orderClientLabel} <strong>{orderConfirmed.name}</strong>
                  </p>
                  <p>
                    {labels.orderPhoneLabel}{" "}
                    <strong className="tabular-nums" dir="ltr">{orderConfirmed.phone}</strong>
                  </p>
                  <p>
                    {labels.orderWilayaLabel} <strong>{orderConfirmed.wilaya}</strong>
                  </p>
                  <p>
                    {labels.orderDeliveryLabel}{" "}
                    <strong>
                      {orderConfirmed.deliveryFeeDA === 0
                        ? labels.freeLabel
                        : orderConfirmed.deliveryType === "domicile"
                          ? labels.domicileFeeNote
                          : labels.stopDeskFeeNote}
                    </strong>
                  </p>
                  {orderConfirmed.isGift && (
                    <p className="ng-text-gold">
                      {labels.orderGiftNotePre}{" "}
                      <strong>
                        {orderConfirmed.recipientName || labels.orderRecipientFallback}
                      </strong>{" "}
                      {labels.orderGiftNotePost}
                    </p>
                  )}
                  <p className="pt-2 border-t ng-border-surface text-sm">
                    {labels.orderTotalLabel}{" "}
                    <strong className="tabular-nums" dir="ltr">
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
                  className="ng-btn-primary h-11 px-8 rounded-full text-xs font-bold"
                >
                  {labels.backToShopBtn}
                </button>
              </div>
            ) : (
              <form onSubmit={handleCheckoutSubmit} className="space-y-4 text-xs">
                <div className="flex items-center justify-between border-b ng-border pb-3">
                  <h3 className="text-lg font-bold ng-text-ink">{labels.checkoutTitle}</h3>
                  <button
                    type="button"
                    onClick={() => setCheckoutOpen(false)}
                    aria-label={labels.closeAria}
                    className="ng-icon-btn rounded-full flex items-center justify-center"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-bold">{labels.fullNameLabel}</label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder={labels.fullNamePlaceholder}
                      className="ng-input w-full h-11 px-3 rounded-xl"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold">{labels.phoneLabel}</label>
                    <input
                      type="tel"
                      required
                      dir="ltr"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder={labels.phonePlaceholder}
                      className="ng-input w-full h-11 px-3 rounded-xl"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="font-bold">{labels.wilayaLabel}</label>
                  <select
                    value={wilaya}
                    onChange={(e) => setWilaya(e.target.value)}
                    className="ng-input w-full h-11 px-3 rounded-xl"
                  >
                    {NG_ALGERIA_WILAYAS.map((w) => (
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
                    className={`p-3 rounded-xl border ${alignClass} min-h-[56px] ${ngDeliveryBtnClass(
                      deliveryType === "domicile",
                    )}`}
                  >
                    <p className="font-bold">{labels.domicileTitle}</p>
                    <p className="text-[11px] ng-text-muted mt-0.5 tabular-nums">
                      {labels.domicileFeeNote}
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeliveryType("stopdesk")}
                    className={`p-3 rounded-xl border ${alignClass} min-h-[56px] ${ngDeliveryBtnClass(
                      deliveryType === "stopdesk",
                    )}`}
                  >
                    <p className="font-bold">{labels.stopDeskTitle}</p>
                    <p className="text-[11px] ng-text-muted mt-0.5 tabular-nums">
                      {labels.stopDeskFeeNote}
                    </p>
                  </button>
                </div>

                <div className="space-y-1">
                  <label className="font-bold">{labels.addressLabel}</label>
                  <input
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder={labels.addressPlaceholder}
                    className="ng-input w-full h-11 px-3 rounded-xl"
                  />
                </div>

                <label className="ng-bg-surface flex items-center gap-2.5 p-3 rounded-xl border ng-border cursor-pointer min-h-[48px]">
                  <input
                    type="checkbox"
                    checked={isGiftOrder}
                    onChange={(e) => setIsGiftOrder(e.target.checked)}
                    className="ng-checkbox w-4 h-4 shrink-0"
                  />
                  <span className="font-bold ng-text-ink">{labels.giftToggleLabel}</span>
                </label>

                {isGiftOrder && (
                  <div className="ng-bg-white space-y-3 p-3.5 rounded-xl border ng-border">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        value={recipientName}
                        onChange={(e) => setRecipientName(e.target.value)}
                        placeholder={labels.recipientNamePlaceholder}
                        className="ng-input w-full h-10 px-3 rounded-lg"
                      />
                      <input
                        type="tel"
                        dir="ltr"
                        value={recipientPhone}
                        onChange={(e) => setRecipientPhone(e.target.value)}
                        placeholder={labels.recipientPhonePlaceholder}
                        className="ng-input w-full h-10 px-3 rounded-lg"
                      />
                    </div>
                    <textarea
                      rows={2}
                      value={giftNote}
                      onChange={(e) => setGiftNote(e.target.value)}
                      placeholder={labels.giftNotePlaceholder}
                      className="ng-input w-full p-2.5 rounded-lg"
                    />
                  </div>
                )}

                <div className="ng-bg-surface rounded-2xl p-4 space-y-2 border ng-border">
                  <div className="flex justify-between">
                    <span>
                      {labels.itemsLabel}{" "}
                      <span className="tabular-nums">({cartCount})</span>
                    </span>
                    <span className="tabular-nums" dir="ltr">
                      {ngFormatDA(subtotalDA)}
                    </span>
                  </div>
                  {promoApplied && (
                    <div className="flex justify-between ng-text-gold">
                      <span>{labels.promoDiscountLabel}</span>
                      <span className="tabular-nums" dir="ltr">
                        {ngFormatNegDA(discountDA)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>{labels.deliveryLabel}</span>
                    <span className="tabular-nums" dir="ltr">
                      {deliveryFeeDA === 0 ? labels.freeLabel : ngFormatDA(deliveryFeeDA)}
                    </span>
                  </div>
                  <div className="flex justify-between font-bold text-sm pt-2 border-t ng-border-strong">
                    <span>{labels.finalTotalLabel}</span>
                    <span className="ng-text-gold tabular-nums" dir="ltr">
                      {ngFormatDA(totalDA)}
                    </span>
                  </div>
                </div>

                <button
                  type="submit"
                  className="ng-btn-primary w-full h-12 rounded-full font-bold flex items-center justify-center gap-2 transition-colors"
                >
                  <Check className="w-4 h-4" />
                  <span>{labels.confirmOrderBtn}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
