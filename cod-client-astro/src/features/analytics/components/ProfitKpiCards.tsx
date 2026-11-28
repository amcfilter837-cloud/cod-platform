import { DollarSign, Package, Megaphone, TrendingUp, AlertCircle } from "lucide-react";
import { useT } from "@/i18n/react";
import type { ProfitAnalyticsResult } from "../types";

interface ProfitKpiCardsProps {
  data: ProfitAnalyticsResult | null;
  loading: boolean;
}

export function ProfitKpiCards({ data, loading }: ProfitKpiCardsProps) {
  const t = useT("analytics");
  const common = useT("common");

  if (loading || !data) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-32 animate-pulse rounded-xl border border-border/60 bg-muted/30 p-5" />
        ))}
      </div>
    );
  }

  const isProfitable = data.netProfit >= 0;

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {/* Gross Revenue */}
      <div className="flex flex-col justify-between rounded-xl border border-border/80 bg-card p-5 shadow-xs">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-muted-foreground">{t("profit.kpi_gross_revenue")}</span>
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <DollarSign className="h-4 w-4" />
          </div>
        </div>
        <div className="mt-4">
          <div className="text-2xl font-bold tracking-tight text-foreground">
            {data.grossRevenue.toLocaleString()} {common("currency.symbol")}
          </div>
          <div className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
            <span>{data.deliveredOrdersCount} {t("profit.delivered_orders_count")}</span>
          </div>
        </div>
      </div>

      {/* Total COGS & Packaging */}
      <div className="flex flex-col justify-between rounded-xl border border-border/80 bg-card p-5 shadow-xs">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-muted-foreground">{t("profit.kpi_total_cogs")}</span>
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400">
            <Package className="h-4 w-4" />
          </div>
        </div>
        <div className="mt-4">
          <div className="text-2xl font-bold tracking-tight text-foreground">
            {(data.totalCogs + data.totalPackagingCost).toLocaleString()} {common("currency.symbol")}
          </div>
          <div className="mt-1 flex items-center justify-between text-xs text-muted-foreground">
            <span>{t("profit.col_cogs")}: {data.totalCogs.toLocaleString()}</span>
            <span>{t("profit.col_packaging")}: {data.totalPackagingCost.toLocaleString()}</span>
          </div>
        </div>
      </div>

      {/* Ad Spend & Return Losses */}
      <div className="flex flex-col justify-between rounded-xl border border-border/80 bg-card p-5 shadow-xs">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-muted-foreground">{t("profit.kpi_ad_spend")}</span>
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-500/10 text-sky-600 dark:text-sky-400">
            <Megaphone className="h-4 w-4" />
          </div>
        </div>
        <div className="mt-4">
          <div className="text-2xl font-bold tracking-tight text-foreground">
            {data.totalAdSpend.toLocaleString()} {common("currency.symbol")}
          </div>
          <div className="mt-1 flex items-center justify-between text-xs text-muted-foreground">
            <span>{t("profit.kpi_return_losses")}: {data.totalReturnLosses.toLocaleString()} {common("currency.symbol")}</span>
          </div>
        </div>
      </div>

      {/* Net Profit & Margin */}
      <div
        className={`flex flex-col justify-between rounded-xl border p-5 shadow-xs ${
          isProfitable
            ? "border-emerald-500/30 bg-emerald-500/5 dark:bg-emerald-950/15"
            : "border-rose-500/30 bg-rose-500/5 dark:bg-rose-950/15"
        }`}
      >
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-muted-foreground">{t("profit.kpi_net_profit")}</span>
          <div
            className={`flex h-8 w-8 items-center justify-center rounded-lg ${
              isProfitable ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400" : "bg-rose-500/15 text-rose-600 dark:text-rose-400"
            }`}
          >
            {isProfitable ? <TrendingUp className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
          </div>
        </div>
        <div className="mt-4">
          <div
            className={`text-2xl font-extrabold tracking-tight ${
              isProfitable ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"
            }`}
          >
            {isProfitable ? "+" : ""}
            {data.netProfit.toLocaleString()} {common("currency.symbol")}
          </div>
          <div className="mt-1 flex items-center justify-between text-xs font-medium">
            <span
              className={`rounded-full px-2 py-0.5 ${
                isProfitable
                  ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                  : "bg-rose-500/15 text-rose-700 dark:text-rose-300"
              }`}
            >
              {data.netMarginPercent}% {t("profit.kpi_net_margin")}
            </span>
            <span className="text-muted-foreground">
              {t("profit.kpi_delivery_rate")}: {data.deliveryRatePercent}%
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
