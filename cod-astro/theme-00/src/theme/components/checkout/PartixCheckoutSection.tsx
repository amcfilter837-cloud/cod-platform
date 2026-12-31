import React, { useEffect, useMemo, useState } from "react";
import { CheckCircle2, X } from "lucide-react";
import { resolveThemeCheckoutBinding } from "@/theme/showcases/registry-34";
import {
  computeCheckoutTotals,
  formatDzd,
  getCheckoutLabels,
  pxCarrierLabel,
  pxDeliveryBtnClass,
  pxGenerateOrderRef,
  pxModeOptionText,
  pxWilayaOptionLabel,
  validateCheckoutInput,
  type CheckoutOrderItem,
  type CheckoutOrderPayload,
  type DeliveryMode,
  type Locale,
  type WilayaOption,
} from "@/theme/showcases/checkout-types";
import "@/theme/styles/partix-checkout.css";

export interface PartixCheckoutSectionProps {
  themeId: string;
  tenantSlug: string;
  wilayas: WilayaOption[];
  cartItems: CheckoutOrderItem[];
  onSubmitOrder: (payload: CheckoutOrderPayload) => Promise<void>;
  locale?: Locale;
  dir?: "rtl" | "ltr";
  heroVideoUrl?: string;
  onClose?: () => void;
}

export const PartixCheckoutSection: React.FC<PartixCheckoutSectionProps> = ({
  themeId,
  tenantSlug,
  wilayas,
  cartItems,
  onSubmitOrder,
  locale,
  dir,
  heroVideoUrl,
  onClose,
}) => {
  const binding = useMemo(
    () => resolveThemeCheckoutBinding(themeId, locale, dir),
    [themeId, locale, dir],
  );
  const labels = useMemo(() => getCheckoutLabels(binding.locale), [binding.locale]);

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [wilayaCode, setWilayaCode] = useState(wilayas[0]?.code ?? "16");
  const [commune, setCommune] = useState(wilayas[0]?.communes?.[0] ?? "");
  const [deliveryMode, setDeliveryMode] = useState<DeliveryMode>(
    binding.defaultDeliveryMode,
  );
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmedRef, setConfirmedRef] = useState<string | null>(null);

  const selectedWilaya = useMemo(
    () => wilayas.find((w) => w.code === wilayaCode) ?? wilayas[0],
    [wilayas, wilayaCode],
  );

  useEffect(() => {
    const firstCommune = selectedWilaya?.communes?.[0] ?? "";
    setCommune(firstCommune);
  }, [wilayaCode, selectedWilaya]);

  const { subtotalDzd, shippingFeeDzd, totalDzd } = useMemo(
    () => computeCheckoutTotals(cartItems, selectedWilaya, deliveryMode),
    [cartItems, selectedWilaya, deliveryMode],
  );

  const handleSubmit = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    const validation = validateCheckoutInput({
      fullName,
      phone,
      wilayaCode,
      commune,
      address,
      deliveryMode,
      requiresAddressForStopDesk: binding.requiresAddressForStopDesk,
      labels,
    });

    if (!validation.ok) {
      setError(validation.message);
      return;
    }

    const payload: CheckoutOrderPayload = {
      context: {
        themeId: binding.id,
        tenantSlug,
        locale: binding.locale,
        dir: binding.dir,
        currency: "DZD",
        heroVideoUrl,
      },
      customer: {
        fullName: fullName.trim(),
        phone: validation.cleanPhone,
        wilayaCode,
        commune,
        address: address.trim() || undefined,
        deliveryMode,
        notes: notes.trim() || undefined,
      },
      items: cartItems,
      currency: "DZD",
      subtotalDzd,
      shippingFeeDzd,
      totalDzd,
      carrier: binding.defaultCarrier,
    };

    setSubmitting(true);
    try {
      await onSubmitOrder(payload);
      setConfirmedRef(pxGenerateOrderRef(binding.id));
    } catch {
      setError(labels.errSubmit);
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedRef) {
    return (
      <div
        dir={binding.dir}
        data-theme-binding={binding.id}
        className="px-co-shell px-co-form space-y-4"
      >
        <div className="px-co-success-box flex items-start gap-3">
          <CheckCircle2 className="w-6 h-6 shrink-0 mt-0.5" />
          <div className="space-y-1 text-sm">
            <h3 className="font-bold text-base">{labels.successTitle}</h3>
            <p>
              <span>{labels.successRefLabel}: </span>
              <strong dir="ltr" className="tabular-nums">
                {confirmedRef}
              </strong>
            </p>
            <p>
              {pxWilayaOptionLabel(selectedWilaya, binding.dir)} — {commune}
            </p>
            <p>
              {deliveryMode === "stop_desk"
                ? labels.successModeStopDesk
                : labels.successModeDomicile}
            </p>
            <p>
              {labels.successCarrierLabel}: {pxCarrierLabel(binding.defaultCarrier)}
            </p>
            <p>
              <span>{labels.totalLabel}: </span>
              <strong dir="ltr" className="tabular-nums">
                {formatDzd(totalDzd, labels.currencyUnit)}
              </strong>
            </p>
          </div>
        </div>
        {onClose && (
          <button type="button" onClick={onClose} className="px-co-submit">
            {labels.successDoneLabel}
          </button>
        )}
      </div>
    );
  }

  return (
    <form
      dir={binding.dir}
      onSubmit={handleSubmit}
      data-theme-binding={binding.id}
      className="px-co-shell px-co-form space-y-4"
    >
      <div className="px-co-header flex items-start justify-between gap-3">
        <div className="space-y-1">
          <h2 className="px-co-title text-lg font-bold leading-snug">
            {labels.heading}
          </h2>
          <p className="px-co-muted text-xs">{labels.subtitle}</p>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label={labels.closeAria}
            className="px-co-close inline-flex items-center justify-center shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <label className="space-y-1 text-xs font-medium block">
          <span>{labels.fullNameLabel}</span>
          <input
            required
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder={labels.fullNamePlaceholder}
            className="px-co-input text-sm"
          />
        </label>
        <label className="space-y-1 text-xs font-medium block">
          <span>{labels.phoneLabel}</span>
          <input
            required
            type="tel"
            dir="ltr"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder={labels.phonePlaceholder}
            className="px-co-input text-sm tabular-nums"
          />
        </label>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <label className="space-y-1 text-xs font-medium block">
          <span>{labels.wilayaLabel}</span>
          <select
            value={wilayaCode}
            onChange={(e) => setWilayaCode(e.target.value)}
            className="px-co-input text-sm"
          >
            {wilayas.map((w) => (
              <option key={w.code} value={w.code}>
                {pxWilayaOptionLabel(w, binding.dir)}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-1 text-xs font-medium block">
          <span>{labels.communeLabel}</span>
          <select
            value={commune}
            onChange={(e) => setCommune(e.target.value)}
            className="px-co-input text-sm"
          >
            {(selectedWilaya?.communes ?? []).map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="space-y-1.5">
        <span className="text-xs font-medium block">{labels.deliveryModeLabel}</span>
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setDeliveryMode("domicile")}
            aria-pressed={deliveryMode === "domicile"}
            className={`${pxDeliveryBtnClass(deliveryMode === "domicile")} text-sm`}
          >
            {pxModeOptionText(
              labels.domicileLabel,
              formatDzd(selectedWilaya?.domicileFee ?? 0, labels.currencyUnit),
            )}
          </button>
          <button
            type="button"
            onClick={() => setDeliveryMode("stop_desk")}
            aria-pressed={deliveryMode === "stop_desk"}
            className={`${pxDeliveryBtnClass(deliveryMode === "stop_desk")} text-sm`}
          >
            {pxModeOptionText(
              labels.stopDeskLabel,
              formatDzd(selectedWilaya?.stopDeskFee ?? 0, labels.currencyUnit),
            )}
          </button>
        </div>
      </div>

      {(deliveryMode === "domicile" || binding.requiresAddressForStopDesk) && (
        <label className="space-y-1 text-xs font-medium block">
          <span>{labels.addressLabel}</span>
          <input
            required
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder={labels.addressPlaceholder}
            className="px-co-input text-sm"
          />
        </label>
      )}

      <label className="space-y-1 text-xs font-medium block">
        <span>{labels.notesLabel}</span>
        <input
          type="text"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder={labels.notesPlaceholder}
          className="px-co-input text-sm"
        />
      </label>

      {error && (
        <p role="alert" className="px-co-error text-xs font-medium">
          {error}
        </p>
      )}

      {cartItems.length === 0 && (
        <p className="px-co-muted text-xs">{labels.emptyCartLabel}</p>
      )}

      <div className="px-co-summary space-y-1.5 text-sm">
        <div className="flex justify-between gap-3">
          <span className="px-co-muted">{labels.subtotalLabel}</span>
          <span dir="ltr" className="tabular-nums font-medium">
            {formatDzd(subtotalDzd, labels.currencyUnit)}
          </span>
        </div>
        <div className="flex justify-between gap-3">
          <span className="px-co-muted">{labels.shippingLabel}</span>
          <span dir="ltr" className="tabular-nums font-medium">
            {formatDzd(shippingFeeDzd, labels.currencyUnit)}
          </span>
        </div>
        <p className="px-co-muted text-xs">{labels.singleFeeNote}</p>
        <div className="px-co-divider pt-2 mt-2 flex justify-between gap-3 font-bold text-base">
          <span>{labels.totalLabel}</span>
          <span dir="ltr" className="tabular-nums">
            {formatDzd(totalDzd, labels.currencyUnit)}
          </span>
        </div>
      </div>

      <button
        type="submit"
        disabled={submitting || cartItems.length === 0}
        className="px-co-submit text-sm"
      >
        {submitting ? labels.submittingLabel : labels.submitLabel}
      </button>
    </form>
  );
};

export default PartixCheckoutSection;
