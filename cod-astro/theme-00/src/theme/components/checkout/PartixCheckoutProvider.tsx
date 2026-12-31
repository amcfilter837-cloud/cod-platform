import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { X } from "lucide-react";
import PartixCheckoutSection from "./PartixCheckoutSection";
import {
  getProviderModalLabels,
  pxBuildCartStorageKey,
  pxGenerateOrderRef,
  pxUpsertCartItem,
  type CheckoutOrderItem,
  type CheckoutOrderPayload,
  type Locale,
  type WilayaOption,
} from "@/theme/showcases/checkout-types";
import { formatDzd, STORE_CURRENCY } from "@/theme/utils/formatDzd";
import "@/theme/styles/partix-checkout.css";

export type PartixCartItem = CheckoutOrderItem;

export interface PartixOrderResult {
  orderId: string;
  totalDzd: number;
  shippingFeeDzd: number;
}

export interface PartixCheckoutContextValue {
  themeId: string;
  tenantSlug: string;
  locale: Locale;
  currency: typeof STORE_CURRENCY;
  heroVideoUrl?: string;
  cart: PartixCartItem[];
  cartItems: PartixCartItem[];
  cartCount: number;
  subtotalDzd: number;
  directOrderItems: PartixCartItem[] | null;
  isCartOpen: boolean;
  isCheckoutOpen: boolean;
  checkoutOpen: boolean;
  setCartOpen: (open: boolean) => void;
  setCheckoutOpen: (open: boolean) => void;
  addToCart: (
    item: Omit<PartixCartItem, "qty">,
    qty?: number,
    openDrawer?: boolean,
  ) => void;
  openQuickOrder: (item: Omit<PartixCartItem, "qty">, qty?: number) => void;
  openCartCheckout: () => void;
  closeCheckout: () => void;
  updateQty: (
    productId: string,
    variant: string | undefined,
    delta: number,
  ) => void;
  removeItem: (productId: string, variant?: string) => void;
  clearCart: () => void;
}

const PartixCheckoutContext = createContext<PartixCheckoutContextValue | null>(
  null,
);

export interface PartixCheckoutProviderProps {
  children: React.ReactNode;
  themeId: string;
  tenantSlug: string;
  locale?: Locale;
  dir?: "rtl" | "ltr";
  heroVideoUrl?: string;
  wilayas: WilayaOption[];
  apiEndpoint?: string;
  onSubmitOrder?: (payload: CheckoutOrderPayload) => Promise<void>;
  onOrderSuccess?: (result: PartixOrderResult) => void;
}

export function triggerPartixQuickOrder(
  items: CheckoutOrderItem[],
  onSubmitted?: (payload: CheckoutOrderPayload) => void,
): void {
  if (typeof window === "undefined") return;
  if (window.__PARTIX_CHECKOUT_CONTRACT__?.open) {
    window.__PARTIX_CHECKOUT_CONTRACT__.open({ items, onSubmitted });
    return;
  }
  window.dispatchEvent(
    new CustomEvent("partix:open-checkout", {
      detail: { items, onSubmitted },
    }),
  );
}

export const PartixCheckoutProvider: React.FC<PartixCheckoutProviderProps> = ({
  children,
  themeId,
  tenantSlug,
  locale = "ar",
  dir,
  heroVideoUrl,
  wilayas,
  apiEndpoint,
  onSubmitOrder,
  onOrderSuccess,
}) => {
  const effectiveDir: "rtl" | "ltr" = dir ?? (locale === "ar" ? "rtl" : "ltr");
  const modalLabels = useMemo(() => getProviderModalLabels(locale), [locale]);
  const storageKey = useMemo(
    () => pxBuildCartStorageKey(tenantSlug, themeId),
    [tenantSlug, themeId],
  );

  const [cart, setCart] = useState<PartixCartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [directOrderItems, setDirectOrderItems] = useState<
    PartixCartItem[] | null
  >(null);
  const [isCartOpen, setCartOpen] = useState(false);
  const [isCheckoutOpen, setCheckoutOpen] = useState(false);
  const [lastOrder, setLastOrder] = useState<PartixOrderResult | null>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw) as unknown;
        if (Array.isArray(parsed)) {
          setCart(parsed as PartixCartItem[]);
        }
      }
    } catch {
      setCart([]);
    } finally {
      setHydrated(true);
    }
  }, [storageKey]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(cart));
    } catch {
      // ignore storage quota errors
    }
  }, [cart, hydrated, storageKey]);

  const addToCart = useCallback(
    (item: Omit<PartixCartItem, "qty">, qty = 1, openDrawer = false) => {
      setDirectOrderItems(null);
      setLastOrder(null);
      setCart((prev) => pxUpsertCartItem(prev, item, qty));
      if (openDrawer) setCartOpen(true);
    },
    [],
  );

  const openQuickOrder = useCallback(
    (item: Omit<PartixCartItem, "qty">, qty = 1) => {
      const safeQty = Math.max(1, Math.round(qty));
      const safePrice = Math.max(0, Math.round(item.unitPriceDzd));
      setDirectOrderItems([{ ...item, unitPriceDzd: safePrice, qty: safeQty }]);
      setLastOrder(null);
      setCartOpen(false);
      setCheckoutOpen(true);
    },
    [],
  );

  const openCartCheckout = useCallback(() => {
    setDirectOrderItems(null);
    setLastOrder(null);
    setCartOpen(false);
    setCheckoutOpen(true);
  }, []);

  const closeCheckout = useCallback(() => {
    setCheckoutOpen(false);
    setDirectOrderItems(null);
    setLastOrder(null);
  }, []);

  const updateQty = useCallback(
    (productId: string, variant: string | undefined, delta: number) => {
      setCart((prev) =>
        prev
          .map((x) =>
            x.productId === productId && (x.variant ?? "") === (variant ?? "")
              ? { ...x, qty: x.qty + delta }
              : x,
          )
          .filter((x) => x.qty > 0),
      );
    },
    [],
  );

  const removeItem = useCallback((productId: string, variant?: string) => {
    setCart((prev) =>
      prev.filter(
        (x) =>
          !(x.productId === productId && (x.variant ?? "") === (variant ?? "")),
      ),
    );
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const cartCount = useMemo(
    () => cart.reduce((sum, x) => sum + x.qty, 0),
    [cart],
  );

  const subtotalDzd = useMemo(
    () => cart.reduce((sum, x) => sum + x.unitPriceDzd * x.qty, 0),
    [cart],
  );

  const activeCheckoutItems = directOrderItems ?? cart;

  const handleSubmitOrder = useCallback(
    async (payload: CheckoutOrderPayload) => {
      const body: CheckoutOrderPayload = {
        ...payload,
        currency: STORE_CURRENCY,
        context: {
          ...payload.context,
          themeId,
          tenantSlug,
          locale,
          dir: effectiveDir,
          currency: STORE_CURRENCY,
          heroVideoUrl,
        },
      };

      let resolvedOrderId = pxGenerateOrderRef(themeId);

      if (onSubmitOrder) {
        await onSubmitOrder(body);
      } else if (apiEndpoint) {
        const res = await fetch(apiEndpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
        if (!res.ok) {
          throw new Error(String(res.status));
        }
        const data = (await res.json().catch(() => ({}))) as {
          orderId?: string;
        };
        if (data.orderId) {
          resolvedOrderId = data.orderId;
        }
      }

      const result: PartixOrderResult = {
        orderId: resolvedOrderId,
        totalDzd: body.totalDzd,
        shippingFeeDzd: body.shippingFeeDzd,
      };

      setLastOrder(result);
      if (!directOrderItems) {
        setCart([]);
      }
      setDirectOrderItems(null);
      onOrderSuccess?.(result);

      if (typeof window !== "undefined") {
        window.dispatchEvent(
          new CustomEvent<CheckoutOrderPayload>("partix:checkout-submitted", {
            detail: body,
          }),
        );
      }
    },
    [
      apiEndpoint,
      directOrderItems,
      effectiveDir,
      heroVideoUrl,
      locale,
      onOrderSuccess,
      onSubmitOrder,
      tenantSlug,
      themeId,
    ],
  );

  const value = useMemo<PartixCheckoutContextValue>(
    () => ({
      themeId,
      tenantSlug,
      locale,
      currency: STORE_CURRENCY,
      heroVideoUrl,
      cart,
      cartItems: cart,
      cartCount,
      subtotalDzd,
      directOrderItems,
      isCartOpen,
      isCheckoutOpen,
      checkoutOpen: isCheckoutOpen,
      setCartOpen,
      setCheckoutOpen,
      addToCart,
      openQuickOrder,
      openCartCheckout,
      closeCheckout,
      updateQty,
      removeItem,
      clearCart,
    }),
    [
      themeId,
      tenantSlug,
      locale,
      heroVideoUrl,
      cart,
      cartCount,
      subtotalDzd,
      directOrderItems,
      isCartOpen,
      isCheckoutOpen,
      addToCart,
      openQuickOrder,
      openCartCheckout,
      closeCheckout,
      updateQty,
      removeItem,
      clearCart,
    ],
  );

  return (
    <PartixCheckoutContext.Provider value={value}>
      {children}

      {isCheckoutOpen && (
        <div
          dir={effectiveDir}
          className="px-co-shell fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div
            onClick={closeCheckout}
            className="px-co-backdrop fixed inset-0 backdrop-blur-sm"
          />
          <div className="px-co-form relative z-10 w-full max-w-xl shadow-2xl space-y-4 max-h-[92vh] overflow-y-auto">
            <div className="px-co-header flex items-center justify-between gap-3">
              <h2 className="px-co-title text-base font-bold">
                {modalLabels.modalTitle}
              </h2>
              <button
                type="button"
                onClick={closeCheckout}
                aria-label={modalLabels.closeAria}
                className="px-co-close inline-flex items-center justify-center shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {lastOrder ? (
              <div className="space-y-4">
                <div className="px-co-success-box text-sm space-y-1.5">
                  <div className="font-bold">
                    {modalLabels.confirmedTitle} —{" "}
                    <span dir="ltr" className="tabular-nums">
                      {lastOrder.orderId}
                    </span>
                  </div>
                  <div>
                    {modalLabels.deliveryLabel}:{" "}
                    <span dir="ltr" className="tabular-nums">
                      {formatDzd(lastOrder.shippingFeeDzd, locale)}
                    </span>
                  </div>
                  <div className="font-bold">
                    {modalLabels.totalLabel}:{" "}
                    <span dir="ltr" className="tabular-nums">
                      {formatDzd(lastOrder.totalDzd, locale)}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={closeCheckout}
                  className="px-co-submit text-sm"
                >
                  {modalLabels.doneLabel}
                </button>
              </div>
            ) : (
              <PartixCheckoutSection
                themeId={themeId}
                tenantSlug={tenantSlug}
                wilayas={wilayas}
                cartItems={activeCheckoutItems}
                locale={locale}
                dir={effectiveDir}
                heroVideoUrl={heroVideoUrl}
                onSubmitOrder={handleSubmitOrder}
              />
            )}
          </div>
        </div>
      )}
    </PartixCheckoutContext.Provider>
  );
};

export function usePartixCheckout(): PartixCheckoutContextValue {
  const ctx = useContext(PartixCheckoutContext);
  if (!ctx) {
    return {
      themeId: "theme-00",
      tenantSlug: "",
      locale: "ar",
      currency: STORE_CURRENCY,
      cart: [],
      cartItems: [],
      cartCount: 0,
      subtotalDzd: 0,
      directOrderItems: null,
      isCartOpen: false,
      isCheckoutOpen: false,
      checkoutOpen: false,
      setCartOpen: () => {},
      setCheckoutOpen: () => {},
      addToCart: () => {},
      openQuickOrder: (item, qty = 1) =>
        triggerPartixQuickOrder([
          {
            ...item,
            unitPriceDzd: Math.max(0, Math.round(item.unitPriceDzd)),
            qty: Math.max(1, Math.round(qty)),
          },
        ]),
      openCartCheckout: () => {},
      closeCheckout: () => {},
      updateQty: () => {},
      removeItem: () => {},
      clearCart: () => {},
    };
  }
  return ctx;
}

export default PartixCheckoutProvider;
