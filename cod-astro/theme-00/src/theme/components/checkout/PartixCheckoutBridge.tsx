import React, { useEffect, useState } from "react";
import PartixCheckoutSection from "./PartixCheckoutSection";
import type {
  CheckoutOrderItem,
  CheckoutOrderPayload,
  Locale,
  WilayaOption,
} from "@/theme/showcases/checkout-types";
import type { ThemeCheckoutBinding } from "@/theme/showcases/registry-34";

export interface PartixOpenCheckoutDetail {
  items: CheckoutOrderItem[];
  onSubmitted?: (payload: CheckoutOrderPayload) => void;
}

export interface PartixCheckoutBridgeProps {
  binding: ThemeCheckoutBinding;
  tenantSlug: string;
  wilayas: WilayaOption[];
  heroVideoUrl?: string;
  checkoutHref: string;
}

declare global {
  interface Window {
    __PARTIX_CHECKOUT_CONTRACT__?: {
      binding: ThemeCheckoutBinding;
      tenantSlug: string;
      wilayasCount: number;
      checkoutHref: string;
      open: (detail: PartixOpenCheckoutDetail) => void;
    };
  }
}

export const PartixCheckoutBridge: React.FC<PartixCheckoutBridgeProps> = ({
  binding,
  tenantSlug,
  wilayas,
  heroVideoUrl,
  checkoutHref,
}) => {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<CheckoutOrderItem[]>([]);
  const [callback, setCallback] = useState<
    ((payload: CheckoutOrderPayload) => void) | null
  >(null);

  useEffect(() => {
    const handleOpen = (ev: Event) => {
      const custom = ev as CustomEvent<PartixOpenCheckoutDetail>;
      const nextItems = Array.isArray(custom.detail?.items)
        ? custom.detail.items
        : [];
      setItems(nextItems);
      setCallback(() => custom.detail?.onSubmitted ?? null);
      setOpen(true);
    };

    window.__PARTIX_CHECKOUT_CONTRACT__ = {
      binding,
      tenantSlug,
      wilayasCount: wilayas.length,
      checkoutHref,
      open: (detail) => {
        window.dispatchEvent(
          new CustomEvent<PartixOpenCheckoutDetail>("partix:open-checkout", {
            detail,
          }),
        );
      },
    };

    window.addEventListener("partix:open-checkout", handleOpen);
    return () => {
      window.removeEventListener("partix:open-checkout", handleOpen);
    };
  }, [binding, tenantSlug, wilayas.length, checkoutHref]);

  const handleSubmitOrder = async (payload: CheckoutOrderPayload) => {
    if (callback) {
      callback(payload);
    }
    window.dispatchEvent(
      new CustomEvent<CheckoutOrderPayload>("partix:checkout-submitted", {
        detail: payload,
      }),
    );
  };

  return (
    <div
      data-partix-checkout-theme={binding.id}
      data-partix-checkout-locale={binding.locale as Locale}
      data-partix-checkout-dir={binding.dir}
      data-partix-wilayas-count={String(wilayas.length)}
    >
      {open && (
        <div
          className="px-co-shell fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div
            onClick={() => setOpen(false)}
            className="px-co-backdrop fixed inset-0 backdrop-blur-sm"
          />
          <div className="relative z-10 w-full max-w-lg max-h-[92vh] overflow-y-auto">
            <PartixCheckoutSection
              themeId={binding.id}
              tenantSlug={tenantSlug}
              wilayas={wilayas}
              cartItems={items}
              locale={binding.locale}
              dir={binding.dir}
              heroVideoUrl={heroVideoUrl}
              onSubmitOrder={handleSubmitOrder}
              onClose={() => setOpen(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default PartixCheckoutBridge;
