import { useState } from "react";
import { TrendingUp, AlertTriangle, Calculator, CheckCircle2, Sliders } from "lucide-react";
import { Card, Field, Input } from "@/components/ui";
import { useT } from "@/i18n/react";

export function ProfitSimulatorTab() {
  const t = useT("analytics");
  const common = useT("common");

  // State inputs
  const [sellingPrice, setSellingPrice] = useState("4500");
  const [purchasePrice, setPurchasePrice] = useState("1800");
  const [packagingCost, setPackagingCost] = useState("150");
  const [estimatedCpa, setEstimatedCpa] = useState("700");
  const [confirmationRate, setConfirmationRate] = useState("80");
  const [deliveryRate, setDeliveryRate] = useState("75");
  const [returnFee, setReturnFee] = useState("400");
  const [targetOrders, setTargetOrders] = useState("100");

  // Calculations
  const ordersNum = Math.max(1, Number(targetOrders) || 0);
  const sellNum = Math.max(0, Number(sellingPrice) || 0);
  const buyNum = Math.max(0, Number(purchasePrice) || 0);
  const packNum = Math.max(0, Number(packagingCost) || 0);
  const cpaNum = Math.max(0, Number(estimatedCpa) || 0);
  const confirmPct = Math.min(100, Math.max(0, Number(confirmationRate) || 0));
  const deliverPct = Math.min(100, Math.max(0, Number(deliveryRate) || 0));
  const returnFeeNum = Math.max(0, Number(returnFee) || 0);

  const confirmedOrders = Math.round(ordersNum * (confirmPct / 100));
  const deliveredOrders = Math.round(confirmedOrders * (deliverPct / 100));
  const returnedOrders = confirmedOrders - deliveredOrders;

  const totalAdSpend = ordersNum * cpaNum;
  const grossRevenue = deliveredOrders * sellNum;
  const totalCogs = deliveredOrders * buyNum;
  const totalPackaging = confirmedOrders * packNum;
  const totalReturnLoss = returnedOrders * returnFeeNum;

  const totalCosts = totalCogs + totalPackaging + totalReturnLoss + totalAdSpend;
  const netProfit = grossRevenue - totalCosts;
  const netProfitPerDelivered = deliveredOrders > 0 ? Math.round(netProfit / deliveredOrders) : 0;
  const netMarginPercent = grossRevenue > 0 ? Math.round((netProfit / grossRevenue) * 1000) / 10 : 0;

  // Break-even CPA calculation:
  // Net Profit = 0 => TotalAdSpend = Revenue - COGS - Packaging - ReturnLoss
  // Orders * BreakEvenCPA = Revenue - COGS - Packaging - ReturnLoss
  const grossMarginBeforeAds = grossRevenue - (totalCogs + totalPackaging + totalReturnLoss);
  const breakEvenCpa = ordersNum > 0 ? Math.max(0, Math.round(grossMarginBeforeAds / ordersNum)) : 0;

  const isProfitable = netProfit >= 0;
  const isHealthyMargin = cpaNum <= breakEvenCpa * 0.7;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Simulator Inputs (Left) */}
      <div className="space-y-6 lg:col-span-7">
        <Card
          title={t("profit.sim_title")}
          help={t("profit.sim_desc")}
        >
          <div className="space-y-5">
            {/* Price & Cost */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Field label={t("profit.sim_selling_price")}>
                <div className="relative">
                  <Input
                    type="number"
                    inputMode="decimal"
                    value={sellingPrice}
                    onChange={(e) => setSellingPrice(e.currentTarget.value)}
                    min={0}
                    className="pe-16"
                  />
                  <span className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                    {common("currency.symbol")}
                  </span>
                </div>
              </Field>

              <Field label={t("profit.sim_purchase_price")}>
                <div className="relative">
                  <Input
                    type="number"
                    inputMode="decimal"
                    value={purchasePrice}
                    onChange={(e) => setPurchasePrice(e.currentTarget.value)}
                    min={0}
                    className="pe-16"
                  />
                  <span className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                    {common("currency.symbol")}
                  </span>
                </div>
              </Field>

              <Field label={t("profit.sim_packaging_cost")}>
                <div className="relative">
                  <Input
                    type="number"
                    inputMode="decimal"
                    value={packagingCost}
                    onChange={(e) => setPackagingCost(e.currentTarget.value)}
                    min={0}
                    className="pe-16"
                  />
                  <span className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                    {common("currency.symbol")}
                  </span>
                </div>
              </Field>
            </div>

            {/* Ads & Shipping */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label={t("profit.sim_estimated_cpa")}>
                <div className="relative">
                  <Input
                    type="number"
                    inputMode="decimal"
                    value={estimatedCpa}
                    onChange={(e) => setEstimatedCpa(e.currentTarget.value)}
                    min={0}
                    className="pe-16"
                  />
                  <span className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                    {common("currency.symbol")}
                  </span>
                </div>
              </Field>

              <Field label={t("profit.sim_return_fee")}>
                <div className="relative">
                  <Input
                    type="number"
                    inputMode="decimal"
                    value={returnFee}
                    onChange={(e) => setReturnFee(e.currentTarget.value)}
                    min={0}
                    className="pe-16"
                  />
                  <span className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                    {common("currency.symbol")}
                  </span>
                </div>
              </Field>
            </div>

            {/* Conversion Rates & Order Volume */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Field label={t("profit.sim_confirmation_rate")}>
                <Input
                  type="number"
                  inputMode="numeric"
                  value={confirmationRate}
                  onChange={(e) => setConfirmationRate(e.currentTarget.value)}
                  min={1}
                  max={100}
                />
              </Field>

              <Field label={t("profit.sim_delivery_rate")}>
                <Input
                  type="number"
                  inputMode="numeric"
                  value={deliveryRate}
                  onChange={(e) => setDeliveryRate(e.currentTarget.value)}
                  min={1}
                  max={100}
                />
              </Field>

              <Field label={t("profit.sim_target_orders")}>
                <Input
                  type="number"
                  inputMode="numeric"
                  value={targetOrders}
                  onChange={(e) => setTargetOrders(e.currentTarget.value)}
                  min={1}
                />
              </Field>
            </div>
          </div>
        </Card>
      </div>

      {/* Simulator Results & Break-even (Right) */}
      <div className="space-y-6 lg:col-span-5">
        <div className="rounded-xl border border-border/80 bg-card p-6 shadow-xs">
          <div className="flex items-center gap-2 border-b border-border/60 pb-4">
            <Calculator className="h-5 w-5 text-primary" />
            <h3 className="font-bold text-foreground">
              {t("profit.sim_title")}
            </h3>
          </div>

          {/* Break-even CPA Highlight */}
          <div className="mt-5 rounded-lg border border-primary/20 bg-primary/5 p-4 text-center">
            <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {t("profit.sim_output_breakeven_cpa")}
            </div>
            <div className="mt-2 text-3xl font-extrabold text-primary">
              {breakEvenCpa.toLocaleString()} {common("currency.symbol")}
            </div>
            <div className="mt-1 text-xs text-muted-foreground">
              {t("profit.kpi_gross_revenue_hint")}
            </div>
          </div>

          {/* Status Badge */}
          <div className="mt-4">
            {isHealthyMargin ? (
              <div className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs font-medium text-emerald-800 dark:text-emerald-300">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <span>{t("profit.sim_safe_badge")}</span>
              </div>
            ) : isProfitable ? (
              <div className="flex items-center gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs font-medium text-amber-800 dark:text-amber-300">
                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                <span>{t("profit.sim_safe_badge")}</span>
              </div>
            ) : (
              <div className="flex items-center gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-xs font-medium text-rose-800 dark:text-rose-300">
                <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
                <span>{t("profit.sim_danger_badge")}</span>
              </div>
            )}
          </div>

          {/* Detailed Outcomes */}
          <div className="mt-6 space-y-3 divide-y divide-border/50 text-sm">
            <div className="flex justify-between pt-2">
              <span className="text-muted-foreground">{t("profit.sim_output_net_per_delivered")}:</span>
              <span className={`font-bold ${isProfitable ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`}>
                {isProfitable ? "+" : ""}{netProfitPerDelivered.toLocaleString()} {common("currency.symbol")}
              </span>
            </div>

            <div className="flex justify-between pt-2">
              <span className="text-muted-foreground">{t("profit.sim_output_total_profit")} ({ordersNum} {t("profit.sim_target_orders")}):</span>
              <span className={`text-base font-extrabold ${isProfitable ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`}>
                {isProfitable ? "+" : ""}{netProfit.toLocaleString()} {common("currency.symbol")}
              </span>
            </div>

            <div className="flex justify-between pt-2">
              <span className="text-muted-foreground">{t("profit.kpi_net_margin")}:</span>
              <span className="font-semibold text-foreground">{netMarginPercent}%</span>
            </div>

            <div className="flex justify-between pt-2 text-xs text-muted-foreground">
              <span>{deliveredOrders} {t("profit.delivered_orders_count")} / {returnedOrders} {t("profit.returned_orders_count")}</span>
              <span>{t("profit.kpi_ad_spend")}: {totalAdSpend.toLocaleString()} {common("currency.symbol")}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
