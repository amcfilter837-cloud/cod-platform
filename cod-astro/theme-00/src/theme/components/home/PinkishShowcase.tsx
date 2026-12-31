import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Banknote,
  Check,
  CheckCircle2,
  CreditCard,
  Heart,
  MapPin,
  MessageCircle,
  Minus,
  Phone,
  Plus,
  Search,
  Send,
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
  PK_CATEGORY_KEYS,
  PK_CONCERN_KEYS,
  PK_FREE_SHIPPING_THRESHOLD,
  PK_HERO_ART,
  PK_PRODUCTS,
  PK_SVG_TOKENS,
  generatePinkishOrderCode,
  loadPkCart,
  loadPkWishlist,
  pkFeeLabel,
  pkFormatDA,
  pkMsgBubbleClass,
  pkProgressStyle,
  savePkCart,
  savePkWishlist,
  type PkArtType,
  type PkBadgeKey,
  type PkCartItem,
  type PkCategoryKey,
  type PkConcernKey,
  type PkDeliveryMode,
  type PkProductSpec,
  type PkSortKey,
} from "@/theme/showcases/pinkish-data";
import {
  buildWilayaOptions,
  pxWilayaOptionLabel,
  type Locale,
  type WilayaOption,
} from "@/theme/showcases/checkout-types";
import ProductActionButtons from "@/theme/components/checkout/ProductActionButtons";

export interface PkProductCopy {
  title: string;
  description: string;
}

export interface PinkishLabels {
  brandEn: string;
  brandAr: string;
  brandInitial: string;
  announcements: [string, string, string];
  searchPlaceholder: string;
  clearSearchAria: string;
  wishlistAria: string;
  cartAria: string;
  cartLabel: string;
  closeAria: string;
  categories: Record<PkCategoryKey, string>;
  concerns: Record<PkConcernKey, string>;
  badges: Record<PkBadgeKey, string>;
  heroBadge: string;
  heroTitlePre: string;
  heroTitleYear: string;
  heroBody: string;
  heroCtaShop: string;
  heroCtaConcerns: string;
  concernsTitle: string;
  concernsShowAll: string;
  selectedTitle: string;
  sortAria: string;
  sortFeatured: string;
  sortPriceAsc: string;
  sortPriceDesc: string;
  sortRating: string;
  noMatches: string;
  resetFilters: string;
  addToFavAria: string;
  addToCart: string;
  addShort: string;
  trust: Array<{ title: string; sub: string }>;
  footerDesc: string;
  footerLinksTitle: string;
  footerLinks: [string, string, string, string];
  footerServiceTitle: string;
  footerPhone: string;
  footerLocation: string;
  footerPaymentsTitle: string;
  payBadges: [string, string, string, string];
  footerCopyPre: string;
  footerCopyPost: string;
  favTitle: string;
  favEmpty: string;
  cartTitle: string;
  cartEmpty: string;
  freeShipUnlocked: string;
  freeShipPre: string;
  freeShipPost: string;
  subtotalLabel: string;
  proceedCod: string;
  toastFavRemoved: string;
  toastFavAddedPre: string;
  toastFavAddedPost: string;
  toastCartAddedPre: string;
  toastCartAddedPost: string;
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
  itemsCountLabel: string;
  shippingLabel: string;
  freeLabel: string;
  totalFinalLabel: string;
  confirmOrderBtn: string;
  orderSuccessTitle: string;
  orderNumberLabel: string;
  orderCustomerLabel: string;
  orderWilayaLabel: string;
  orderMethodLabel: string;
  orderTotalLabel: string;
  backToShop: string;
  aiName: string;
  aiSubtitle: string;
  aiGreeting: string;
  aiPlaceholder: string;
  aiQuickAdd: string;
  aiPrompts: [string, string, string, string];
  aiReplyDefault: string;
  aiReplyOily: string;
  aiReplyPerfume: string;
  aiReplyPigment: string;
  aiReplySensitive: string;
  products: Record<string, PkProductCopy>;
}

interface Props {
  isRTL: boolean;
  locale?: Locale;
  wilayas?: WilayaOption[];
  labels: PinkishLabels;
}

interface ProductArtworkProps {
  type: PkArtType;
  primaryHex: string;
  accentHex: string;
  className?: string;
}

function ProductArtwork({
  type,
  primaryHex,
  accentHex,
  className = "w-full h-full",
}: ProductArtworkProps) {
  return (
    <svg
      viewBox="0 0 180 200"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <ellipse cx="90" cy="178" rx="44" ry="7" fill={PK_SVG_TOKENS.shadow} fillOpacity="0.08" />

      {type === "shower" && (
        <g>
          <rect x="74" y="22" width="32" height="18" rx="4" fill={accentHex} />
          <path
            d="M58 46C58 38 66 36 90 36C114 36 122 38 122 46L130 158C130 168 118 174 90 174C62 174 50 168 50 158L58 46Z"
            fill={primaryHex}
            stroke={PK_SVG_TOKENS.ink}
            strokeOpacity="0.08"
          />
          <rect x="64" y="72" width="52" height="58" rx="8" fill={PK_SVG_TOKENS.white} fillOpacity="0.92" />
          <circle cx="90" cy="96" r="14" fill={accentHex} />
          <rect x="74" y="116" width="32" height="4" rx="2" fill={primaryHex} />
        </g>
      )}

      {type === "rollon" && (
        <g>
          <rect x="68" y="34" width="44" height="32" rx="8" fill={accentHex} />
          <rect
            x="62"
            y="64"
            width="56"
            height="108"
            rx="14"
            fill={primaryHex}
            stroke={PK_SVG_TOKENS.border}
            strokeWidth="2"
          />
          <rect x="62" y="96" width="56" height="34" fill={accentHex} fillOpacity="0.1" />
          <rect x="72" y="106" width="36" height="5" rx="2" fill={accentHex} />
          <rect x="76" y="116" width="28" height="3" rx="1.5" fill={PK_SVG_TOKENS.ink} fillOpacity="0.5" />
        </g>
      )}

      {(type === "balm" || type === "sunscreen") && (
        <g>
          <path d="M54 32H126L116 144H64L54 32Z" fill={primaryHex} stroke={PK_SVG_TOKENS.border} strokeWidth="1.8" />
          <rect x="54" y="32" width="72" height="10" fill={accentHex} />
          <rect x="66" y="64" width="48" height="46" rx="4" fill={accentHex} fillOpacity="0.14" />
          <rect x="74" y="76" width="32" height="5" rx="2" fill={accentHex} />
          <rect x="76" y="88" width="28" height="3" rx="1.5" fill={PK_SVG_TOKENS.ink} fillOpacity="0.5" />
          <rect x="72" y="144" width="36" height="28" rx="4" fill={PK_SVG_TOKENS.white} stroke={PK_SVG_TOKENS.borderMid} strokeWidth="1.6" />
        </g>
      )}

      {type === "toner" && (
        <g>
          <rect x="72" y="20" width="36" height="24" rx="3" fill={accentHex} />
          <rect x="56" y="44" width="68" height="128" rx="12" fill={primaryHex} stroke={PK_SVG_TOKENS.border} strokeWidth="1.8" />
          <rect x="64" y="76" width="52" height="62" rx="4" fill={PK_SVG_TOKENS.white} />
          <rect x="72" y="92" width="36" height="4" rx="2" fill={accentHex} />
          <rect x="72" y="104" width="28" height="3" rx="1.5" fill={PK_SVG_TOKENS.mutedLine} />
          <rect x="72" y="114" width="32" height="3" rx="1.5" fill={PK_SVG_TOKENS.rose} fillOpacity="0.5" />
        </g>
      )}

      {(type === "dropper" || type === "serum") && (
        <g>
          <path d="M82 22C82 14 98 14 98 22V44H82V22Z" fill={accentHex} />
          <rect x="72" y="42" width="36" height="14" rx="3" fill={PK_SVG_TOKENS.white} stroke={PK_SVG_TOKENS.borderMid} strokeWidth="1.5" />
          <rect x="58" y="56" width="64" height="116" rx="14" fill={primaryHex} stroke={PK_SVG_TOKENS.border} strokeWidth="1.8" />
          <rect x="66" y="84" width="48" height="62" rx="4" fill={PK_SVG_TOKENS.white} />
          <rect x="74" y="98" width="32" height="4" rx="2" fill={accentHex} />
          <rect x="74" y="110" width="24" height="3" rx="1.5" fill={PK_SVG_TOKENS.mutedLine} />
          <circle cx="90" cy="130" r="5" fill={accentHex} fillOpacity="0.2" />
        </g>
      )}

      {type === "lipstick" && (
        <g>
          <rect x="78" y="24" width="24" height="58" rx="4" fill={accentHex} />
          <rect x="72" y="82" width="36" height="90" rx="8" fill={primaryHex} />
          <rect x="82" y="98" width="6" height="54" rx="3" fill={PK_SVG_TOKENS.white} fillOpacity="0.35" />
        </g>
      )}

      {type === "blush" && (
        <g>
          <rect x="76" y="34" width="28" height="42" rx="4" fill={accentHex} />
          <rect x="60" y="76" width="60" height="96" rx="18" fill={primaryHex} />
          <circle cx="90" cy="124" r="14" fill={PK_SVG_TOKENS.white} fillOpacity="0.45" />
        </g>
      )}

      {type === "perfume" && (
        <g>
          <rect x="74" y="26" width="32" height="26" rx="4" fill={accentHex} />
          <rect x="82" y="52" width="16" height="10" fill={PK_SVG_TOKENS.borderMid} />
          <rect
            x="48"
            y="62"
            width="84"
            height="110"
            rx="16"
            fill={primaryHex}
            fillOpacity="0.88"
            stroke={PK_SVG_TOKENS.ink}
            strokeOpacity="0.12"
          />
          <rect x="62" y="88" width="56" height="48" rx="4" fill={PK_SVG_TOKENS.white} fillOpacity="0.92" />
          <rect x="72" y="106" width="36" height="4" rx="2" fill={PK_SVG_TOKENS.ink} />
          <rect x="78" y="116" width="24" height="3" rx="1.5" fill={accentHex} />
        </g>
      )}

      {type === "perfume-triangle" && (
        <g>
          <rect x="80" y="32" width="20" height="22" rx="3" fill={accentHex} />
          <path d="M90 54L142 168H38L90 54Z" fill={primaryHex} stroke={PK_SVG_TOKENS.ink} strokeOpacity="0.14" strokeWidth="1.5" />
          <path d="M90 94L110 138H70L90 94Z" fill={PK_SVG_TOKENS.white} stroke={accentHex} strokeWidth="1.5" />
        </g>
      )}
    </svg>
  );
}

interface ConfirmedOrder {
  orderNumber: string;
  customer: string;
  wilaya: string;
  deliveryType: PkDeliveryMode;
  total: number;
}

interface AiMessage {
  role: "assistant" | "user";
  text: string;
  recIds?: string[];
}

export default function PinkishShowcase({
  isRTL,
  locale,
  wilayas: wilayasProp,
  labels,
}: Props) {
  const effectiveLocale: Locale = locale ?? (isRTL ? "ar" : "fr");
  const wilayaOptions = useMemo(
    () =>
      wilayasProp && wilayasProp.length > 0
        ? wilayasProp
        : buildWilayaOptions(undefined, effectiveLocale),
    [wilayasProp, effectiveLocale],
  );
  const [announcementIdx, setAnnouncementIdx] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState<PkCategoryKey>("all");
  const [selectedConcern, setSelectedConcern] = useState<PkConcernKey>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<PkSortKey>("featured");

  const [wishlist, setWishlist] = useState<string[]>(["eucerin-antipigment"]);
  const [cart, setCart] = useState<PkCartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<PkProductSpec | null>(null);
  const [quickQty, setQuickQty] = useState(1);
  const [directOrderItem, setDirectOrderItem] = useState<PkCartItem | null>(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [wilayaCode, setWilayaCode] = useState<string>(
    wilayaOptions[0]?.code ?? "16",
  );
  const [address, setAddress] = useState("");
  const [deliveryType, setDeliveryType] = useState<PkDeliveryMode>("domicile");
  const [orderConfirmed, setOrderConfirmed] = useState<ConfirmedOrder | null>(null);

  const [aiOpen, setAiOpen] = useState(false);
  const [aiInput, setAiInput] = useState("");
  const [aiMessages, setAiMessages] = useState<AiMessage[]>(() => [
    { role: "assistant", text: labels.aiGreeting },
  ]);

  const [toast, setToast] = useState("");
  const catalogRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    setWishlist(loadPkWishlist());
    setCart(loadPkCart());
    setHydrated(true);
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setAnnouncementIdx((prev) => (prev + 1) % labels.announcements.length);
    }, 4200);
    return () => window.clearInterval(timer);
  }, [labels.announcements.length]);

  useEffect(() => {
    if (!hydrated) return;
    savePkWishlist(wishlist);
  }, [wishlist, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    savePkCart(cart);
  }, [cart, hydrated]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 2500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = PK_PRODUCTS.filter((p) => {
      const copy = labels.products[p.id];
      const matchCat =
        selectedCategory === "all" ||
        selectedCategory === "sets" ||
        (selectedCategory === "sale" && p.badgeKey === "sale") ||
        p.categoryKey === selectedCategory;

      const matchConcern =
        selectedConcern === "all" || p.concernKeys.includes(selectedConcern);

      const matchSearch =
        !q ||
        (copy?.title ?? "").toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.concernKeys.some((ck) => labels.concerns[ck].toLowerCase().includes(q));

      return matchCat && matchConcern && matchSearch;
    });

    if (sortBy === "price-asc") list = [...list].sort((a, b) => a.price - b.price);
    if (sortBy === "price-desc") list = [...list].sort((a, b) => b.price - a.price);
    if (sortBy === "rating") list = [...list].sort((a, b) => b.rating - a.rating);
    return list;
  }, [selectedCategory, selectedConcern, searchQuery, sortBy, labels.products, labels.concerns]);

  const selectedWilaya = useMemo(
    () => wilayaOptions.find((w) => w.code === wilayaCode) ?? wilayaOptions[0],
    [wilayaOptions, wilayaCode],
  );
  const domicileFeeDzd = selectedWilaya?.domicileFee ?? 600;
  const stopDeskFeeDzd = selectedWilaya?.stopDeskFee ?? 400;

  const cartCount = useMemo(() => cart.reduce((sum, item) => sum + item.qty, 0), [cart]);
  const cartSubtotal = useMemo(() => cart.reduce((sum, item) => sum + item.price * item.qty, 0), [cart]);
  const activeCheckoutItems = useMemo(
    () => (directOrderItem ? [directOrderItem] : cart),
    [directOrderItem, cart],
  );
  const checkoutCount = useMemo(
    () => activeCheckoutItems.reduce((sum, item) => sum + item.qty, 0),
    [activeCheckoutItems],
  );
  const checkoutSubtotal = useMemo(
    () => activeCheckoutItems.reduce((sum, item) => sum + item.price * item.qty, 0),
    [activeCheckoutItems],
  );
  const shippingFee =
    activeCheckoutItems.length === 0
      ? 0
      : deliveryType === "domicile"
        ? domicileFeeDzd
        : stopDeskFeeDzd;
  const orderTotal = checkoutSubtotal + shippingFee;
  const freeShippingProgress = Math.min(100, (cartSubtotal / PK_FREE_SHIPPING_THRESHOLD) * 100);

  const toggleWishlist = (product: PkProductSpec) => {
    setWishlist((prev) => {
      const exists = prev.includes(product.id);
      setToast(
        exists
          ? labels.toastFavRemoved
          : [labels.toastFavAddedPre, product.brand, labels.toastFavAddedPost].join(" "),
      );
      return exists ? prev.filter((id) => id !== product.id) : [...prev, product.id];
    });
  };

  const addToCart = (product: PkProductSpec, qty = 1) => {
    setCart((prev) => {
      const found = prev.find((item) => item.id === product.id);
      if (found) {
        return prev.map((item) =>
          item.id === product.id ? { ...item, qty: item.qty + qty } : item,
        );
      }
      return [
        ...prev,
        {
          id: product.id,
          brand: product.brand,
          price: product.price,
          artType: product.artType,
          primaryHex: product.primaryHex,
          accentHex: product.accentHex,
          size: product.size,
          qty,
        },
      ];
    });
    setQuickViewProduct(null);
    setToast([labels.toastCartAddedPre, product.brand, labels.toastCartAddedPost].join(" "));
  };

  const updateCartQty = (id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => (item.id === id ? { ...item, qty: item.qty + delta } : item))
        .filter((item) => item.qty > 0),
    );
  };

  const handleOrderNow = (product: PkProductSpec, qty = 1) => {
    setDirectOrderItem({
      id: product.id,
      brand: product.brand,
      price: product.price,
      artType: product.artType,
      primaryHex: product.primaryHex,
      accentHex: product.accentHex,
      size: product.size,
      qty,
    });
    setQuickViewProduct(null);
    setOrderConfirmed(null);
    setCheckoutOpen(true);
  };

  const handleCheckoutSubmit = (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim()) return;
    setOrderConfirmed({
      orderNumber: generatePinkishOrderCode(),
      customer: fullName,
      wilaya: selectedWilaya
        ? pxWilayaOptionLabel(selectedWilaya, isRTL ? "rtl" : "ltr")
        : wilayaCode,
      deliveryType,
      total: orderTotal,
    });
  };

  const handleAiPrompt = (promptText: string) => {
    const q = promptText.trim();
    if (!q) return;
    const ql = q.toLowerCase();
    let reply = labels.aiReplyDefault;
    let recIds: string[] = ["lrp-cicaplast-b5", "ordinary-niacinamide"];

    if (
      q.includes("دهنية") ||
      q.includes("حب") ||
      q.includes("مسام") ||
      ql.includes("oily") ||
      ql.includes("acne") ||
      ql.includes("grasse") ||
      ql.includes("pore")
    ) {
      reply = labels.aiReplyOily;
      recIds = ["ordinary-niacinamide", "lrp-anthelios-oil"];
    } else if (q.includes("عطر") || ql.includes("perfume") || ql.includes("parfum")) {
      reply = labels.aiReplyPerfume;
      recIds = ["ysl-libre-berry", "jpg-divine-edp"];
    } else if (
      q.includes("تصبغ") ||
      q.includes("بقع") ||
      ql.includes("spot") ||
      ql.includes("pigment") ||
      ql.includes("tache")
    ) {
      reply = labels.aiReplyPigment;
      recIds = ["eucerin-antipigment", "ordinary-glycolic-7"];
    } else if (
      q.includes("حساس") ||
      q.includes("جفاف") ||
      q.includes("ترطيب") ||
      ql.includes("sens") ||
      ql.includes("dry") ||
      ql.includes("hydrat")
    ) {
      reply = labels.aiReplySensitive;
      recIds = ["lrp-cicaplast-b5", "nivea-hyaluronic-sens"];
    }

    setAiMessages((prev) => [
      ...prev,
      { role: "user", text: q },
      { role: "assistant", text: reply, recIds },
    ]);
    setAiInput("");
  };

  const trustIcons = [ShieldCheck, CreditCard, Banknote, Truck];

  return (
    <div dir={isRTL ? "rtl" : "ltr"} className="pinkish-shell min-h-screen overflow-x-hidden antialiased">
      {toast && (
        <div className="fixed bottom-6 start-1/2 -translate-x-1/2 z-[80] pk-bg-ink text-xs px-5 py-3 rounded-full shadow-xl flex items-center gap-2">
          <Sparkles className="w-3.5 h-3.5 pk-text-rose shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      <div className="pk-bg-rose text-[11px] sm:text-xs py-2 px-4 text-center font-medium tracking-wide">
        {labels.announcements[announcementIdx]}
      </div>

      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b pk-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="h-16 flex items-center justify-between gap-3 sm:gap-6">
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("all");
                setSelectedConcern("all");
                setSearchQuery("");
              }}
              className="flex items-center gap-2 shrink-0 min-h-[44px]"
            >
              <span className="w-8 h-8 rounded-full pk-bg-blush border pk-border flex items-center justify-center pk-text-rose font-bold text-sm">
                {labels.brandInitial}
              </span>
              <span className="text-base sm:text-lg font-bold tracking-tight">
                <span className="pk-font-en pk-text-rose">{labels.brandEn}</span>{" "}
                <span className="pk-text-divider font-light">|</span> {labels.brandAr}
              </span>
            </button>

            <div className="hidden md:flex items-center flex-1 max-w-md pk-bg-blush border pk-border rounded-full px-4 h-10 pk-focus-within-rose transition-colors">
              <Search className="w-4 h-4 pk-text-muted shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={labels.searchPlaceholder}
                className="w-full bg-transparent text-xs px-2.5 outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label={labels.clearSearchAria}
                >
                  <X className="w-3.5 h-3.5 pk-text-muted" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setWishlistOpen(true)}
                aria-label={labels.wishlistAria}
                className="relative w-10 h-10 rounded-full pk-bg-blush border pk-border flex items-center justify-center pk-hover-border-rose transition-colors"
              >
                <Heart className="w-4 h-4" />
                {wishlist.length > 0 && (
                  <span className="absolute -top-1 -end-1 min-w-[18px] h-[18px] px-1 rounded-full pk-bg-rose text-[10px] pk-font-en font-semibold flex items-center justify-center tabular-nums">
                    {wishlist.length}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setCartOpen(true)}
                aria-label={labels.cartAria}
                className="relative flex items-center gap-2 h-10 px-4 rounded-full pk-btn-ink text-xs font-medium"
              >
                <ShoppingBag className="w-4 h-4" />
                <span className="hidden sm:inline">{labels.cartLabel}</span>
                <span className="pk-font-en bg-white/20 px-1.5 py-0.5 rounded-full text-[10px] tabular-nums">
                  {cartCount}
                </span>
              </button>
            </div>
          </div>

          <div className="md:hidden pb-2.5">
            <div className="flex items-center pk-bg-blush border pk-border rounded-full px-3.5 h-10">
              <Search className="w-3.5 h-3.5 pk-text-muted shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={labels.searchPlaceholder}
                className="w-full bg-transparent text-xs px-2 outline-none"
              />
            </div>
          </div>

          <nav className="flex items-center gap-2 py-2.5 overflow-x-auto pk-no-scrollbar border-t pk-border-soft">
            {PK_CATEGORY_KEYS.map((catKey) => {
              const active = selectedCategory === catKey;
              return (
                <button
                  key={catKey}
                  type="button"
                  onClick={() => setSelectedCategory(catKey)}
                  className={
                    active
                      ? "px-4 min-h-[36px] rounded-full text-xs font-medium whitespace-nowrap transition-all pk-pill-active shadow-sm"
                      : "px-4 min-h-[36px] rounded-full text-xs font-medium whitespace-nowrap transition-all border pk-pill-idle"
                  }
                >
                  {labels.categories[catKey]}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
        <div className="rounded-3xl border pk-border pk-hero-gradient overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-center">
          <div className="lg:col-span-7 p-7 sm:p-12 space-y-5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border pk-border text-[11px] font-medium pk-text-rose">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{labels.heroBadge}</span>
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold leading-[1.2]">
              {labels.heroTitlePre}{" "}
              <span className="pk-font-en pk-text-rose">{labels.heroTitleYear}</span>
            </h1>
            <p className="text-sm sm:text-base pk-text-muted max-w-xl leading-relaxed">
              {labels.heroBody}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => catalogRef.current?.scrollIntoView({ behavior: "smooth" })}
                className="px-7 h-12 rounded-full pk-btn-rose text-sm font-medium shadow-sm"
              >
                {labels.heroCtaShop}
              </button>
              <button
                type="button"
                onClick={() =>
                  document.getElementById("pk-concerns-strip")?.scrollIntoView({ behavior: "smooth" })
                }
                className="px-6 h-12 rounded-full bg-white border pk-border text-sm font-medium pk-hover-border-rose transition-colors"
              >
                {labels.heroCtaConcerns}
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 p-6 sm:p-10 flex items-center justify-center relative">
            <div className="grid grid-cols-3 gap-3 items-end w-full max-w-sm">
              <div className="bg-white/80 backdrop-blur rounded-2xl p-2 border pk-border shadow-sm">
                <ProductArtwork
                  type="dropper"
                  primaryHex={PK_HERO_ART.dropper.primaryHex}
                  accentHex={PK_HERO_ART.dropper.accentHex}
                />
              </div>
              <div className="bg-white/95 rounded-2xl p-2 border pk-border shadow-md -translate-y-4">
                <ProductArtwork
                  type="perfume-triangle"
                  primaryHex={PK_HERO_ART.perfume.primaryHex}
                  accentHex={PK_HERO_ART.perfume.accentHex}
                />
              </div>
              <div className="bg-white/80 backdrop-blur rounded-2xl p-2 border pk-border shadow-sm">
                <ProductArtwork
                  type="lipstick"
                  primaryHex={PK_HERO_ART.lipstick.primaryHex}
                  accentHex={PK_HERO_ART.lipstick.accentHex}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="pk-concerns-strip" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        <div className="flex items-center justify-between mb-3.5">
          <h2 className="text-lg sm:text-xl font-bold">{labels.concernsTitle}</h2>
          {selectedConcern !== "all" && (
            <button
              type="button"
              onClick={() => setSelectedConcern("all")}
              className="text-xs pk-text-rose font-medium hover:underline min-h-[36px]"
            >
              {labels.concernsShowAll}
            </button>
          )}
        </div>
        <div className="flex items-center gap-2.5 overflow-x-auto pk-no-scrollbar pb-2">
          {PK_CONCERN_KEYS.map((concernKey) => {
            const active = selectedConcern === concernKey;
            return (
              <button
                key={concernKey}
                type="button"
                onClick={() => setSelectedConcern(concernKey)}
                className={
                  active
                    ? "px-4 min-h-[38px] rounded-2xl text-xs font-medium whitespace-nowrap border transition-all pk-concern-active"
                    : "px-4 min-h-[38px] rounded-2xl text-xs font-medium whitespace-nowrap border transition-all pk-pill-idle"
                }
              >
                {labels.concerns[concernKey]}
              </button>
            );
          })}
        </div>
      </section>

      <section ref={catalogRef} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-14">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <h2 className="text-xl sm:text-2xl font-bold">
            {labels.selectedTitle}{" "}
            <span className="pk-font-en text-sm font-normal pk-text-muted tabular-nums">
              ({filteredProducts.length})
            </span>
          </h2>

          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 pk-text-muted shrink-0" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as PkSortKey)}
              aria-label={labels.sortAria}
              className="h-10 px-3 rounded-full pk-bg-blush border pk-border text-xs outline-none pk-focus-rose"
            >
              <option value="featured">{labels.sortFeatured}</option>
              <option value="price-asc">{labels.sortPriceAsc}</option>
              <option value="price-desc">{labels.sortPriceDesc}</option>
              <option value="rating">{labels.sortRating}</option>
            </select>
          </div>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="rounded-2xl border pk-border pk-bg-blush py-14 text-center space-y-3">
            <p className="text-sm">{labels.noMatches}</p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("all");
                setSelectedConcern("all");
                setSearchQuery("");
              }}
              className="px-6 h-11 rounded-full pk-btn-rose text-xs font-medium"
            >
              {labels.resetFilters}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
            {filteredProducts.map((product) => {
              const isFav = wishlist.includes(product.id);
              const copy = labels.products[product.id];
              return (
                <article
                  key={product.id}
                  className="group rounded-2xl border pk-border bg-white p-3 sm:p-4 flex flex-col justify-between hover:shadow-md pk-hover-border-rose transition-all"
                >
                  <div>
                    <div className="relative rounded-xl pk-bg-blush aspect-[4/5] p-3 flex items-center justify-center overflow-hidden">
                      <span
                        className={
                          product.badgeKey === "sale"
                            ? "absolute top-2.5 start-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-semibold pk-bg-rose"
                            : product.badgeKey === "bestseller"
                              ? "absolute top-2.5 start-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-semibold pk-bg-ink"
                              : "absolute top-2.5 start-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-white pk-text-rose border pk-border"
                        }
                      >
                        {labels.badges[product.badgeKey]}
                      </span>

                      <button
                        type="button"
                        onClick={() => toggleWishlist(product)}
                        aria-label={labels.addToFavAria}
                        className="absolute top-2.5 end-2.5 w-8 h-8 rounded-full bg-white border pk-border flex items-center justify-center pk-hover-border-rose transition-colors"
                      >
                        <Heart className={isFav ? "w-3.5 h-3.5 pk-heart-active" : "w-3.5 h-3.5 pk-text-muted"} />
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setQuickViewProduct(product);
                          setQuickQty(1);
                        }}
                        className="w-full h-full flex items-center justify-center transition-transform duration-300 group-hover:scale-105"
                      >
                        <ProductArtwork
                          type={product.artType}
                          primaryHex={product.primaryHex}
                          accentHex={product.accentHex}
                        />
                      </button>
                    </div>

                    <div className="pt-3 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="pk-font-en text-[11px] font-semibold pk-text-rose uppercase tracking-wide truncate">
                          {product.brand}
                        </span>
                        <span className="pk-font-en text-[10px] pk-text-muted flex items-center gap-0.5 shrink-0 tabular-nums">
                          <Star className="w-3 h-3 pk-star-fill" />
                          <span>{product.rating}</span>
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setQuickViewProduct(product);
                          setQuickQty(1);
                        }}
                        className="text-start text-xs sm:text-sm font-medium line-clamp-2 min-h-[2.5rem] pk-hover-rose transition-colors"
                      >
                        {copy?.title ?? product.brand}
                      </button>

                      <div className="flex items-center gap-2 pt-1" dir="ltr">
                        <span className="pk-font-en text-sm sm:text-base font-bold tabular-nums">
                          {pkFormatDA(product.price)}
                        </span>
                        {product.comparePrice && (
                          <span className="pk-font-en text-[11px] pk-text-muted line-through tabular-nums">
                            {pkFormatDA(product.comparePrice)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => addToCart(product, 1)}
                    className="mt-3 w-full h-11 rounded-full border pk-btn-add text-xs font-semibold flex items-center justify-center gap-1.5"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>{labels.addToCart}</span>
                  </button>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 rounded-3xl border pk-border pk-bg-blush p-5 sm:p-7">
          {labels.trust.map((item, idx) => {
            const Icon = trustIcons[idx] ?? ShieldCheck;
            return (
              <div key={item.title} className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-white border pk-border flex items-center justify-center pk-text-rose shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-bold">{item.title}</p>
                  <p className="text-[11px] pk-text-muted">{item.sub}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <footer className="pk-bg-ink pb-20 sm:pb-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="space-y-3">
            <div className="text-xl font-bold">
              <span className="pk-font-en pk-text-rose">{labels.brandEn}</span> | {labels.brandAr}
            </div>
            <p className="text-xs text-white/70 leading-relaxed">{labels.footerDesc}</p>
          </div>

          <div className="space-y-2.5 text-xs">
            <h4 className="font-bold text-white mb-3">{labels.footerLinksTitle}</h4>
            {labels.footerLinks.map((lnk) => (
              <p key={lnk} className="text-white/70">
                {lnk}
              </p>
            ))}
          </div>

          <div className="space-y-2.5 text-xs">
            <h4 className="font-bold text-white mb-3">{labels.footerServiceTitle}</h4>
            <p className="text-white/70 flex items-center gap-2">
              <Phone className="w-3.5 h-3.5 pk-text-rose" />
              <span dir="ltr" className="pk-font-en">
                {labels.footerPhone}
              </span>
            </p>
            <p className="text-white/70 flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5 pk-text-rose" />
              <span>{labels.footerLocation}</span>
            </p>
          </div>

          <div className="space-y-3 text-xs">
            <h4 className="font-bold text-white">{labels.footerPaymentsTitle}</h4>
            <div className="flex flex-wrap gap-2">
              {labels.payBadges.map((badge) => (
                <span
                  key={badge}
                  className="px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[11px]"
                >
                  {badge}
                </span>
              ))}
            </div>
          </div>
        </div>
        <div className="border-t border-white/10 py-4 text-center text-[11px] text-white/50">
          {labels.footerCopyPre}{" "}
          <span className="pk-font-en">{labels.brandEn}</span> | {labels.brandAr}{" "}
          {labels.footerCopyPost}
        </div>
      </footer>

      {quickViewProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setQuickViewProduct(null)}
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
          />
          <div className="relative bg-white rounded-3xl border pk-border w-full max-w-2xl overflow-hidden grid grid-cols-1 md:grid-cols-2 max-h-[92vh] overflow-y-auto">
            <button
              type="button"
              onClick={() => setQuickViewProduct(null)}
              aria-label={labels.closeAria}
              className="absolute top-3 end-3 z-10 w-9 h-9 rounded-full bg-white border pk-border flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="pk-bg-blush p-6 flex items-center justify-center min-h-[240px]">
              <ProductArtwork
                type={quickViewProduct.artType}
                primaryHex={quickViewProduct.primaryHex}
                accentHex={quickViewProduct.accentHex}
                className="w-48 h-52"
              />
            </div>

            <div className="p-6 flex flex-col justify-between gap-4">
              <div className="space-y-2.5">
                <span className="pk-font-en text-xs font-bold pk-text-rose uppercase" dir="ltr">
                  {quickViewProduct.brand} · {quickViewProduct.size}
                </span>
                <h3 className="text-lg font-bold">
                  {labels.products[quickViewProduct.id]?.title ?? quickViewProduct.brand}
                </h3>
                <div className="flex items-center gap-2" dir="ltr">
                  <span className="pk-font-en text-lg font-bold tabular-nums">
                    {pkFormatDA(quickViewProduct.price)}
                  </span>
                </div>
                <p className="text-xs pk-text-muted leading-relaxed">
                  {labels.products[quickViewProduct.id]?.description ?? ""}
                </p>

                {quickViewProduct.concernKeys.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {quickViewProduct.concernKeys.map((ck) => (
                      <span
                        key={ck}
                        className="px-2.5 py-0.5 rounded-full pk-bg-blush border pk-border text-[10px] pk-text-rose"
                      >
                        {labels.concerns[ck]}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-2">
                <ProductActionButtons
                  locale={effectiveLocale}
                  qty={quickQty}
                  onQtyChange={setQuickQty}
                  addLabel={labels.addToCart}
                  onAddToCart={(qty) => addToCart(quickViewProduct, qty)}
                  onOrderNow={(qty) => handleOrderNow(quickViewProduct, qty)}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {wishlistOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div onClick={() => setWishlistOpen(false)} className="absolute inset-0 bg-black/45" />
          <aside className="relative w-full max-w-sm bg-white h-full flex flex-col border-s pk-border">
            <div className="p-5 border-b pk-border flex items-center justify-between">
              <h3 className="text-sm font-bold tabular-nums">
                {labels.favTitle} ({wishlist.length})
              </h3>
              <button
                type="button"
                aria-label={labels.closeAria}
                onClick={() => setWishlistOpen(false)}
                className="p-2"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {wishlist.length === 0 ? (
                <p className="text-xs pk-text-muted text-center py-12">{labels.favEmpty}</p>
              ) : (
                wishlist.map((id) => {
                  const p = PK_PRODUCTS.find((item) => item.id === id);
                  if (!p) return null;
                  return (
                    <div key={p.id} className="flex items-center gap-3 pb-3 border-b pk-border">
                      <div className="w-14 h-16 rounded-xl pk-bg-blush p-1 shrink-0">
                        <ProductArtwork
                          type={p.artType}
                          primaryHex={p.primaryHex}
                          accentHex={p.accentHex}
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="pk-font-en text-[10px] font-bold pk-text-rose">{p.brand}</p>
                        <p className="text-xs font-medium truncate">
                          {labels.products[p.id]?.title ?? p.brand}
                        </p>
                        <p className="pk-font-en text-xs font-bold mt-0.5 tabular-nums" dir="ltr">
                          {pkFormatDA(p.price)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => addToCart(p, 1)}
                        className="px-3 h-9 rounded-full pk-btn-rose text-[10px] font-semibold shrink-0"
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
          <aside className="relative w-full max-w-md bg-white h-full flex flex-col border-s pk-border">
            <div className="p-5 border-b pk-border flex items-center justify-between">
              <h3 className="text-sm font-bold tabular-nums">
                {labels.cartTitle} ({cartCount})
              </h3>
              <button
                type="button"
                aria-label={labels.closeAria}
                onClick={() => setCartOpen(false)}
                className="p-2"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-5 py-3.5 pk-bg-blush border-b pk-border space-y-2">
              <div className="flex items-center gap-2 text-xs">
                <Truck className="w-4 h-4 pk-text-rose shrink-0" />
                {cartSubtotal >= PK_FREE_SHIPPING_THRESHOLD ? (
                  <span className="font-semibold pk-text-rose">{labels.freeShipUnlocked}</span>
                ) : (
                  <span>
                    {labels.freeShipPre}{" "}
                    <strong className="pk-font-en tabular-nums" dir="ltr">
                      {pkFormatDA(PK_FREE_SHIPPING_THRESHOLD - cartSubtotal)}
                    </strong>{" "}
                    {labels.freeShipPost}
                  </span>
                )}
              </div>
              <div className="w-full h-1.5 rounded-full pk-bg-track overflow-hidden">
                <div
                  className="h-full pk-bg-rose transition-all duration-300"
                  style={pkProgressStyle(freeShippingProgress)}
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {cart.length === 0 ? (
                <p className="text-xs pk-text-muted text-center py-12">{labels.cartEmpty}</p>
              ) : (
                cart.map((item) => (
                  <div key={item.id} className="flex gap-3 pb-4 border-b pk-border">
                    <div className="w-16 h-20 rounded-xl pk-bg-blush p-1.5 shrink-0">
                      <ProductArtwork
                        type={item.artType}
                        primaryHex={item.primaryHex}
                        accentHex={item.accentHex}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="pk-font-en text-[10px] font-bold pk-text-rose">{item.brand}</p>
                      <p className="text-xs font-medium line-clamp-1">
                        {labels.products[item.id]?.title ?? item.brand}
                      </p>
                      <p className="pk-font-en text-[11px] pk-text-muted mt-0.5">{item.size}</p>
                      <div className="flex items-center justify-between mt-2">
                        <div className="flex items-center border pk-border rounded-full">
                          <button
                            type="button"
                            aria-label="-"
                            onClick={() => updateCartQty(item.id, -1)}
                            className="w-7 h-7 flex items-center justify-center"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-6 text-center pk-font-en text-xs tabular-nums">
                            {item.qty}
                          </span>
                          <button
                            type="button"
                            aria-label="+"
                            onClick={() => updateCartQty(item.id, 1)}
                            className="w-7 h-7 flex items-center justify-center"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="pk-font-en text-xs font-bold tabular-nums" dir="ltr">
                            {pkFormatDA(item.price * item.qty)}
                          </span>
                          <button
                            type="button"
                            aria-label={labels.closeAria}
                            onClick={() => updateCartQty(item.id, -item.qty)}
                            className="pk-text-muted pk-hover-rose p-1"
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
              <div className="p-5 border-t pk-border space-y-3 bg-white">
                <div className="flex justify-between text-xs pk-text-muted">
                  <span>{labels.subtotalLabel}</span>
                  <span className="pk-font-en font-semibold text-neutral-950 tabular-nums" dir="ltr">
                    {pkFormatDA(cartSubtotal)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setDirectOrderItem(null);
                    setCartOpen(false);
                    setOrderConfirmed(null);
                    setCheckoutOpen(true);
                  }}
                  className="w-full h-12 rounded-full pk-btn-rose text-sm font-semibold"
                >
                  {labels.proceedCod}
                </button>
              </div>
            )}
          </aside>
        </div>
      )}

      {checkoutOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => {
              setDirectOrderItem(null);
              setCheckoutOpen(false);
            }}
            className="absolute inset-0 bg-black/55"
          />
          <div className="relative bg-white rounded-3xl border pk-border w-full max-w-lg max-h-[92vh] overflow-y-auto p-6 sm:p-7">
            {orderConfirmed ? (
              <div className="text-center space-y-4 py-6">
                <div className="w-14 h-14 rounded-full pk-bg-blush pk-text-rose flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold">{labels.orderSuccessTitle}</h3>
                <p className="text-xs pk-text-muted">
                  {labels.orderNumberLabel}{" "}
                  <strong className="pk-font-en text-neutral-950" dir="ltr">
                    {orderConfirmed.orderNumber}
                  </strong>
                </p>
                <div className="rounded-2xl pk-bg-blush border pk-border p-4 text-xs text-start space-y-1.5">
                  <p>
                    {labels.orderCustomerLabel} <strong>{orderConfirmed.customer}</strong>
                  </p>
                  <p>
                    {labels.orderWilayaLabel} <strong>{orderConfirmed.wilaya}</strong>
                  </p>
                  <p>
                    {labels.orderMethodLabel}{" "}
                    <strong>
                      {orderConfirmed.deliveryType === "domicile"
                        ? labels.domicileTitle
                        : labels.stopDeskTitle}
                    </strong>
                  </p>
                  <p>
                    {labels.orderTotalLabel}{" "}
                    <strong className="pk-font-en pk-text-rose tabular-nums" dir="ltr">
                      {pkFormatDA(orderConfirmed.total)}
                    </strong>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (directOrderItem) {
                      setDirectOrderItem(null);
                    } else {
                      setCart([]);
                    }
                    setCheckoutOpen(false);
                  }}
                  className="px-8 h-11 rounded-full pk-btn-ink text-xs font-semibold"
                >
                  {labels.backToShop}
                </button>
              </div>
            ) : (
              <form onSubmit={handleCheckoutSubmit} className="space-y-4">
                <div className="flex items-center justify-between border-b pk-border pb-3">
                  <h3 className="text-base font-bold">{labels.checkoutTitle}</h3>
                  <button
                    type="button"
                    aria-label={labels.closeAria}
                    onClick={() => {
                      setDirectOrderItem(null);
                      setCheckoutOpen(false);
                    }}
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
                      className="w-full h-11 px-3 rounded-xl border pk-border text-xs outline-none pk-focus-rose"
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
                      className="w-full h-11 px-3 rounded-xl border pk-border text-xs pk-font-en outline-none pk-focus-rose"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium">{labels.wilayaLabel}</label>
                  <select
                    value={wilayaCode}
                    onChange={(e) => setWilayaCode(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl border pk-border text-xs bg-white outline-none pk-focus-rose"
                  >
                    {wilayaOptions.map((w) => (
                      <option key={w.code} value={w.code}>
                        {pxWilayaOptionLabel(w, isRTL ? "rtl" : "ltr")}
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
                    className="w-full h-11 px-3 rounded-xl border pk-border text-xs outline-none pk-focus-rose"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setDeliveryType("domicile")}
                    className={
                      deliveryType === "domicile"
                        ? "p-3 rounded-2xl border text-start text-xs transition-all pk-delivery-active"
                        : "p-3 rounded-2xl border text-start text-xs transition-all pk-border"
                    }
                  >
                    <p className="font-bold">{labels.domicileTitle}</p>
                    <p className="pk-font-en text-[11px] pk-text-muted mt-0.5 tabular-nums" dir="ltr">
                      {pkFeeLabel(domicileFeeDzd)}
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeliveryType("stopdesk")}
                    className={
                      deliveryType === "stopdesk"
                        ? "p-3 rounded-2xl border text-start text-xs transition-all pk-delivery-active"
                        : "p-3 rounded-2xl border text-start text-xs transition-all pk-border"
                    }
                  >
                    <p className="font-bold">{labels.stopDeskTitle}</p>
                    <p className="pk-font-en text-[11px] pk-text-muted mt-0.5 tabular-nums" dir="ltr">
                      {pkFeeLabel(stopDeskFeeDzd)}
                    </p>
                  </button>
                </div>

                <div className="rounded-2xl pk-bg-blush border pk-border p-4 space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span>
                      {labels.itemsCountLabel} ({checkoutCount})
                    </span>
                    <span className="pk-font-en tabular-nums" dir="ltr">
                      {pkFormatDA(checkoutSubtotal)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>{labels.shippingLabel}</span>
                    <span className="pk-font-en tabular-nums" dir="ltr">
                      {shippingFee === 0 ? labels.freeLabel : pkFormatDA(shippingFee)}
                    </span>
                  </div>
                  <div className="flex justify-between font-bold text-sm pt-2 border-t pk-border">
                    <span>{labels.totalFinalLabel}</span>
                    <span className="pk-font-en pk-text-rose tabular-nums" dir="ltr">
                      {pkFormatDA(orderTotal)}
                    </span>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full h-12 rounded-full pk-btn-rose text-sm font-semibold flex items-center justify-center gap-2"
                >
                  <Check className="w-4 h-4" />
                  <span>{labels.confirmOrderBtn}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      <div className="fixed bottom-5 start-5 z-40">
        {aiOpen ? (
          <div className="w-[320px] sm:w-[350px] h-[420px] rounded-3xl bg-white border pk-border shadow-2xl flex flex-col overflow-hidden">
            <div className="pk-bg-rose p-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4" />
                <div>
                  <p className="text-xs font-bold">{labels.aiName}</p>
                  <p className="text-[10px] text-white/80">{labels.aiSubtitle}</p>
                </div>
              </div>
              <button type="button" aria-label={labels.closeAria} onClick={() => setAiOpen(false)}>
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-3.5 space-y-3 pk-bg-blush-soft">
              {aiMessages.map((msg, idx) => (
                <div
                  key={idx}
                  className={
                    msg.role === "user"
                      ? "flex flex-col items-start"
                      : "flex flex-col items-end"
                  }
                >
                  <div className={pkMsgBubbleClass(msg.role)}>
                    {msg.text}
                  </div>
                  {msg.recIds && (
                    <div className="flex flex-col gap-1.5 mt-2 w-[85%]">
                      {msg.recIds.map((rid) => {
                        const prod = PK_PRODUCTS.find((p) => p.id === rid);
                        if (!prod) return null;
                        return (
                          <button
                            key={rid}
                            type="button"
                            onClick={() => addToCart(prod, 1)}
                            className="bg-white border pk-border rounded-xl p-2 flex items-center justify-between text-start pk-hover-border-rose transition-colors gap-2"
                          >
                            <div className="min-w-0">
                              <p className="pk-font-en text-[10px] font-bold pk-text-rose">
                                {prod.brand}
                              </p>
                              <p className="text-[11px] truncate">
                                {labels.products[prod.id]?.title ?? prod.brand}
                              </p>
                            </div>
                            <span className="text-[10px] font-semibold pk-bg-blush pk-text-rose px-2 py-1 rounded-full shrink-0">
                              {labels.aiQuickAdd}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="p-2.5 border-t pk-border bg-white space-y-2">
              <div className="flex gap-1.5 overflow-x-auto pk-no-scrollbar">
                {labels.aiPrompts.map((qp) => (
                  <button
                    key={qp}
                    type="button"
                    onClick={() => handleAiPrompt(qp)}
                    className="px-2.5 py-1.5 rounded-full pk-bg-blush border pk-border text-[10px] whitespace-nowrap pk-hover-border-rose"
                  >
                    {qp}
                  </button>
                ))}
              </div>
              <form
                onSubmit={(e: React.SyntheticEvent<HTMLFormElement>) => {
                  e.preventDefault();
                  handleAiPrompt(aiInput);
                }}
                className="flex items-center gap-2"
              >
                <input
                  type="text"
                  value={aiInput}
                  onChange={(e) => setAiInput(e.target.value)}
                  placeholder={labels.aiPlaceholder}
                  className="flex-1 h-10 px-3 rounded-full pk-bg-blush border pk-border text-xs outline-none pk-focus-rose"
                />
                <button
                  type="submit"
                  aria-label={labels.aiName}
                  className="w-10 h-10 rounded-full pk-btn-rose flex items-center justify-center shrink-0"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setAiOpen(true)}
            className="h-12 px-4 rounded-full pk-btn-rose shadow-xl flex items-center gap-2 text-xs font-semibold"
          >
            <MessageCircle className="w-4 h-4" />
            <span>{labels.aiName}</span>
          </button>
        )}
      </div>
    </div>
  );
}
