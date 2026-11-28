import { TrendingUp, AlertCircle } from "lucide-react";
import { Card, Field, Input } from "@/components/ui";
import { useT } from "@/i18n/react";

interface ProductPricingCardProps {
  price: string;
  setPrice: (val: string) => void;
  compareAtPrice: string;
  setCompareAtPrice: (val: string) => void;
  costPrice: string;
  setCostPrice: (val: string) => void;
  purchasePriceDzd?: string;
  setPurchasePriceDzd?: (val: string) => void;
  packagingCostDzd?: string;
  setPackagingCostDzd?: (val: string) => void;
  estimatedAdCostDzd?: string;
  setEstimatedAdCostDzd?: (val: string) => void;
  margin: number | null;
  hasVariantsSwitch: boolean;
  errors: Record<string, string>;
  busy: boolean;
}

export function ProductPricingCard({
  price,
  setPrice,
  compareAtPrice,
  setCompareAtPrice,
  costPrice,
  setCostPrice,
  purchasePriceDzd = "",
  setPurchasePriceDzd,
  packagingCostDzd = "",
  setPackagingCostDzd,
  estimatedAdCostDzd = "",
  setEstimatedAdCostDzd,
  margin,
  hasVariantsSwitch,
  errors,
  busy,
}: ProductPricingCardProps) {
  void margin;
  const t = useT("products");
  const common = useT("common");

  const sellingPriceNum = Number(price) || 0;
  const purchaseNum = Number(purchasePriceDzd || costPrice) || 0;
  const packagingNum = Number(packagingCostDzd) || 0;
  const adNum = Number(estimatedAdCostDzd) || 0;

  const totalUnitCost = purchaseNum + packagingNum + adNum;
  const unitNetProfit = sellingPriceNum - totalUnitCost;
  const profitMarginPercent =
    sellingPriceNum > 0 ? Math.round((unitNetProfit / sellingPriceNum) * 1000) / 10 : 0;
  const hasInputs = sellingPriceNum > 0 || totalUnitCost > 0;
  const isPositive = unitNetProfit >= 0;

  const handlePurchaseChange = (val: string) => {
    setCostPrice(val);
    setPurchasePriceDzd?.(val);
  };

  return (
    <Card
      title={t("form.section_pricing")}
      help={hasVariantsSwitch ? t("form.base_price_hint") : t("form.product_price_hint")}
    >
      <div className="space-y-6">
        {/* Basic Pricing */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label={t("form.base_price_label")} error={errors.price}>
            <div className="relative">
              <Input
                type="number"
                inputMode="decimal"
                value={price}
                onChange={(event) => setPrice(event.currentTarget.value)}
                min={0}
                className="pe-16"
                disabled={busy}
              />
              <span className="pointer-events-none absolute end-4 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                {common("currency.symbol")}
              </span>
            </div>
          </Field>
          <Field label={t("form.compare_at_price_label")}>
            <div className="relative">
              <Input
                type="number"
                inputMode="decimal"
                value={compareAtPrice}
                onChange={(event) => setCompareAtPrice(event.currentTarget.value)}
                min={0}
                className="pe-16"
                disabled={busy}
              />
              <span className="pointer-events-none absolute end-4 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                {common("currency.symbol")}
              </span>
            </div>
          </Field>
        </div>

        {/* Cost & Profit Breakdown Inputs */}
        <div className="rounded-lg border border-border/70 bg-muted/20 p-4">
          <div className="mb-3 flex items-center justify-between">
            <h4 className="text-sm font-semibold text-foreground">
              {t("form.costs_and_profit_card_title")}
            </h4>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Field label={t("form.purchase_price_label")}>
              <div className="relative">
                <Input
                  type="number"
                  inputMode="decimal"
                  value={purchasePriceDzd || costPrice}
                  onChange={(event) => handlePurchaseChange(event.currentTarget.value)}
                  min={0}
                  className="pe-16"
                  disabled={busy}
                />
                <span className="pointer-events-none absolute end-4 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                  {common("currency.symbol")}
                </span>
              </div>
            </Field>

            <Field label={t("form.packaging_cost_label")}>
              <div className="relative">
                <Input
                  type="number"
                  inputMode="decimal"
                  value={packagingCostDzd}
                  onChange={(event) => setPackagingCostDzd?.(event.currentTarget.value)}
                  min={0}
                  className="pe-16"
                  disabled={busy}
                />
                <span className="pointer-events-none absolute end-4 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                  {common("currency.symbol")}
                </span>
              </div>
            </Field>

            <Field label={t("form.estimated_ad_cost_label")}>
              <div className="relative">
                <Input
                  type="number"
                  inputMode="decimal"
                  value={estimatedAdCostDzd}
                  onChange={(event) => setEstimatedAdCostDzd?.(event.currentTarget.value)}
                  min={0}
                  className="pe-16"
                  disabled={busy}
                />
                <span className="pointer-events-none absolute end-4 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                  {common("currency.symbol")}
                </span>
              </div>
            </Field>
          </div>

          {/* Live Net Profit Calculator Badge */}
          {hasInputs && (
            <div
              className={`mt-4 flex flex-wrap items-center justify-between gap-3 rounded-md border p-3 ${
                isPositive
                  ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-950 dark:text-emerald-200"
                  : "border-rose-500/20 bg-rose-500/10 text-rose-950 dark:text-rose-200"
              }`}
            >
              <div className="flex items-center gap-2">
                {isPositive ? (
                  <TrendingUp className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <AlertCircle className="h-5 w-5 text-rose-600 dark:text-rose-400" />
                )}
                <div>
                  <span className="text-xs text-muted-foreground">
                    {t("form.net_profit_per_unit")}:
                  </span>{" "}
                  <strong className="text-sm font-bold">
                    {isPositive ? "+" : ""}
                    {unitNetProfit.toLocaleString()} {common("currency.symbol")}
                  </strong>
                  <span className="ms-2 text-xs text-muted-foreground">
                    ({profitMarginPercent}%)
                  </span>
                </div>
              </div>

              <div className="text-xs text-muted-foreground">
                <span>{t("form.total_cost_per_unit")}: </span>
                <span className="font-medium text-foreground">
                  {totalUnitCost.toLocaleString()} {common("currency.symbol")}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}
