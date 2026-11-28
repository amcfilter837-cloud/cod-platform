import { useState, useId } from "react";
import { Dialog, Field, Input, Button, Select } from "@/components/ui";
import { useT } from "@/i18n/react";
import type { AdSpendPlatform } from "../types";
import { createAdSpend } from "../api";

interface ProductOption {
  id: string;
  name: string;
}

interface AddAdSpendModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  products: ProductOption[];
}

export function AddAdSpendModal({ open, onClose, onSuccess, products }: AddAdSpendModalProps) {
  const t = useT("analytics");
  const common = useT("common");

  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [platform, setPlatform] = useState<AdSpendPlatform>("facebook");
  const [productId, setProductId] = useState<string>("");
  const [currencyMode, setCurrencyMode] = useState<"DZD" | "USD">("DZD");
  const [amountDzd, setAmountDzd] = useState("");
  const [amountUsd, setAmountUsd] = useState("");
  const [exchangeRate, setExchangeRate] = useState("240");
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const finalAmountDzd =
    currencyMode === "USD"
      ? Math.round((Number(amountUsd) || 0) * (Number(exchangeRate) || 240))
      : Math.round(Number(amountDzd) || 0);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!date) return;
    if (finalAmountDzd <= 0) {
      setError(t("profit.ad_amount_dzd"));
      return;
    }

    try {
      setBusy(true);
      setError(null);
      await createAdSpend({
        date,
        platform,
        productId: productId || null,
        amountDzd: finalAmountDzd,
        notes: notes.trim() || null,
      });
      onSuccess();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : t("profit.ad_save_error"));
    } finally {
      setBusy(false);
    }
  };

  const platformSelectId = useId();
  const productSelectId = useId();

  return (
    <Dialog open={open} onClose={onClose} title={t("profit.ad_spend_modal_title")}>
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-md border border-rose-500/20 bg-rose-500/10 p-3 text-xs text-rose-600 dark:text-rose-400">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {/* Platform */}
          <Field label={t("profit.ad_platform")}>
            <Select
              id={platformSelectId}
              value={platform}
              onChange={(e) => setPlatform(e.target.value as AdSpendPlatform)}
              disabled={busy}
            >
              <option value="facebook">{t("profit.ad_platform_facebook")}</option>
              <option value="tiktok">{t("profit.ad_platform_tiktok")}</option>
              <option value="instagram">{t("profit.ad_platform_instagram")}</option>
              <option value="google">{t("profit.ad_platform_google")}</option>
              <option value="other">{t("profit.ad_platform_custom")}</option>
            </Select>
          </Field>

          {/* Date */}
          <Field label={t("profit.ad_date")}>
            <Input
              type="date"
              value={date}
              onChange={(e) => setDate(e.currentTarget.value)}
              disabled={busy}
              required
            />
          </Field>
        </div>

        {/* Product selector */}
        <Field label={t("profit.ad_product")}>
          <Select
            id={productSelectId}
            value={productId}
            onChange={(e) => setProductId(e.target.value)}
            disabled={busy}
          >
            <option value="">{t("profit.ad_product_all")}</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </Select>
        </Field>

        {/* Currency mode toggle */}
        <div className="flex rounded-lg border border-border p-1 bg-muted/30">
          <button
            type="button"
            onClick={() => setCurrencyMode("DZD")}
            className={`flex-1 rounded-md py-1.5 text-xs font-medium transition-colors ${
              currencyMode === "DZD"
                ? "bg-card text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {t("profit.ad_currency_dzd")}
          </button>
          <button
            type="button"
            onClick={() => setCurrencyMode("USD")}
            className={`flex-1 rounded-md py-1.5 text-xs font-medium transition-colors ${
              currencyMode === "USD"
                ? "bg-card text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {t("profit.ad_currency_usd")}
          </button>
        </div>

        {/* Amount inputs */}
        {currencyMode === "DZD" ? (
          <Field label={t("profit.ad_amount_dzd")}>
            <div className="relative">
              <Input
                type="number"
                inputMode="decimal"
                value={amountDzd}
                onChange={(e) => setAmountDzd(e.currentTarget.value)}
                min={0}
                className="pe-16"
                disabled={busy}
                required
              />
              <span className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                {common("currency.symbol")}
              </span>
            </div>
          </Field>
        ) : (
          <div className="space-y-3">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field label={t("profit.ad_amount_usd")}>
                <div className="relative">
                  <Input
                    type="number"
                    inputMode="decimal"
                    value={amountUsd}
                    onChange={(e) => setAmountUsd(e.currentTarget.value)}
                    min={0}
                    className="pe-12"
                    disabled={busy}
                    required
                  />
                  <span className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                    $
                  </span>
                </div>
              </Field>

              <Field label={t("profit.ad_exchange_rate")}>
                <div className="relative">
                  <Input
                    type="number"
                    inputMode="decimal"
                    value={exchangeRate}
                    onChange={(e) => setExchangeRate(e.currentTarget.value)}
                    min={1}
                    className="pe-16"
                    disabled={busy}
                  />
                  <span className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                    {common("currency.symbol")}
                  </span>
                </div>
              </Field>
            </div>

            <div className="rounded-md border border-border/60 bg-muted/30 p-2.5 text-xs text-muted-foreground">
              <span>{t("profit.ad_amount_dzd")}: </span>
              <strong className="text-foreground">
                {finalAmountDzd.toLocaleString()} {common("currency.symbol")}
              </strong>
            </div>
          </div>
        )}

        {/* Notes */}
        <Field label={t("profit.ad_notes")}>
          <Input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.currentTarget.value)}
            disabled={busy}
          />
        </Field>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 pt-3">
          <Button type="button" variant="outline" onClick={onClose} disabled={busy}>
            {t("profit.ad_cancel")}
          </Button>
          <Button type="submit" disabled={busy}>
            {t("profit.ad_save")}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
