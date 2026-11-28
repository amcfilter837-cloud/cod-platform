import { useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowDownUp,
  Box,
  ChevronDown,
  ChevronUp,
  Lock,
  PackagePlus,
  Search,
  Wallet,
} from "lucide-react";
import { RequireAuth, canScope, useIdentity } from "@/features/auth/components/RequireAuth";
import { DashboardPage } from "@/components/layout/page";
import {
  Badge,
  Button,
  Dialog,
  Field,
  Input,
  PageHeader,
  Select,
  Skeleton,
} from "@/components/ui";
import { useLocale, useT } from "@/i18n/react";
import { notify } from "@/lib/notify";
import { formatMoneyValue } from "@/features/products/model";
import { SCOPES } from "../../../../../cod-shared/rbac/scopes";
import { SECTOR_1_SIZE_PRESETS } from "../../../../../cod-shared/products/size-presets";
import {
  adjustInventoryStock,
  bulkRestockInventory,
  getInventoryOverview,
  listInventoryMovements,
  type InventoryMovementItem,
  type InventoryOverviewResponse,
  type InventoryProductItem,
} from "../api";

function formatVariations(raw: string): string {
  try {
    const obj = JSON.parse(raw) as Record<string, string>;
    return Object.values(obj).join(" / ");
  } catch {
    return raw;
  }
}

function InventoryContent() {
  const t = useT("inventory");
  const common = useT("common");
  const locale = useLocale();
  const identity = useIdentity();
  const canManage = canScope(identity, SCOPES.STOCK_MANAGE);

  const [tab, setTab] = useState<"stock" | "ledger">("stock");
  const [search, setSearch] = useState("");
  const [overview, setOverview] = useState<InventoryOverviewResponse | null>(null);
  const [movements, setMovements] = useState<InventoryMovementItem[]>([]);
  const [filter, setFilter] = useState("all");
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [adjustTarget, setAdjustTarget] = useState<{
    productId: string;
    productName: string;
    variantId: string | null;
    variantLabel: string | null;
    currentQty: number;
    currentCostDzd: number;
    sellingPriceDzd: number;
    packagingCostDzd: number;
    mode: "add" | "set";
  } | null>(null);
  const [adjustQty, setAdjustQty] = useState("10");
  const [adjustReason, setAdjustReason] = useState("");
  const [currencyMode, setCurrencyMode] = useState<"DZD" | "USD" | "EUR" | "RMB">("DZD");
  const [batchRawCost, setBatchRawCost] = useState("0");
  const [exchangeRate, setExchangeRate] = useState("245");
  const [supplierName, setSupplierName] = useState("");
  const [updateAverageCost, setUpdateAverageCost] = useState(true);
  const [saving, setSaving] = useState(false);
  const [stockFilter, setStockFilter] = useState<"all" | "in_stock" | "depleted" | "low_stock">("all");
  const [matrixTarget, setMatrixTarget] = useState<InventoryProductItem | null>(null);
  const [matrixQtys, setMatrixQtys] = useState<Record<string, string>>({});
  const [matrixCostDzd, setMatrixCostDzd] = useState("0");
  const [matrixSaving, setMatrixSaving] = useState(false);

  async function loadOverview(q = search) {
    try {
      setOverview(await getInventoryOverview(q));
    } catch {
      notify.error(t("error_load"));
    }
  }

  async function loadMovements(f = filter) {
    try {
      setMovements(await listInventoryMovements(f));
    } catch {
      notify.error(t("error_load"));
    }
  }

  useEffect(() => {
    void loadOverview("");
  }, []);

  useEffect(() => {
    if (tab === "ledger") void loadMovements(filter);
  }, [tab, filter]);

  async function handleAdjustSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!adjustTarget || saving) return;
    const qty = Number(adjustQty);
    if (!Number.isFinite(qty) || qty < 0) return;
    const batchUnitCostDzd =
      currencyMode === "DZD"
        ? Number(batchRawCost) || 0
        : Math.round((Number(batchRawCost) || 0) * (Number(exchangeRate) || 1));

    setSaving(true);
    try {
      await adjustInventoryStock({
        productId: adjustTarget.productId,
        variantId: adjustTarget.variantId,
        mode: adjustTarget.mode,
        quantity: Math.floor(qty),
        reason: adjustReason.trim() || undefined,
        ...(adjustTarget.mode === "add"
          ? {
              movementType: "supplier_restock" as const,
              batchUnitCostDzd,
              supplierName: supplierName.trim() || undefined,
              updateAverageCost,
            }
          : {}),
      });
      notify.success(t("adjust_success"));
      setAdjustTarget(null);
      setAdjustReason("");
      await loadOverview(search);
      if (tab === "ledger") await loadMovements(filter);
    } catch {
      notify.error(t("error_adjust"));
    } finally {
      setSaving(false);
    }
  }

  function statusTone(item: { availableQuantity: number; lowStockThreshold: number; trackInventory: boolean }) {
    if (!item.trackInventory) return { tone: "neutral" as const, label: t("status_untracked") };
    if (item.availableQuantity <= 0) return { tone: "critical" as const, label: t("status_out") };
    if (item.availableQuantity <= item.lowStockThreshold) return { tone: "warning" as const, label: t("status_low") };
    return { tone: "success" as const, label: t("status_ok") };
  }

  return (
    <div className="space-y-5">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-xl border border-border bg-card p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>{t("kpi.total_units")}</span>
            <Box size={15} />
          </div>
          <div className="mt-2 text-2xl font-bold tabular-nums">
            {overview ? overview.kpis.totalPhysicalUnits : "—"}
          </div>
        </div>
        <div className="rounded-xl border border-border bg-card p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>{t("kpi.stock_value")}</span>
            <Wallet size={15} />
          </div>
          <div className="mt-2 text-2xl font-bold tabular-nums">
            {overview ? formatMoneyValue(overview.kpis.totalStockValueDzd, locale) : "—"}
          </div>
        </div>
        <div className="rounded-xl border border-border bg-card p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>{t("kpi.reserved_units")}</span>
            <Lock size={15} />
          </div>
          <div className="mt-2 text-2xl font-bold tabular-nums text-amber-600">
            {overview ? overview.kpis.reservedUnits : "—"}
          </div>
        </div>
        <div className="rounded-xl border border-border bg-card p-4 shadow-2xs">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>{t("kpi.low_stock")}</span>
            <AlertTriangle size={15} />
          </div>
          <div className="mt-2 text-2xl font-bold tabular-nums text-rose-600">
            {overview ? overview.kpis.lowStockCount : "—"}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-border bg-muted/50 p-1">
          <button
            type="button"
            onClick={() => setTab("stock")}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              tab === "stock" ? "bg-card text-foreground shadow-2xs" : "text-muted-foreground"
            }`}
          >
            {t("tabs.stock")}
          </button>
          <button
            type="button"
            onClick={() => setTab("ledger")}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              tab === "ledger" ? "bg-card text-foreground shadow-2xs" : "text-muted-foreground"
            }`}
          >
            <ArrowDownUp size={13} />
            <span>{t("tabs.ledger")}</span>
          </button>
        </div>

        {tab === "stock" && (
          <div className="relative w-full sm:w-72">
            <Search size={15} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => {
                const v = e.currentTarget.value;
                setSearch(v);
                void loadOverview(v);
              }}
              placeholder={t("search_placeholder")}
              className="ps-9"
            />
          </div>
        )}
      </div>

      {tab === "stock" ? (
        overview === null ? (
          <div className="space-y-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-16 rounded-xl" />
            ))}
          </div>
        ) : overview.items.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
            {t("empty")}
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {(["all", "in_stock", "depleted", "low_stock"] as const).map((pill) => (
                <button
                  key={pill}
                  type="button"
                  onClick={() => setStockFilter(pill)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                    stockFilter === pill
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground hover:bg-muted/80"
                  }`}
                >
                  {t(`matrix.filter_${pill === "low_stock" ? "low" : pill}`)}
                </button>
              ))}
            </div>
            {overview.items
              .filter((item) => {
                if (stockFilter === "in_stock") return item.availableQuantity > 0;
                if (stockFilter === "depleted") {
                  return (
                    item.availableQuantity <= 0 ||
                    (item.depletedColors?.length ?? 0) > 0 ||
                    (item.depletedSizes?.length ?? 0) > 0
                  );
                }
                if (stockFilter === "low_stock") {
                  return item.availableQuantity > 0 && item.availableQuantity <= item.lowStockThreshold;
                }
                return true;
              })
              .map((item: InventoryProductItem) => {
              const badge = statusTone(item);
              const isOpen = Boolean(expanded[item.id]);
              return (
                <div key={item.id} className="overflow-hidden rounded-xl border border-border bg-card">
                  <div className="flex flex-wrap items-center justify-between gap-3 p-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        {item.hasVariants && (
                          <button
                            type="button"
                            onClick={() => setExpanded((p) => ({ ...p, [item.id]: !p[item.id] }))}
                            className="rounded p-1 hover:bg-muted"
                          >
                            {isOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                          </button>
                        )}
                        <span className="truncate font-semibold">{item.name}</span>
                        <Badge tone={badge.tone}>{badge.label}</Badge>
                        {item.depletedColors?.map((col) => (
                          <Badge key={col} tone="critical">
                            {t("matrix.color_depleted", { color: col })}
                          </Badge>
                        ))}
                        {item.depletedSizes?.slice(0, 2).map((lbl) => (
                          <Badge key={lbl} tone="warning">
                            {t("matrix.size_depleted", { label: lbl })}
                          </Badge>
                        ))}
                      </div>
                      {item.sku && <div className="mt-0.5 text-xs text-muted-foreground">{item.sku}</div>}
                    </div>

                    <div className="flex flex-wrap items-center gap-4 text-xs tabular-nums">
                      <div>
                        <span className="text-muted-foreground">{t("col.physical")}: </span>
                        <strong>{item.stockQuantity}</strong>
                      </div>
                      <div>
                        <span className="text-muted-foreground">{t("col.reserved")}: </span>
                        <strong className="text-amber-600">{item.reservedQuantity}</strong>
                      </div>
                      <div>
                        <span className="text-muted-foreground">{t("col.available")}: </span>
                        <strong className="text-emerald-600">{item.availableQuantity}</strong>
                      </div>

                      {item.hasVariants && canManage && item.variants.length > 0 && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setMatrixTarget(item);
                            setMatrixCostDzd(String(item.purchasePriceDzd || 0));
                            setMatrixQtys({});
                          }}
                        >
                          <PackagePlus size={13} className="me-1" />
                          {t("matrix.matrix_btn")}
                        </Button>
                      )}
                      {!item.hasVariants && canManage && (
                        <div className="flex items-center gap-1.5">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setAdjustQty("10");
                              setBatchRawCost(String(item.purchasePriceDzd || 0));
                              setCurrencyMode("DZD");
                              setUpdateAverageCost(true);
                              setAdjustTarget({
                                productId: item.id,
                                productName: item.name,
                                variantId: null,
                                variantLabel: null,
                                currentQty: item.stockQuantity,
                                currentCostDzd: item.purchasePriceDzd,
                                sellingPriceDzd: item.price ?? 0,
                                packagingCostDzd: item.packagingCostDzd ?? 0,
                                mode: "add",
                              });
                            }}
                          >
                            <PackagePlus size={13} className="me-1" />
                            {t("btn_restock")}
                          </Button>
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => {
                              setAdjustQty(String(item.stockQuantity));
                              setAdjustTarget({
                                productId: item.id,
                                productName: item.name,
                                variantId: null,
                                variantLabel: null,
                                currentQty: item.stockQuantity,
                                currentCostDzd: item.purchasePriceDzd,
                                sellingPriceDzd: item.price ?? 0,
                                packagingCostDzd: item.packagingCostDzd ?? 0,
                                mode: "set",
                              });
                            }}
                          >
                            {t("btn_set")}
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>

                  {item.hasVariants && isOpen && (
                    <div className="divide-y divide-border border-t border-border bg-muted/20">
                      {item.variants.map((v) => {
                        const vBadge = statusTone({
                          availableQuantity: v.availableQuantity,
                          lowStockThreshold: v.lowStockThreshold,
                          trackInventory: item.trackInventory,
                        });
                        const vLabel = formatVariations(v.variations);
                        return (
                          <div key={v.id} className="flex flex-wrap items-center justify-between gap-3 px-6 py-2.5 text-xs">
                            <div className="flex items-center gap-2">
                              <span className="font-semibold">{vLabel}</span>
                              <Badge tone={vBadge.tone}>{vBadge.label}</Badge>
                            </div>
                            <div className="flex items-center gap-4 tabular-nums">
                              <span>{t("col.physical")}: <strong>{v.stockQuantity}</strong></span>
                              <span>{t("col.reserved")}: <strong className="text-amber-600">{v.reservedQuantity}</strong></span>
                              <span>{t("col.available")}: <strong className="text-emerald-600">{v.availableQuantity}</strong></span>
                              {canManage && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => {
                                    setAdjustQty("10");
                                    setBatchRawCost(String(v.purchasePriceDzd || item.purchasePriceDzd || 0));
                                    setCurrencyMode("DZD");
                                    setUpdateAverageCost(true);
                                    setAdjustTarget({
                                      productId: item.id,
                                      productName: item.name,
                                      variantId: v.id,
                                      variantLabel: vLabel,
                                      currentQty: v.stockQuantity,
                                      currentCostDzd: v.purchasePriceDzd,
                                      sellingPriceDzd: v.price,
                                      packagingCostDzd: item.packagingCostDzd ?? 0,
                                      mode: "add",
                                    });
                                  }}
                                >
                                  <PackagePlus size={12} className="me-1" />
                                  {t("btn_restock")}
                                </Button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )
      ) : (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {(["all", "dispatch", "retour", "restock", "manual"] as const).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                  filter === key
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border bg-card text-muted-foreground"
                }`}
              >
                {t(`filters.${key}`)}
              </button>
            ))}
          </div>

          <div className="overflow-x-auto rounded-xl border border-border bg-card">
            <table className="w-full text-start text-xs">
              <thead className="border-b border-border bg-muted/40 text-muted-foreground">
                <tr>
                  <th className="p-3 text-start">{t("ledger.product")}</th>
                  <th className="p-3 text-start">{t("ledger.delta")}</th>
                  <th className="p-3 text-start">{t("ledger.reason")}</th>
                  <th className="p-3 text-start">{t("ledger.tracking")}</th>
                  <th className="p-3 text-start">{t("ledger.date")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {movements.map((m) => (
                  <tr key={m.id}>
                    <td className="p-3 font-medium">
                      <div>{m.productName}</div>
                      {m.variantLabel && (
                        <div className="text-[11px] text-muted-foreground">{formatVariations(m.variantLabel)}</div>
                      )}
                    </td>
                    <td className="p-3 tabular-nums">
                      <span className={m.delta >= 0 ? "font-bold text-emerald-600" : "font-bold text-rose-600"}>
                        {m.delta > 0 ? `+${m.delta}` : m.delta}
                      </span>
                    </td>
                    <td className="p-3 text-muted-foreground">
                      <div>{m.reason ?? m.type}</div>
                      {m.unitCostDzd != null && m.newAvgCostDzd != null && (
                        <div className="mt-0.5 text-[11px] font-semibold text-primary">
                          @ {m.unitCostDzd} DZD • {t("cump.new_avg_short")}: {m.newAvgCostDzd} DZD
                        </div>
                      )}
                    </td>
                    <td className="p-3 font-mono text-[11px]">
                      {m.reference ? (
                        <a href={`/orders/${encodeURIComponent(m.reference)}`} className="text-primary underline">
                          {m.trackingId || m.reference}
                        </a>
                      ) : (
                        m.trackingId || "—"
                      )}
                    </td>
                    <td className="p-3 text-muted-foreground tabular-nums">
                      {new Date(m.createdAt).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Dialog
        open={adjustTarget !== null}
        onClose={() => setAdjustTarget(null)}
        title={adjustTarget?.mode === "add" ? t("modal_add_title") : t("modal_set_title")}
      >
        {adjustTarget && (
          <form onSubmit={(e) => void handleAdjustSubmit(e)} className="space-y-4">
            <div className="text-xs font-semibold text-foreground">
              {adjustTarget.productName}
              {adjustTarget.variantLabel ? ` — ${adjustTarget.variantLabel}` : ""}
            </div>
            <Field label={adjustTarget.mode === "add" ? t("field_add_qty") : t("field_set_qty")}>
              <Input
                type="number"
                min={0}
                value={adjustQty}
                onChange={(e) => setAdjustQty(e.currentTarget.value)}
                required
              />
            </Field>
            {adjustTarget.mode === "add" && (
              <>
                <div className="grid grid-cols-2 gap-2">
                  <Field label={t("cump.currency")}>
                    <Select
                      value={currencyMode}
                      onChange={(e) => setCurrencyMode(e.currentTarget.value as "DZD" | "USD" | "EUR" | "RMB")}
                    >
                      <option value="DZD">DZD</option>
                      <option value="USD">USD</option>
                      <option value="EUR">EUR</option>
                      <option value="RMB">RMB</option>
                    </Select>
                  </Field>
                  <Field label={t("cump.batch_unit_cost")}>
                    <Input
                      type="number"
                      min={0}
                      step="0.01"
                      value={batchRawCost}
                      onChange={(e) => setBatchRawCost(e.currentTarget.value)}
                      required
                    />
                  </Field>
                </div>
                {currencyMode !== "DZD" && (
                  <Field label={t("cump.exchange_rate")}>
                    <Input
                      type="number"
                      min={1}
                      step="0.1"
                      value={exchangeRate}
                      onChange={(e) => setExchangeRate(e.currentTarget.value)}
                    />
                  </Field>
                )}
                <Field label={t("cump.supplier_name")}>
                  <Input
                    value={supplierName}
                    onChange={(e) => setSupplierName(e.currentTarget.value)}
                    placeholder={t("cump.supplier_placeholder")}
                  />
                </Field>
                <label className="flex items-center justify-between gap-2 rounded-lg border border-border bg-muted/30 p-2.5 text-xs">
                  <span>{t("cump.update_avg_toggle")}</span>
                  <input
                    type="checkbox"
                    checked={updateAverageCost}
                    onChange={(e) => setUpdateAverageCost(e.currentTarget.checked)}
                  />
                </label>
                {(() => {
                  const addQ = Math.max(0, Number(adjustQty) || 0);
                  const curQ = Math.max(0, adjustTarget.currentQty);
                  const unitDzd =
                    currencyMode === "DZD"
                      ? Number(batchRawCost) || 0
                      : Math.round((Number(batchRawCost) || 0) * (Number(exchangeRate) || 1));
                  const nextAvg =
                    updateAverageCost && curQ + addQ > 0
                      ? Math.round((curQ * adjustTarget.currentCostDzd + addQ * unitDzd) / (curQ + addQ))
                      : adjustTarget.currentCostDzd;
                  const netProfit = adjustTarget.sellingPriceDzd - nextAvg - adjustTarget.packagingCostDzd;
                  return (
                    <div className="space-y-1 rounded-xl border border-primary/30 bg-primary/5 p-3 text-xs">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">{t("cump.prev_avg")}:</span>
                        <strong>{adjustTarget.currentCostDzd} DZD</strong>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">{t("cump.next_avg")}:</span>
                        <strong className="text-primary">{nextAvg} DZD</strong>
                      </div>
                      {adjustTarget.sellingPriceDzd > 0 && (
                        <div className="flex justify-between border-t border-primary/20 pt-1">
                          <span className="text-muted-foreground">{t("cump.net_margin")}:</span>
                          <strong className={netProfit >= 0 ? "text-emerald-600" : "text-rose-600"}>
                            {netProfit} DZD
                          </strong>
                        </div>
                      )}
                    </div>
                  );
                })()}
              </>
            )}
            <Field label={t("field_reason")}>
              <Input
                value={adjustReason}
                onChange={(e) => setAdjustReason(e.currentTarget.value)}
                placeholder={t("reason_placeholder")}
              />
            </Field>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setAdjustTarget(null)}>
                {common("cancel")}
              </Button>
              <Button type="submit" size="sm" disabled={saving}>
                {t("save_btn")}
              </Button>
            </div>
          </form>
        )}
      </Dialog>

      <Dialog
        open={Boolean(matrixTarget)}
        onClose={() => setMatrixTarget(null)}
        title={matrixTarget ? `${t("matrix.matrix_title")} — ${matrixTarget.name}` : ""}
      >
        {matrixTarget && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (matrixSaving) return;
              const entries = matrixTarget.variants
                .map((v) => ({ variantId: v.id, quantity: Math.floor(Number(matrixQtys[v.id] ?? 0) || 0) }))
                .filter((entry) => entry.quantity > 0);
              if (entries.length === 0) return;
              setMatrixSaving(true);
              try {
                await bulkRestockInventory({
                  productId: matrixTarget.id,
                  batchUnitCostDzd: Number(matrixCostDzd) || 0,
                  entries,
                });
                notify.success(t("matrix.matrix_saved"));
                setMatrixTarget(null);
                await loadOverview();
              } catch {
                notify.error(t("error_save"));
              } finally {
                setMatrixSaving(false);
              }
            }}
            className="space-y-4"
          >
            <Field label={t("matrix.matrix_cost")}>
              <Input
                type="number"
                min={0}
                value={matrixCostDzd}
                onChange={(e) => setMatrixCostDzd(e.currentTarget.value)}
              />
            </Field>
            {(matrixTarget.variantMode === "colors_and_sizes" || matrixTarget.variantMode === "sizes_only") && (
              <div className="space-y-1.5 rounded-lg border border-dashed border-border bg-muted/20 p-2.5">
                <p className="text-[11px] font-semibold text-muted-foreground">
                  {t("matrix.preset_fill_label")}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {SECTOR_1_SIZE_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        const sizeSet = new Set(preset.sizes.map((s) => s.toLowerCase()));
                        setMatrixQtys((prev) => {
                          const next = { ...prev };
                          for (const v of matrixTarget.variants) {
                            const vals = Object.values(v.variations).map((val) => String(val).toLowerCase());
                            if (vals.some((val) => sizeSet.has(val))) {
                              next[v.id] = "5";
                            }
                          }
                          return next;
                        });
                      }}
                      className="rounded-full border border-border bg-card px-2.5 py-1 text-[11px] font-medium text-foreground transition-colors hover:border-primary hover:bg-primary/5"
                    >
                      {locale === "ar" ? preset.labelAr : locale === "fr" ? preset.labelFr : preset.labelEn}
                    </button>
                  ))}
                </div>
              </div>
            )}
            <div className="max-h-72 space-y-2 overflow-y-auto">
              {matrixTarget.variants.map((v) => (
                <div key={v.id} className="flex items-center justify-between gap-3 rounded-lg border border-border p-2.5">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold">{formatVariations(v.variations)}</p>
                    <p className="text-xs text-muted-foreground">{`${t("col.available")}: ${v.availableQuantity}`}</p>
                  </div>
                  <Input
                    type="number"
                    min={0}
                    className="w-24 tabular-nums"
                    value={matrixQtys[v.id] ?? ""}
                    onChange={(e) => setMatrixQtys((prev) => ({ ...prev, [v.id]: e.currentTarget.value }))}
                  />
                </div>
              ))}
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setMatrixTarget(null)}>
                {common("cancel")}
              </Button>
              <Button type="submit" size="sm" disabled={matrixSaving}>
                {t("matrix.matrix_submit")}
              </Button>
            </div>
          </form>
        )}
      </Dialog>
    </div>
  );
}

export default function InventoryDashboardApp() {
  const t = useT("inventory");
  return (
    <RequireAuth>
      <DashboardPage>
        <PageHeader title={t("page_title")} subtitle={t("page_subtitle")} />
        <InventoryContent />
      </DashboardPage>
    </RequireAuth>
  );
}
