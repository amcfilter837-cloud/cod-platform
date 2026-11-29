import { useState, useEffect, useCallback } from "react";
import { Calculator, BarChart3, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui";
import { RequireAuth } from "@/features/auth/components/RequireAuth";
import { useT } from "@/i18n/react";
import { listProducts } from "@/features/products/api";
import { getProfitAnalytics, listAdSpend } from "../api";
import type { AdSpendEntryItem, ProfitAnalyticsResult } from "../types";
import { ProfitKpiCards } from "./ProfitKpiCards";
import { ProfitSimulatorTab } from "./ProfitSimulatorTab";
import { RealProfitTab } from "./RealProfitTab";

type DatePreset = "today" | "7_days" | "30_days" | "this_month";

function computeDates(preset: DatePreset): { from: string; to: string } {
  const now = new Date();
  const to = now.toISOString().slice(0, 10);

  if (preset === "today") {
    return { from: to, to };
  }
  if (preset === "7_days") {
    const d = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    return { from: d.toISOString().slice(0, 10), to };
  }
  if (preset === "this_month") {
    const from = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-01`;
    return { from, to };
  }
  // 30_days default
  const d = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  return { from: d.toISOString().slice(0, 10), to };
}

function ProfitDashboardContent() {
  const t = useT("analytics");

  const [preset, setPreset] = useState<DatePreset>("30_days");
  const [activeTab, setActiveTab] = useState<"real" | "simulator">("real");
  const [selectedProductId, setSelectedProductId] = useState<string>("");

  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<ProfitAnalyticsResult | null>(null);
  const [adSpendEntries, setAdSpendEntries] = useState<AdSpendEntryItem[]>([]);
  const [products, setProducts] = useState<Array<{ id: string; name: string }>>([]);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const { from, to } = computeDates(preset);
      const [profitRes, adSpendRes] = await Promise.all([
        getProfitAnalytics({ from, to, productId: selectedProductId || undefined }),
        listAdSpend({ from, to, productId: selectedProductId || undefined }),
      ]);
      setData(profitRes);
      setAdSpendEntries(adSpendRes);
    } catch (err) {
      console.error("analytics_load_error", err);
    } finally {
      setLoading(false);
    }
  }, [preset, selectedProductId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    listProducts({ limit: 100 })
      .then((res) => {
        setProducts(res.data.map((p) => ({ id: p.id, name: p.name })));
      })
      .catch((err) => console.error("products_load_error", err));
  }, []);

  return (
    <div className="space-y-6 pb-12">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            {t("profit.title")}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {t("profit.subtitle")}
          </p>
        </div>

        {/* Date Filter Presets */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center rounded-lg border border-border bg-card p-1 shadow-2xs">
            <button
              type="button"
              onClick={() => setPreset("today")}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                preset === "today"
                  ? "bg-primary text-primary-foreground shadow-2xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {t("profit.filter_today")}
            </button>
            <button
              type="button"
              onClick={() => setPreset("7_days")}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                preset === "7_days"
                  ? "bg-primary text-primary-foreground shadow-2xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {t("profit.filter_7_days")}
            </button>
            <button
              type="button"
              onClick={() => setPreset("this_month")}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                preset === "this_month"
                  ? "bg-primary text-primary-foreground shadow-2xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {t("profit.filter_this_month")}
            </button>
            <button
              type="button"
              onClick={() => setPreset("30_days")}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                preset === "30_days"
                  ? "bg-primary text-primary-foreground shadow-2xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {t("profit.filter_30_days")}
            </button>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={loadData}
            disabled={loading}
            className="flex items-center gap-1.5"
            aria-label={t("profit.refresh")}
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            <span className="hidden sm:inline">{t("profit.refresh")}</span>
          </Button>
        </div>
      </div>

      {/* Top Polaris KPI Cards */}
      <ProfitKpiCards data={data} loading={loading} />

      {/* Navigation Tabs */}
      <div className="flex border-b border-border/80">
        <button
          type="button"
          onClick={() => setActiveTab("real")}
          className={`flex items-center gap-2 border-b-2 px-5 py-3 text-sm font-semibold transition-colors ${
            activeTab === "real"
              ? "border-primary text-primary"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          <BarChart3 className="h-4 w-4" />
          <span>{t("profit.tab_real_profit")}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("simulator")}
          className={`flex items-center gap-2 border-b-2 px-5 py-3 text-sm font-semibold transition-colors ${
            activeTab === "simulator"
              ? "border-primary text-primary"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          <Calculator className="h-4 w-4" />
          <span>{t("profit.tab_simulator")}</span>
        </button>
      </div>

      {/* Tab Contents */}
      {activeTab === "real" ? (
        <RealProfitTab
          data={data}
          adSpendEntries={adSpendEntries}
          selectedProductId={selectedProductId}
          onSelectProduct={setSelectedProductId}
          products={products}
          onRefresh={loadData}
        />
      ) : (
        <ProfitSimulatorTab />
      )}
    </div>
  );
}

export default function ProfitDashboardApp() {
  return (
    <RequireAuth>
      <ProfitDashboardContent />
    </RequireAuth>
  );
}
