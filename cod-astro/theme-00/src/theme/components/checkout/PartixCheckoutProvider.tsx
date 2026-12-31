import React, { createContext, useCallback, useContext, useMemo, useState } from "react";
import PartixCheckoutSection from "./PartixCheckoutSection";
import type {
  CheckoutOrderItem,
  CheckoutOrderPayload,
  Locale,
  WilayaOption,
} from "@/theme/showcases/checkout-types";
import "@/theme/styles/partix-checkout.css";

export interface PartixCheckoutContextValue {
  cartItems: CheckoutOrderItem[];
  directOrderItem: CheckoutOrderItem | null;
  checkoutOpen: boolean;
  addToCart: (item: CheckoutOrderItem) => void;
  openQuickOrder: (item: CheckoutOrderItem) => void;
  openCartCheckout: () => void;
  closeCheckout: () => void;
  clearCart: () => void;
}

const PartixCheckoutContext = createContext<PartixCheckoutContextValue | null>(null);

export interface PartixCheckoutProviderProps {
  themeId: string;
  tenantSlug: string;
  wilayas: WilayaOption[];
  locale?: Locale;
  dir?: "rtl" | "ltr";
  heroVideoUrl?: string;
  onSubmitOrder?: (payload: CheckoutOrderPayload) => Promise<void>;
  children: React.ReactNode;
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
  themeId,
  tenantSlug,
  wilayas,
  locale = "ar",
  dir = "rtl",
  heroVideoUrl,
  onSubmitOrder,
  children,
}) => {
  const [cartItems, setCartItems] = useState<CheckoutOrderItem[]>([]);
  const [directOrderItem, setDirectOrderItem] = useState<CheckoutOrderItem | null>(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  const addToCart = useCallback((item: CheckoutOrderItem) => {
    setCartItems((prev) => {
      const idx = prev.findIndex(
        (existing) =>
          existing.productId === item.productId &&
          existing.variant === item.variant,
      );
      if (idx === -1) return [...prev, item];
      return prev.map((existing, i) =>
        i === idx ? { ...existing, qty: existing.qty + item.qty } : existing,
      );
    });
  }, []);

  const openQuickOrder = useCallback((item: CheckoutOrderItem) => {
    setDirectOrderItem(item);
    setCheckoutOpen(true);
  }, []);

  const openCartCheckout = useCallback(() => {
    setDirectOrderItem(null);
    setCheckoutOpen(true);
  }, []);

  const closeCheckout = useCallback(() => {
    setCheckoutOpen(false);
    setDirectOrderItem(null);
  }, []);

  const clearCart = useCallback(() => {
    setCartItems([]);
  }, []);

  const activeItems = useMemo(
    () => (directOrderItem ? [directOrderItem] : cartItems),
    [directOrderItem, cartItems],
  );

  const handleSubmit = useCallback(
    async (payload: CheckoutOrderPayload) => {
      if (onSubmitOrder) {
        await onSubmitOrder(payload);
      }
      if (!directOrderItem) {
        setCartItems([]);
      }
      if (typeof window !== "undefined") {
        window.dispatchEvent(
          new CustomEvent<CheckoutOrderPayload>("partix:checkout-submitted", {
            detail: payload,
          }),
        );
      }
    },
    [onSubmitOrder, directOrderItem],
  );

  const value = useMemo<PartixCheckoutContextValue>(
    () => ({
      cartItems,
      directOrderItem,
      checkoutOpen,
      addToCart,
      openQuickOrder,
      openCartCheckout,
      closeCheckout,
      clearCart,
    }),
    [
      cartItems,
      directOrderItem,
      checkoutOpen,
      addToCart,
      openQuickOrder,
      openCartCheckout,
      closeCheckout,
      clearCart,
    ],
  );

  return (
    <PartixCheckoutContext.Provider value={value}>
      {children}
      {checkoutOpen && (
        <div
          className="px-co-shell fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div
            onClick={closeCheckout}
            className="px-co-backdrop fixed inset-0 backdrop-blur-sm"
          />
          <div className="relative z-10 w-full max-w-lg max-h-[92vh] overflow-y-auto">
            <PartixCheckoutSection
              themeId={themeId}
              tenantSlug={tenantSlug}
              wilayas={wilayas}
              cartItems={activeItems}
              locale={locale}
              dir={dir}
              heroVideoUrl={heroVideoUrl}
              onSubmitOrder={handleSubmit}
              onClose={closeCheckout}
            />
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
      cartItems: [],
      directOrderItem: null,
      checkoutOpen: false,
      addToCart: () => {},
      openQuickOrder: (item) => triggerPartixQuickOrder([item]),
      openCartCheckout: () => {},
      closeCheckout: () => {},
      clearCart: () => {},
    };
  }
  return ctx;
}

export default PartixCheckoutProvider;
