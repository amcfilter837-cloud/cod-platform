import React, { useEffect, useState } from "react";
import {
  getActionBarLabels,
  type Locale,
} from "@/theme/showcases/checkout-types";
import "@/theme/styles/partix-checkout.css";

export interface ProductActionButtonsProps {
  locale?: Locale;
  initialQty?: number;
  maxQty?: number;
  qty?: number;
  onQtyChange?: (qty: number) => void;
  addLabel?: string;
  orderNowLabel?: string;
  accentClass?: string;
  orderNowClass?: string;
  disabled?: boolean;
  onAddToCart: (qty: number) => void;
  onOrderNow: (qty: number) => void;
}

export const ProductActionButtons: React.FC<ProductActionButtonsProps> = ({
  locale = "ar",
  initialQty = 1,
  maxQty = 99,
  qty: controlledQty,
  onQtyChange,
  addLabel,
  orderNowLabel,
  accentClass,
  orderNowClass,
  disabled = false,
  onAddToCart,
  onOrderNow,
}) => {
  const [internalQty, setInternalQty] = useState(initialQty);

  useEffect(() => {
    setInternalQty(initialQty);
  }, [initialQty]);

  const currentQty = controlledQty ?? internalQty;
  const labels = getActionBarLabels(locale);

  const updateQty = (next: number) => {
    const clamped = Math.max(1, Math.min(maxQty, next));
    if (controlledQty === undefined) {
      setInternalQty(clamped);
    }
    onQtyChange?.(clamped);
  };

  const addButtonClass = accentClass
    ? `flex-1 min-w-[132px] h-11 px-4 rounded-full text-xs sm:text-sm font-semibold transition-colors disabled:opacity-50 ${accentClass}`
    : "px-act-add flex-1 px-4 text-xs sm:text-sm font-semibold disabled:opacity-50";

  const orderButtonClass = orderNowClass
    ? `flex-1 min-w-[132px] h-11 px-4 rounded-full text-xs sm:text-sm font-semibold transition-colors disabled:opacity-50 ${orderNowClass}`
    : "px-act-order flex-1 px-4 text-xs sm:text-sm font-semibold disabled:opacity-50";

  return (
    <div className="px-act-bar flex flex-wrap items-center gap-2.5 w-full">
      <div className="px-act-stepper flex items-center justify-between px-2">
        <button
          type="button"
          onClick={() => updateQty(currentQty - 1)}
          disabled={disabled || currentQty <= 1}
          className="px-act-step-btn text-base font-medium flex items-center justify-center"
          aria-label={labels.decreaseAria}
        >
          −
        </button>
        <span
          dir="ltr"
          className="text-xs sm:text-sm font-semibold tabular-nums min-w-[20px] text-center"
        >
          {currentQty}
        </span>
        <button
          type="button"
          onClick={() => updateQty(currentQty + 1)}
          disabled={disabled || currentQty >= maxQty}
          className="px-act-step-btn text-base font-medium flex items-center justify-center"
          aria-label={labels.increaseAria}
        >
          +
        </button>
      </div>

      <button
        type="button"
        disabled={disabled}
        onClick={() => onAddToCart(currentQty)}
        className={addButtonClass}
      >
        {addLabel ?? labels.add}
      </button>

      <button
        type="button"
        disabled={disabled}
        onClick={() => onOrderNow(currentQty)}
        className={orderButtonClass}
      >
        {orderNowLabel ?? labels.orderNow}
      </button>
    </div>
  );
};

export default ProductActionButtons;
