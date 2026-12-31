import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Trash2,
  User,
  X,
} from "lucide-react";
import {
  DMB_GIFT_WRAP_USD,
  DMB_LABELS,
  DMB_MASK_LAYERS,
  DMB_NAV_LINKS,
  DMB_PRODUCTS,
  DMB_SLOTS,
  DMB_SVG_BERRY_BODY,
  DMB_SVG_BERRY_CAP,
  DMB_SVG_BERRY_SHEEN,
  DMB_SVG_BLUSH,
  DMB_SVG_BLUSH_DEEP,
  DMB_SVG_BORDER,
  DMB_SVG_BRISTLE,
  DMB_SVG_BRISTLE_STROKE,
  DMB_SVG_CAP,
  DMB_SVG_CAP_STROKE,
  DMB_SVG_CREAM,
  DMB_SVG_CREAM_BORDER,
  DMB_SVG_CREAM_TOP,
  DMB_SVG_FERRULE,
  DMB_SVG_FONT,
  DMB_SVG_GRAY_SOFT,
  DMB_SVG_HIGHLIGHT,
  DMB_SVG_INK,
  DMB_SVG_MASK,
  DMB_SVG_MASK_STROKE,
  DMB_SVG_PINK_SOFT,
  DMB_SVG_ROSE_DARK,
  DMB_SVG_ROT_DOMIYE,
  DMB_SVG_ROT_ELLIPSE,
  DMB_SVG_ROT_FOUND,
  DMB_SVG_ROT_PEPTIDE,
  DMB_SVG_ROT_SMOOCHIE,
  DMB_SVG_SEAL,
  DMB_SVG_SEAL_SUB,
  DMB_SVG_SHEEN,
  DMB_SVG_STONE,
  DMB_SVG_TF_BLENDER_BOX,
  DMB_SVG_TF_BLENDER_SPONGE,
  DMB_SVG_TF_FOUNDATION,
  DMB_SVG_TF_GLOSS_TUBE,
  DMB_SVG_TF_GLOSS_WAND,
  DMB_SVG_TF_SEAL,
  DMB_SVG_WAND,
  DMB_SVG_WHITE,
  DMB_USD_TO_DZD,
  dmbBagHeading,
  dmbBoxCountLabel,
  dmbBoxSavingBadge,
  dmbBoxStatusText,
  dmbCtaIncomplete,
  dmbCtaReady,
  dmbCustomBoxTitle,
  dmbCustomerLine,
  dmbDeliveryLabel,
  dmbDestLine,
  dmbDotClass,
  dmbFormatDzd,
  dmbFormatMoney,
  dmbGetWilayas,
  dmbGiftWrapCostText,
  dmbInBoxText,
  dmbIsValidDzPhone,
  dmbLayerTransform,
  dmbLoadCart,
  dmbMinusText,
  dmbModeClass,
  dmbNavClass,
  dmbOrderRef,
  dmbProgressStyle,
  dmbQuotedMessage,
  dmbRefText,
  dmbSaveCart,
  dmbSavingRowLabel,
  dmbWilayaLabel,
  type DmbBoxCartItem,
  type DmbConfirmedOrder,
  type DmbCurrency,
  type DmbDeliveryMode,
  type DmbIllustration,
} from "@/theme/showcases/domiye-box-data";
import "@/theme/styles/domiye-box.css";

interface ProductIllustrationProps {
  type: DmbIllustration;
  className?: string;
}

function ProductIllustration({
  type,
  className = "w-full h-full",
}: ProductIllustrationProps) {
  switch (type) {
    case "blender":
      return (
        <svg viewBox="0 0 220 180" className={className} fill="none">
          <ellipse cx="116" cy="148" rx="68" ry="8" fill={DMB_SVG_INK} fillOpacity="0.06" />
          <g transform={DMB_SVG_TF_BLENDER_BOX}>
            <rect x="0" y="0" width="66" height="96" rx="4" fill={DMB_SVG_CREAM} stroke={DMB_SVG_CREAM_BORDER} strokeWidth="1.2" />
            <rect x="0" y="0" width="66" height="14" rx="4" fill={DMB_SVG_CREAM_TOP} />
            <text
              x="33"
              y="62"
              textAnchor="middle"
              fontSize="11"
              fontWeight="800"
              letterSpacing="1.8"
              fill={DMB_SVG_ROSE_DARK}
              transform={DMB_SVG_ROT_SMOOCHIE}
              fontFamily={DMB_SVG_FONT}
            >
              SMOOCHIE
            </text>
          </g>
          <g transform={DMB_SVG_TF_BLENDER_SPONGE}>
            <path d="M34 14 C16 40, 2 68, 4 92 C6 112, 22 118, 36 118 C52 118, 66 110, 68 90 C70 66, 52 38, 34 14 Z" fill={DMB_SVG_BLUSH} />
            <path d="M34 14 C22 36, 12 64, 14 90 C15 104, 24 114, 34 117 C20 115, 6 105, 4 92 C2 68, 16 40, 34 14 Z" fill={DMB_SVG_BLUSH_DEEP} fillOpacity="0.45" />
            <ellipse cx="46" cy="70" rx="8" ry="18" transform={DMB_SVG_ROT_ELLIPSE} fill={DMB_SVG_HIGHLIGHT} fillOpacity="0.55" />
          </g>
        </svg>
      );

    case "brush":
      return (
        <svg viewBox="0 0 220 180" className={className} fill="none">
          <ellipse cx="110" cy="154" rx="34" ry="6" fill={DMB_SVG_INK} fillOpacity="0.06" />
          <g transform={DMB_SVG_TF_SEAL}>
            <circle cx="0" cy="0" r="24" fill={DMB_SVG_SEAL} />
            <circle cx="0" cy="0" r="20" stroke={DMB_SVG_WHITE} strokeOpacity="0.5" strokeWidth="1" strokeDasharray="2 2" />
            <text x="0" y="-4" textAnchor="middle" fontSize="6" fontWeight="700" fill={DMB_SVG_WHITE} fontFamily={DMB_SVG_FONT}>
              cosmetic
            </text>
            <text x="0" y="5" textAnchor="middle" fontSize="7" fontWeight="800" fill={DMB_SVG_WHITE} fontFamily={DMB_SVG_FONT}>
              times
            </text>
            <text x="0" y="13" textAnchor="middle" fontSize="4.5" fontWeight="600" fill={DMB_SVG_SEAL_SUB} fontFamily={DMB_SVG_FONT}>
              WINNER
            </text>
          </g>
          <path d="M84 44 C84 24, 136 24, 136 44 C136 52, 130 58, 124 62 L96 62 C90 58, 84 52, 84 44 Z" fill={DMB_SVG_BRISTLE} stroke={DMB_SVG_BRISTLE_STROKE} strokeWidth="1" />
          <path d="M94 32 C98 42, 98 52, 98 62" stroke={DMB_SVG_BRISTLE_STROKE} strokeWidth="1" />
          <path d="M110 29 L110 62" stroke={DMB_SVG_BRISTLE_STROKE} strokeWidth="1" />
          <path d="M126 32 C122 42, 122 52, 122 62" stroke={DMB_SVG_BRISTLE_STROKE} strokeWidth="1" />
          <rect x="94" y="60" width="32" height="24" rx="2" fill={DMB_SVG_FERRULE} />
          <path d="M96 84 L124 84 L120 148 Q110 154 100 148 Z" fill={DMB_SVG_BLUSH} />
          <rect x="102" y="84" width="5" height="64" fill={DMB_SVG_SHEEN} fillOpacity="0.45" />
          <text
            x="111"
            y="122"
            textAnchor="middle"
            fontSize="6.5"
            fontWeight="700"
            letterSpacing="1.6"
            fill={DMB_SVG_WHITE}
            transform={DMB_SVG_ROT_DOMIYE}
            fontFamily={DMB_SVG_FONT}
          >
            DOMIYE
          </text>
        </svg>
      );

    case "gloss":
      return (
        <svg viewBox="0 0 220 180" className={className} fill="none">
          <ellipse cx="110" cy="152" rx="48" ry="6" fill={DMB_SVG_INK} fillOpacity="0.06" />
          <g transform={DMB_SVG_TF_GLOSS_TUBE}>
            <rect x="0" y="0" width="32" height="86" rx="6" fill={DMB_SVG_WHITE} stroke={DMB_SVG_BORDER} strokeWidth="1.2" />
            <rect x="3" y="18" width="26" height="62" rx="4" fill={DMB_SVG_PINK_SOFT} />
            <rect x="3" y="34" width="26" height="46" rx="3" fill={DMB_SVG_BLUSH} fillOpacity="0.7" />
            <rect x="6" y="2" width="20" height="10" rx="2" fill={DMB_SVG_GRAY_SOFT} />
            <rect x="8" y="22" width="4" height="54" rx="2" fill={DMB_SVG_WHITE} fillOpacity="0.65" />
          </g>
          <g transform={DMB_SVG_TF_GLOSS_WAND}>
            <rect x="4" y="0" width="16" height="36" rx="3" fill={DMB_SVG_STONE} stroke={DMB_SVG_BORDER} strokeWidth="1" />
            <line x1="12" y1="36" x2="12" y2="104" stroke={DMB_SVG_WAND} strokeWidth="3" />
            <path d="M8 104 L16 104 L15 118 Q12 122 9 118 Z" fill={DMB_SVG_BLUSH} />
          </g>
        </svg>
      );

    case "mask":
      return (
        <svg viewBox="0 0 220 180" className={className} fill="none">
          <ellipse cx="110" cy="154" rx="66" ry="6" fill={DMB_SVG_INK} fillOpacity="0.06" />
          {DMB_MASK_LAYERS.map((s, i) => (
            <g key={i} transform={dmbLayerTransform(s.x, s.y)} opacity={s.opacity}>
              <rect x="0" y="0" width="66" height="108" rx="4" fill={DMB_SVG_MASK} stroke={DMB_SVG_MASK_STROKE} strokeWidth="1" />
              <line x1="0" y1="10" x2="66" y2="10" stroke={DMB_SVG_WHITE} strokeOpacity="0.55" strokeWidth="1" strokeDasharray="3 2" />
              <rect x="10" y="24" width="46" height="68" rx="2" fill={DMB_SVG_WHITE} fillOpacity="0.28" />
              <text
                x="33"
                y="62"
                textAnchor="middle"
                fontSize="8.5"
                fontWeight="800"
                letterSpacing="1.6"
                fill={DMB_SVG_WHITE}
                transform={DMB_SVG_ROT_SMOOCHIE}
                fontFamily={DMB_SVG_FONT}
              >
                SMOOCHIE
              </text>
            </g>
          ))}
        </svg>
      );

    case "serum":
      return (
        <svg viewBox="0 0 220 180" className={className} fill="none">
          <ellipse cx="110" cy="152" rx="40" ry="6" fill={DMB_SVG_INK} fillOpacity="0.06" />
          <rect x="86" y="24" width="48" height="24" rx="4" fill={DMB_SVG_CAP} stroke={DMB_SVG_CAP_STROKE} strokeWidth="1" />
          <rect x="92" y="28" width="12" height="16" rx="2" fill={DMB_SVG_WHITE} fillOpacity="0.7" />
          <rect x="78" y="48" width="64" height="98" rx="10" fill={DMB_SVG_BLUSH} />
          <rect x="78" y="48" width="64" height="98" rx="10" fill={DMB_SVG_WHITE} fillOpacity="0.16" />
          <rect x="86" y="56" width="12" height="82" rx="6" fill={DMB_SVG_WHITE} fillOpacity="0.32" />
          <text
            x="110"
            y="102"
            textAnchor="middle"
            fontSize="8.5"
            fontWeight="800"
            letterSpacing="2"
            fill={DMB_SVG_WHITE}
            transform={DMB_SVG_ROT_PEPTIDE}
            fontFamily={DMB_SVG_FONT}
          >
            PEPTIDE
          </text>
        </svg>
      );

    case "foundation":
    default:
      return (
        <svg viewBox="0 0 220 180" className={className} fill="none">
          <ellipse cx="110" cy="152" rx="42" ry="6" fill={DMB_SVG_INK} fillOpacity="0.06" />
          <g transform={DMB_SVG_TF_FOUNDATION}>
            <rect x="14" y="0" width="32" height="24" rx="4" fill={DMB_SVG_BERRY_CAP} />
            <rect x="0" y="24" width="60" height="98" rx="12" fill={DMB_SVG_BERRY_BODY} />
            <rect x="8" y="32" width="10" height="82" rx="5" fill={DMB_SVG_BERRY_SHEEN} fillOpacity="0.38" />
            <rect x="20" y="48" width="20" height="52" rx="2" fill={DMB_SVG_WHITE} fillOpacity="0.15" />
            <text
              x="30"
              y="76"
              textAnchor="middle"
              fontSize="8"
              fontWeight="800"
              letterSpacing="1.8"
              fill={DMB_SVG_WHITE}
              transform={DMB_SVG_ROT_FOUND}
              fontFamily={DMB_SVG_FONT}
            >
              DOMIYE
            </text>
          </g>
        </svg>
      );
  }
}

export default function DomiyeBoxShowcase() {
  const wilayas = useMemo(() => dmbGetWilayas(), []);

  const [currency, setCurrency] = useState<DmbCurrency>("USD");
  const [activeNav, setActiveNav] = useState("Shop All");
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [boxItems, setBoxItems] = useState<string[]>([]);
  const [giftWrap, setGiftWrap] = useState(false);
  const [addGiftMessage, setAddGiftMessage] = useState(false);
  const [giftMessage, setGiftMessage] = useState("");
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [bagOpen, setBagOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [orderConfirmed, setOrderConfirmed] = useState<DmbConfirmedOrder | null>(null);

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [wilayaCode, setWilayaCode] = useState("16");
  const [commune, setCommune] = useState("");
  const [deliveryMode, setDeliveryMode] = useState<DmbDeliveryMode>("domicile");
  const [address, setAddress] = useState("");
  const [formError, setFormError] = useState("");

  const [cart, setCart] = useState<DmbBoxCartItem[]>(() => dmbLoadCart());
  useEffect(() => {
    dmbSaveCart(cart);
  }, [cart]);

  const selectedWilaya = useMemo(
    () => wilayas.find((w) => w.code === wilayaCode) ?? wilayas[0],
    [wilayas, wilayaCode],
  );

  useEffect(() => {
    setCommune(selectedWilaya?.communes?.[0] ?? "");
  }, [selectedWilaya]);

  const visibleProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return DMB_PRODUCTS;
    return DMB_PRODUCTS.filter((p) => p.title.toLowerCase().includes(q));
  }, [searchQuery]);

  const boxCount = boxItems.length;
  const getQtyInBox = (productId: string) =>
    boxItems.filter((id) => id === productId).length;
  const addOneToBox = (productId: string) =>
    setBoxItems((prev) => (prev.length >= 6 ? prev : [...prev, productId]));
  const removeOneFromBox = (productId: string) => {
    setBoxItems((prev) => {
      const idx = prev.lastIndexOf(productId);
      if (idx === -1) return prev;
      const next = [...prev];
      next.splice(idx, 1);
      return next;
    });
  };
  const removeSlotAt = (slotIdx: number) =>
    setBoxItems((prev) => prev.filter((_, i) => i !== slotIdx));

  const completeItForMe = () => {
    const ids = DMB_PRODUCTS.map((p) => p.id);
    setBoxItems((prev) => {
      const next = [...prev];
      let i = 0;
      while (next.length < 6) {
        next.push(ids[i % ids.length]);
        i += 1;
      }
      return next;
    });
  };

  const pickRoundBox = () =>
    setBoxItems([
      "smoochie-blender",
      "volume-lip-gloss",
      "color-changing-foundation",
    ]);

  const clearBox = () => setBoxItems([]);

  const boxSubtotalUsd = useMemo(
    () =>
      boxItems.reduce((sum, id) => {
        const p = DMB_PRODUCTS.find((item) => item.id === id);
        return sum + (p ? p.priceUsd : 0);
      }, 0),
    [boxItems],
  );

  const discountRate = boxCount >= 4 ? 0.15 : boxCount === 3 ? 0.1 : 0;
  const boxSavingUsd = boxSubtotalUsd * discountRate;
  const giftWrapCostUsd = giftWrap ? DMB_GIFT_WRAP_USD : 0;
  const boxTotalUsd = boxSubtotalUsd - boxSavingUsd + giftWrapCostUsd;
  const progressPercent = Math.min(100, (boxCount / 6) * 100);

  const handleAddBoxToBag = () => {
    if (boxCount < 3) return;
    const itemTitles = boxItems
      .map((id) => DMB_PRODUCTS.find((p) => p.id === id)?.title)
      .filter(Boolean);

    const newBox: DmbBoxCartItem = {
      id: `box-${Date.now()}`,
      title: dmbCustomBoxTitle(boxCount),
      summary: itemTitles.join(", "),
      discountPct: Math.round(discountRate * 100),
      giftWrap,
      giftMessage: addGiftMessage ? giftMessage.trim() : "",
      unitPriceUsd: boxTotalUsd,
      qty: 1,
    };

    setCart((prev) => [newBox, ...prev]);
    setBagOpen(true);
  };

  const bagCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.qty, 0),
    [cart],
  );
  const bagSubtotalUsd = useMemo(
    () => cart.reduce((sum, item) => sum + item.unitPriceUsd * item.qty, 0),
    [cart],
  );
  const bagSubtotalDzd = Math.round(bagSubtotalUsd * DMB_USD_TO_DZD);
  const shippingFeeDzd =
    cart.length === 0
      ? 0
      : deliveryMode === "stop_desk"
        ? selectedWilaya.stopDeskFee
        : selectedWilaya.domicileFee;
  const grandTotalDzd = bagSubtotalDzd + shippingFeeDzd;

  const updateCartQty = (id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.id === id ? { ...item, qty: item.qty + delta } : item,
        )
        .filter((item) => item.qty > 0),
    );
  };

  const handleSubscribe = (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail("");
  };

  const handleCodCheckout = (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError("");
    if (!fullName.trim()) {
      setFormError(DMB_LABELS.errName);
      return;
    }
    if (!dmbIsValidDzPhone(phone)) {
      setFormError(DMB_LABELS.errPhone);
      return;
    }
    if (deliveryMode === "domicile" && !address.trim()) {
      setFormError(DMB_LABELS.errAddress);
      return;
    }

    setOrderConfirmed({
      ref: dmbOrderRef(),
      customerName: fullName.trim(),
      phone: phone.trim(),
      wilaya: dmbWilayaLabel(selectedWilaya),
      commune,
      deliveryMode,
      shippingFeeDzd,
      totalDzd: grandTotalDzd,
    });
    setCart([]);
  };

  return (
    <div
      data-theme-binding="theme-14"
      className="dmb-shell min-h-screen w-full p-3 sm:p-6 md:p-8 flex justify-center overflow-x-hidden"
    >
      <div className="dmb-window w-full max-w-[1280px] overflow-hidden flex flex-col">
        <header className="dmb-header sticky top-0 z-30 backdrop-blur-sm px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setActiveNav("Shop All")}
            className="dmb-serif text-2xl italic font-bold tracking-tight min-h-[44px] hover:opacity-75 transition-opacity"
          >
            {DMB_LABELS.brand}
          </button>

          <nav className="hidden md:flex items-center gap-7 text-xs font-medium">
            {DMB_NAV_LINKS.map((link) => (
              <button
                key={link}
                type="button"
                onClick={() => setActiveNav(link)}
                className={dmbNavClass(activeNav === link)}
              >
                {link}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            {searchOpen && (
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={DMB_LABELS.searchPlaceholder}
                autoFocus
                className="dmb-input w-28 sm:w-44 text-xs rounded-full px-3 py-1.5 focus:outline-none"
              />
            )}

            <button
              type="button"
              onClick={() => setSearchOpen((o) => !o)}
              className="dmb-icon-btn w-9 h-9 flex items-center justify-center rounded-full transition-colors"
              aria-label={DMB_LABELS.searchAria}
            >
              <Search className="w-4 h-4" />
            </button>

            <button
              type="button"
              dir="ltr"
              onClick={() => setCurrency((c) => (c === "USD" ? "DZD" : "USD"))}
              className="dmb-chip px-2.5 min-h-[34px] rounded-full text-[10px] font-bold tracking-wide transition-colors tabular-nums"
            >
              {currency}
            </button>

            <button
              type="button"
              onClick={() => {
                setOrderConfirmed(null);
                setCheckoutOpen(true);
              }}
              className="dmb-icon-btn w-9 h-9 flex items-center justify-center rounded-full transition-colors"
              aria-label={DMB_LABELS.accountAria}
            >
              <User className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setBagOpen(true)}
              className="dmb-icon-btn relative w-9 h-9 flex items-center justify-center rounded-full transition-colors"
              aria-label={DMB_LABELS.bagAria}
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="dmb-badge absolute -top-0.5 -end-0.5 min-w-[16px] h-4 px-1 rounded-full text-[9px] font-bold flex items-center justify-center tabular-nums">
                {bagCount}
              </span>
            </button>
          </div>
        </header>

        <main className="px-5 sm:px-8 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <section className="lg:col-span-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-6">
              {visibleProducts.map((product) => {
                const qty = getQtyInBox(product.id);
                const boxFull = boxCount >= 6;

                return (
                  <article key={product.id} className="flex flex-col">
                    <div className="dmb-surface relative aspect-[4/4.3] rounded-lg overflow-hidden mb-3 flex items-center justify-center p-3 group">
                      <ProductIllustration
                        type={product.illustration}
                        className="w-full h-full transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>

                    <div className="flex-1 mb-3 space-y-1">
                      <h3 className="text-[12px] font-medium leading-snug line-clamp-2 min-h-[32px]">
                        {product.title}
                      </h3>
                      <div className="flex items-center gap-2 text-[11px] tabular-nums">
                        <span dir="ltr" className="font-semibold">
                          {dmbFormatMoney(product.priceUsd, currency)}
                        </span>
                        <span dir="ltr" className="dmb-muted line-through">
                          {dmbFormatMoney(product.compareUsd, currency)}
                        </span>
                      </div>
                    </div>

                    {qty === 0 ? (
                      <button
                        type="button"
                        disabled={boxFull}
                        onClick={() => addOneToBox(product.id)}
                        className="dmb-btn-add-outline w-full min-h-[40px] text-[10px] font-bold tracking-widest uppercase transition-colors disabled:opacity-40"
                      >
                        {DMB_LABELS.addBtn}
                      </button>
                    ) : (
                      <div className="dmb-stepper w-full min-h-[40px] flex items-center justify-between px-2.5 text-[11px] font-semibold">
                        <button
                          type="button"
                          onClick={() => removeOneFromBox(product.id)}
                          className="dmb-stepper-btn w-7 h-7 flex items-center justify-center rounded transition-colors"
                          aria-label={product.title}
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span>{dmbInBoxText(qty)}</span>
                        <button
                          type="button"
                          disabled={boxFull}
                          onClick={() => addOneToBox(product.id)}
                          className="dmb-stepper-btn w-7 h-7 flex items-center justify-center rounded transition-colors disabled:opacity-35"
                          aria-label={product.title}
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </section>

          <aside className="dmb-sidebar lg:col-span-4 lg:sticky lg:top-24 rounded-xl p-5 space-y-5">
            <div className="flex items-baseline justify-between">
              <h2 className="text-base font-medium">{DMB_LABELS.yourBoxTitle}</h2>
              <span className="dmb-muted text-xs font-medium tabular-nums">
                {dmbBoxCountLabel(boxCount)}
              </span>
            </div>

            <div className="space-y-2.5">
              <p className="text-[11px] font-medium">{dmbBoxStatusText(boxCount)}</p>

              <div className="relative pt-1 pb-4">
                <div className="dmb-progress-track w-full h-1 rounded-full overflow-hidden">
                  <div
                    className="dmb-progress-fill h-full transition-all duration-500 ease-out"
                    style={dmbProgressStyle(progressPercent)}
                  />
                </div>

                <div className="absolute top-0 left-1/2 -translate-x-1/2 flex flex-col items-center">
                  <span className={dmbDotClass(boxCount >= 3)} />
                  <span className="dmb-muted text-[9px] font-semibold mt-1">
                    {DMB_LABELS.milestone10}
                  </span>
                </div>

                <div className="absolute top-0 left-[66.66%] -translate-x-1/2 flex flex-col items-center">
                  <span className={dmbDotClass(boxCount >= 4)} />
                  <span className="dmb-muted text-[9px] font-semibold mt-1">
                    {DMB_LABELS.milestone15}
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              {DMB_SLOTS.map((slotIdx) => {
                const productId = boxItems[slotIdx];
                const product = productId
                  ? DMB_PRODUCTS.find((p) => p.id === productId)
                  : null;

                return product ? (
                  <div
                    key={`${productId}-${slotIdx}`}
                    className="dmb-slot-filled relative aspect-square rounded-lg p-1.5 flex items-center justify-center"
                  >
                    <ProductIllustration
                      type={product.illustration}
                      className="w-full h-full"
                    />
                    <button
                      type="button"
                      onClick={() => removeSlotAt(slotIdx)}
                      className="dmb-slot-rm absolute -top-1.5 -end-1.5 w-6 h-6 rounded-full flex items-center justify-center transition-colors shadow-sm"
                      aria-label={product.title}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ) : (
                  <div
                    key={`empty-${slotIdx}`}
                    className="dmb-slot-empty aspect-square rounded-lg flex items-center justify-center text-[11px] font-medium"
                  >
                    {slotIdx + 1}
                  </div>
                );
              })}
            </div>

            <div className="dmb-border dmb-muted flex items-center justify-between gap-2 text-[9px] font-bold tracking-wider uppercase border-y py-3">
              <button
                type="button"
                onClick={completeItForMe}
                className="dmb-quick-link transition-colors"
              >
                {DMB_LABELS.completeForMe}
              </button>
              <button
                type="button"
                onClick={pickRoundBox}
                className="dmb-quick-link transition-colors"
              >
                {DMB_LABELS.roundBox}
              </button>
              <button
                type="button"
                onClick={clearBox}
                className="dmb-quick-link transition-colors"
              >
                {DMB_LABELS.clear}
              </button>
            </div>

            <div className="space-y-2.5 text-xs">
              <label className="flex items-center gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={giftWrap}
                  onChange={(e) => setGiftWrap(e.target.checked)}
                  className="dmb-checkbox w-3.5 h-3.5 rounded"
                />
                <span>
                  {DMB_LABELS.giftWrap}{" "}
                  <span dir="ltr" className="dmb-muted tabular-nums">
                    {dmbGiftWrapCostText(
                      dmbFormatMoney(DMB_GIFT_WRAP_USD, currency),
                    )}
                  </span>
                </span>
              </label>

              <label className="flex items-center gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={addGiftMessage}
                  onChange={(e) => setAddGiftMessage(e.target.checked)}
                  className="dmb-checkbox w-3.5 h-3.5 rounded"
                />
                <span>{DMB_LABELS.addGiftMsg}</span>
              </label>

              {addGiftMessage && (
                <textarea
                  value={giftMessage}
                  onChange={(e) => setGiftMessage(e.target.value)}
                  rows={3}
                  placeholder={DMB_LABELS.giftMsgPlaceholder}
                  className="dmb-input-mid w-full rounded-md px-3 py-2 text-xs focus:outline-none resize-none"
                />
              )}
            </div>

            <div className="dmb-border border-t pt-4 space-y-1.5 text-xs tabular-nums">
              <div className="dmb-muted flex justify-between">
                <span>{DMB_LABELS.subtotal}</span>
                <span dir="ltr">{dmbFormatMoney(boxSubtotalUsd, currency)}</span>
              </div>

              {discountRate > 0 && (
                <div className="dmb-ok flex justify-between font-medium">
                  <span>{dmbSavingRowLabel(Math.round(discountRate * 100))}</span>
                  <span dir="ltr">
                    {dmbMinusText(dmbFormatMoney(boxSavingUsd, currency))}
                  </span>
                </div>
              )}

              {giftWrap && (
                <div className="dmb-muted flex justify-between">
                  <span>{DMB_LABELS.giftWrapRow}</span>
                  <span dir="ltr">
                    {dmbFormatMoney(DMB_GIFT_WRAP_USD, currency)}
                  </span>
                </div>
              )}

              <div className="flex justify-between text-sm font-bold pt-2">
                <span>{DMB_LABELS.total}</span>
                <span dir="ltr">{dmbFormatMoney(boxTotalUsd, currency)}</span>
              </div>
            </div>

            <div className="space-y-2">
              {boxCount < 3 ? (
                <button
                  type="button"
                  disabled
                  className="dmb-btn-disabled w-full h-11 rounded-md text-[10px] font-bold tracking-widest uppercase cursor-not-allowed"
                >
                  {dmbCtaIncomplete(3 - boxCount)}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleAddBoxToBag}
                  className="dmb-btn-primary w-full h-11 rounded-md text-[10px] font-bold tracking-widest uppercase transition-colors"
                >
                  {dmbCtaReady(dmbFormatMoney(boxTotalUsd, currency))}
                </button>
              )}

              <p className="dmb-muted text-[10px] text-center">
                {DMB_LABELS.savingsNote}
              </p>
            </div>
          </aside>
        </main>

        <footer className="dmb-border border-t px-5 sm:px-8 py-8 mt-4 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-medium">{DMB_LABELS.emailTitle}</h3>
              <p className="dmb-muted text-xs mt-0.5">{DMB_LABELS.emailSub}</p>
            </div>

            <form
              onSubmit={handleSubscribe}
              className="dmb-newsletter flex items-center rounded-full px-4 py-2 w-full md:w-96 transition-colors"
            >
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={
                  subscribed ? DMB_LABELS.emailDone : DMB_LABELS.emailPlaceholder
                }
                className="flex-1 text-xs bg-transparent focus:outline-none"
              />
              <button
                type="submit"
                className="hover:translate-x-0.5 transition-transform"
                aria-label={DMB_LABELS.subscribeAria}
              >
                {subscribed ? (
                  <Check className="dmb-ok w-4 h-4" />
                ) : (
                  <ArrowRight className="w-4 h-4" />
                )}
              </button>
            </form>
          </div>

          <div className="dmb-border-soft dmb-muted flex flex-wrap items-center justify-between gap-4 pt-4 border-t text-[11px]">
            <p>{DMB_LABELS.copyright}</p>
            <div className="flex items-center gap-5">
              <button type="button" className="dmb-quick-link">
                {DMB_LABELS.terms}
              </button>
              <button type="button" className="dmb-quick-link">
                {DMB_LABELS.privacy}
              </button>
            </div>
          </div>
        </footer>
      </div>

      {bagOpen && (
        <div className="dmb-overlay-40 fixed inset-0 z-50 backdrop-blur-[2px] flex justify-end">
          <div className="dmb-window w-full max-w-md h-full rounded-none p-6 flex flex-col justify-between shadow-2xl">
            <div className="space-y-4 overflow-y-auto">
              <div className="dmb-border flex items-center justify-between border-b pb-4">
                <h2 className="text-base font-semibold flex items-center gap-2">
                  <ShoppingBag className="w-4 h-4" />
                  <span>{dmbBagHeading(bagCount)}</span>
                </h2>
                <button
                  type="button"
                  aria-label={DMB_LABELS.closeAria}
                  onClick={() => setBagOpen(false)}
                  className="dmb-icon-btn w-9 h-9 flex items-center justify-center rounded-full"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {cart.length === 0 ? (
                <p className="dmb-muted text-xs text-center py-16">
                  {DMB_LABELS.bagEmpty}
                </p>
              ) : (
                cart.map((item) => (
                  <div
                    key={item.id}
                    className="dmb-card rounded-xl p-3.5 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="text-xs font-bold">{item.title}</h4>
                        <p className="dmb-muted text-[11px] leading-relaxed mt-0.5">
                          {item.summary}
                        </p>
                      </div>
                      <button
                        type="button"
                        aria-label={DMB_LABELS.closeAria}
                        onClick={() => updateCartQty(item.id, -item.qty)}
                        className="dmb-subtle p-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-1.5 text-[10px]">
                      {item.discountPct > 0 && (
                        <span className="dmb-ok-pill px-2 py-0.5 rounded-full font-semibold">
                          {dmbBoxSavingBadge(item.discountPct)}
                        </span>
                      )}
                      {item.giftWrap && (
                        <span className="dmb-pink-pill px-2 py-0.5 rounded-full font-semibold">
                          {DMB_LABELS.giftWrapIncluded}
                        </span>
                      )}
                    </div>

                    {item.giftMessage && (
                      <p className="dmb-surface dmb-muted text-[11px] italic rounded px-2.5 py-1.5">
                        {dmbQuotedMessage(item.giftMessage)}
                      </p>
                    )}

                    <div className="flex items-center justify-between pt-1">
                      <div className="dmb-border flex items-center gap-2 border rounded-full px-2 py-0.5">
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.id, -1)}
                          className="w-7 h-7 flex items-center justify-center"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-xs font-semibold w-4 text-center tabular-nums">
                          {item.qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.id, 1)}
                          className="w-7 h-7 flex items-center justify-center"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      <span dir="ltr" className="text-xs font-bold tabular-nums">
                        {dmbFormatMoney(item.unitPriceUsd * item.qty, currency)}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="dmb-border border-t pt-4 space-y-3">
              <div className="flex justify-between text-sm font-bold">
                <span>{DMB_LABELS.subtotal}</span>
                <span dir="ltr" className="tabular-nums">
                  {dmbFormatMoney(bagSubtotalUsd, currency)}
                </span>
              </div>
              <button
                type="button"
                disabled={cart.length === 0}
                onClick={() => {
                  setBagOpen(false);
                  setOrderConfirmed(null);
                  setCheckoutOpen(true);
                }}
                className="dmb-btn-primary w-full min-h-[48px] rounded-md text-xs font-bold tracking-widest uppercase transition-colors disabled:opacity-40"
              >
                {DMB_LABELS.proceedCheckout}
              </button>
            </div>
          </div>
        </div>
      )}

      {checkoutOpen && (
        <div className="dmb-overlay-50 fixed inset-0 z-50 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="dmb-card w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-2xl p-6 shadow-2xl space-y-4">
            <div className="dmb-border flex items-start justify-between border-b pb-3">
              <div>
                <h2 className="text-base font-bold">{DMB_LABELS.codTitle}</h2>
                <p className="dmb-muted text-[11px]">{DMB_LABELS.codSubtitle}</p>
              </div>
              <button
                type="button"
                aria-label={DMB_LABELS.closeAria}
                onClick={() => {
                  setCheckoutOpen(false);
                  setOrderConfirmed(null);
                }}
                className="dmb-icon-btn w-9 h-9 flex items-center justify-center rounded-full"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {orderConfirmed ? (
              <div className="py-6 space-y-4 text-center">
                <CheckCircle2 className="dmb-ok w-12 h-12 mx-auto" />
                <div>
                  <h3 className="text-lg font-bold">
                    {DMB_LABELS.orderConfirmed}
                  </h3>
                  <p dir="ltr" className="dmb-berry-text text-xs font-semibold mt-0.5 tabular-nums">
                    {dmbRefText(orderConfirmed.ref)}
                  </p>
                </div>
                <div className="dmb-surface rounded-xl p-4 text-xs space-y-1.5 text-start">
                  <p>
                    <strong>{DMB_LABELS.customerLabel}:</strong>{" "}
                    {dmbCustomerLine(
                      orderConfirmed.customerName,
                      orderConfirmed.phone,
                    )}
                  </p>
                  <p>
                    <strong>{DMB_LABELS.destinationLabel}:</strong>{" "}
                    {dmbDestLine(orderConfirmed.wilaya, orderConfirmed.commune)}
                  </p>
                  <p>
                    <strong>
                      {dmbDeliveryLabel(orderConfirmed.deliveryMode)}
                    </strong>{" "}
                    <span dir="ltr" className="tabular-nums">
                      {dmbFormatDzd(orderConfirmed.shippingFeeDzd)}
                    </span>
                  </p>
                  <p className="dmb-border text-sm font-bold pt-2 border-t">
                    <span>{DMB_LABELS.totalCod}: </span>
                    <span dir="ltr" className="tabular-nums">
                      {dmbFormatDzd(orderConfirmed.totalDzd)}
                    </span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setCheckoutOpen(false);
                    setOrderConfirmed(null);
                  }}
                  className="dmb-btn-primary min-h-[44px] px-6 rounded-md text-xs font-bold uppercase tracking-wider"
                >
                  {DMB_LABELS.continueShopping}
                </button>
              </div>
            ) : (
              <form onSubmit={handleCodCheckout} className="space-y-3 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={DMB_LABELS.fullNamePlaceholder}
                    className="dmb-input w-full min-h-[44px] px-3 rounded-lg focus:outline-none"
                  />
                  <input
                    required
                    dir="ltr"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder={DMB_LABELS.phonePlaceholder}
                    className="dmb-input w-full min-h-[44px] px-3 rounded-lg focus:outline-none tabular-nums"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <select
                    value={wilayaCode}
                    onChange={(e) => setWilayaCode(e.target.value)}
                    className="dmb-input w-full min-h-[44px] px-3 rounded-lg focus:outline-none"
                  >
                    {wilayas.map((w) => (
                      <option key={w.code} value={w.code}>
                        {dmbWilayaLabel(w)}
                      </option>
                    ))}
                  </select>

                  <select
                    value={commune}
                    onChange={(e) => setCommune(e.target.value)}
                    className="dmb-input w-full min-h-[44px] px-3 rounded-lg focus:outline-none"
                  >
                    {(selectedWilaya?.communes ?? []).map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setDeliveryMode("domicile")}
                    className={`${dmbModeClass(deliveryMode === "domicile")} min-h-[48px] p-3 rounded-lg border text-start transition-colors`}
                  >
                    <div>{DMB_LABELS.domicile}</div>
                    <div dir="ltr" className="dmb-muted text-[11px] tabular-nums">
                      {dmbFormatDzd(selectedWilaya.domicileFee)}
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeliveryMode("stop_desk")}
                    className={`${dmbModeClass(deliveryMode === "stop_desk")} min-h-[48px] p-3 rounded-lg border text-start transition-colors`}
                  >
                    <div>{DMB_LABELS.stopDesk}</div>
                    <div dir="ltr" className="dmb-muted text-[11px] tabular-nums">
                      {dmbFormatDzd(selectedWilaya.stopDeskFee)}
                    </div>
                  </button>
                </div>

                {deliveryMode === "domicile" && (
                  <input
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder={DMB_LABELS.addressPlaceholder}
                    className="dmb-input w-full min-h-[44px] px-3 rounded-lg focus:outline-none"
                  />
                )}

                {formError && <p className="dmb-danger font-medium">{formError}</p>}

                <div className="dmb-surface rounded-xl p-3.5 space-y-1.5 tabular-nums">
                  <div className="dmb-muted flex justify-between">
                    <span>{DMB_LABELS.itemsSubtotal}</span>
                    <span dir="ltr">{dmbFormatDzd(bagSubtotalDzd)}</span>
                  </div>
                  <div className="dmb-muted flex justify-between">
                    <span>{DMB_LABELS.deliverySingleFee}</span>
                    <span dir="ltr">{dmbFormatDzd(shippingFeeDzd)}</span>
                  </div>
                  <div className="dmb-border flex justify-between font-bold text-sm pt-1.5 border-t">
                    <span>{DMB_LABELS.totalCod}</span>
                    <span dir="ltr">{dmbFormatDzd(grandTotalDzd)}</span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={cart.length === 0}
                  className="dmb-btn-primary w-full min-h-[48px] rounded-md text-xs font-bold tracking-widest uppercase transition-colors disabled:opacity-40"
                >
                  {DMB_LABELS.confirmCod}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
