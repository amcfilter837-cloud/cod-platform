import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  AlertTriangle,
  ArrowDownLeft,
  Calculator,
  CheckCircle2,
  Clock,
  FileSpreadsheet,
  Landmark,
  Plus,
  RefreshCw,
  Search,
  TrendingUp,
  X,
} from "lucide-react";
import {
  Badge,
  Button,
  Card,
  Dialog,
  EmptyState,
  Input,
  Select,
  StatCard,
  StatGroup,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Tabs,
} from "@/components/ui";
import { useLocale, useT } from "@/i18n/react";
import { RequireAuth } from "@/features/auth/components/RequireAuth";
import { notify } from "@/lib/notify";
import {
  createCarrierSettlement,
  getCarrierSettlement,
  getPendingRemittances,
  listCarrierSettlements,
} from "../reconciliation/api";
import type {
  CarrierSettlement,
  CarrierSettlementItem,
  CarrierSettlementsData,
  PendingRemittancesData,
} from "../reconciliation/types";

function ReconciliationContent() {
  const t = useT("delivery");
  const locale = useLocale();

  const [activeTab, setActiveTab] = useState<"pending" | "history" | "discrepancies">("pending");
  const [, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedCarrier, setSelectedCarrier] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const [pendingData, setPendingData] = useState<PendingRemittancesData | null>(null);
  const [settlementsData, setSettlementsData] = useState<CarrierSettlementsData | null>(null);

  // Selection for batch settlement
  const [selectedShipmentIds, setSelectedShipmentIds] = useState<string[]>([]);

  // Settlement Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"select" | "csv">("select");
  const [settlementCompanyId, setSettlementCompanyId] = useState("");
  const [settlementRef, setSettlementRef] = useState("");
  const [settledAtDate, setSettledAtDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [carrierFeePct, setCarrierFeePct] = useState<number>(0);
  const [settlementNote, setSettlementNote] = useState("");
  const [csvText, setCsvText] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Detail Modal state
  const [detailSettlement, setDetailSettlement] = useState<(CarrierSettlement & { items: CarrierSettlementItem[] }) | null>(null);

  async function loadData() {
    try {
      const [pending, settlements] = await Promise.all([
        getPendingRemittances(selectedCarrier === "all" ? undefined : selectedCarrier),
        listCarrierSettlements(selectedCarrier === "all" ? undefined : selectedCarrier),
      ]);
      setPendingData(pending);
      setSettlementsData(settlements);
    } catch {
      notify.error(t("error_generic"));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => {
    loadData();
  }, [selectedCarrier]);

  async function handleRefresh() {
    setRefreshing(true);
    await loadData();
  }

  // All pending shipments across carriers
  const allPendingShipments = useMemo(() => {
    if (!pendingData) return [];
    return pendingData.carriers.flatMap((c) => c.shipments);
  }, [pendingData]);

  // All discrepancies across batches
  const allDiscrepancies = useMemo(() => {
    if (!settlementsData) return [];
    return settlementsData.settlements.filter((s) => s.discrepancyCount > 0);
  }, [settlementsData]);

  // Open modal prefilled with selected shipments
  function openBatchModal(fromSelection = false) {
    if (fromSelection && selectedShipmentIds.length > 0) {
      const firstPicked = allPendingShipments.find((s) => s.shipmentId === selectedShipmentIds[0]);
      if (firstPicked) setSettlementCompanyId(firstPicked.companyId);
      setModalMode("select");
    } else {
      if (pendingData?.carriers?.[0]) {
        setSettlementCompanyId(pendingData.carriers[0].companyId);
      }
    }
    const today = new Date().toISOString().slice(0, 10);
    setSettlementRef(`BORD-${today.replace(/-/g, "")}`);
    setModalOpen(true);
  }

  async function handleCreateSettlement() {
    if (!settlementCompanyId) {
      notify.error(t("reconciliation.modal.carrier_label"));
      return;
    }
    if (!settlementRef.trim()) {
      notify.error(t("reconciliation.modal.reference_label"));
      return;
    }

    setSubmitting(true);
    try {
      let itemsPayload: any[] = [];

      if (modalMode === "select") {
        const picked = allPendingShipments.filter(
          (s) => s.companyId === settlementCompanyId && selectedShipmentIds.includes(s.shipmentId),
        );
        if (picked.length === 0) {
          notify.error(t("reconciliation.modal.summary_selected", { count: 0 }));
          setSubmitting(false);
          return;
        }
        itemsPayload = picked.map((s) => ({
          trackingNumber: s.trackingNumber,
          shipmentId: s.shipmentId,
          status: s.status,
          settledCodAmount: s.codAmount,
          shippingFee: s.shippingCost,
          returnFee: s.returnFee,
        }));
      } else {
        // Parse CSV text lines
        const lines = csvText.split("\n").map((l) => l.trim()).filter(Boolean);
        if (lines.length === 0) {
          notify.error(t("reconciliation.modal.mode_csv"));
          setSubmitting(false);
          return;
        }
        for (const line of lines) {
          // Supports comma, semicolon, or tab separation: tracking, status, settledCod, shippingFee, returnFee
          const parts = line.split(/[,;\t]/).map((p) => p.trim());
          if (parts[0]) {
            const tracking = parts[0];
            const rawStatus = (parts[1] || "").toLowerCase();
            const status = rawStatus.includes("ret") || rawStatus.includes("retour") ? "returned" : "delivered";
            const settledCod = parts[2] ? parseFloat(parts[2]) : undefined;
            const shippingFee = parts[3] ? parseFloat(parts[3]) : undefined;
            const returnFee = parts[4] ? parseFloat(parts[4]) : undefined;

            itemsPayload.push({
              trackingNumber: tracking,
              status,
              settledCodAmount: isNaN(settledCod as number) ? undefined : settledCod,
              shippingFee: isNaN(shippingFee as number) ? undefined : shippingFee,
              returnFee: isNaN(returnFee as number) ? undefined : returnFee,
            });
          }
        }
      }

      await createCarrierSettlement({
        companyId: settlementCompanyId,
        reference: settlementRef.trim(),
        settledAt: settledAtDate,
        carrierFeePercent: carrierFeePct > 0 ? carrierFeePct : undefined,
        note: settlementNote.trim() || undefined,
        items: itemsPayload,
      });

      notify.success(t("reconciliation.actions.save_settlement"));
      setModalOpen(false);
      setSelectedShipmentIds([]);
      setCsvText("");
      await loadData();
    } catch {
      notify.error(t("error_generic"));
    } finally {
      setSubmitting(false);
    }
  }

  async function openSettlementDetail(id: string) {
    try {
      const data = await getCarrierSettlement(id);
      setDetailSettlement(data);
    } catch {
      notify.error(t("error_generic"));
    }
  }

  const kpis = settlementsData?.kpis;
  const pendingSummary = pendingData?.summary;

  const totalCollectedCOD = (kpis?.totalSettledAmount || 0) + (pendingSummary?.totalPendingCod || 0);
  const pendingCOD = pendingSummary?.totalPendingCod || 0;
  const totalDeductions = (kpis?.totalShippingFees || 0) + (kpis?.totalReturnFees || 0) + (kpis?.totalCarrierFees || 0);
  const realNetProfit = (kpis?.totalNetProfit || 0) + (pendingSummary?.totalExpectedNetProfit || 0);

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-foreground">{t("reconciliation.title")}</h1>
          <p className="mt-1 text-xs text-muted-foreground">{t("reconciliation.subtitle")}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleRefresh} disabled={refreshing}>
            <RefreshCw size={14} className={refreshing ? "animate-spin" : ""} />
          </Button>

          {/* Carrier Filter */}
          <Select
            value={selectedCarrier}
            onChange={(e) => setSelectedCarrier(e.target.value)}
            className="w-44 text-xs"
          >
            <option value="all">{t("reconciliation.filters.all_carriers")}</option>
            {pendingData?.carriers.map((c) => (
              <option key={c.companyId} value={c.companyId}>
                {c.companyName}
              </option>
            ))}
          </Select>

          <Button size="sm" onClick={() => openBatchModal(false)}>
            <Plus size={14} className="me-1.5" />
            {t("reconciliation.actions.new_settlement")}
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <StatGroup columns={4}>
        <StatCard
          label={t("reconciliation.kpi_collected_cod")}
          value={`${totalCollectedCOD.toLocaleString(locale)} DZD`}
          tone="neutral"
          icon={<Landmark size={16} />}
        />
        <StatCard
          label={t("reconciliation.kpi_pending_carriers")}
          value={`${pendingCOD.toLocaleString(locale)} DZD`}
          tone={pendingCOD > 0 ? "warning" : "neutral"}
          icon={<Clock size={16} />}
          hint={
            pendingSummary && pendingSummary.totalPendingShipments > 0
              ? `${pendingSummary.totalPendingShipments} shipments awaiting payout`
              : undefined
          }
        />
        <StatCard
          label={t("reconciliation.kpi_deductions")}
          value={`${totalDeductions.toLocaleString(locale)} DZD`}
          tone="critical"
          icon={<ArrowDownLeft size={16} />}
        />
        <StatCard
          label={t("reconciliation.kpi_net_profit")}
          value={`${realNetProfit.toLocaleString(locale)} DZD`}
          tone="success"
          icon={<TrendingUp size={16} />}
        />
      </StatGroup>

      {/* Tabs */}
      <Tabs
        label={t("reconciliation.title")}
        value={activeTab}
        onChange={(key) => setActiveTab(key as any)}
        items={[
          { key: "pending", label: t("reconciliation.tabs.pending"), count: allPendingShipments.length },
          { key: "history", label: t("reconciliation.tabs.history"), count: settlementsData?.settlements.length },
          { key: "discrepancies", label: t("reconciliation.tabs.discrepancies"), count: allDiscrepancies.length },
        ]}
      />

      {/* TAB 1: PENDING REMITTANCES */}
      {activeTab === "pending" && (
        <div className="space-y-6">
          {/* Search Bar for Pending */}
          <div className="relative max-w-sm">
            <Search className="absolute start-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={14} />
            <Input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t("reconciliation.filters.search_placeholder")}
              className="ps-9 text-xs"
            />
          </div>
          {/* Carrier Cards with Aging */}
          {pendingData?.carriers.map((carrier) => (
            <Card key={carrier.companyId} className="p-4 space-y-4 border border-border">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-border pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="grid size-9 place-items-center rounded-lg bg-primary/10 text-primary font-bold text-xs uppercase">
                    {carrier.companyCode.slice(0, 3)}
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-foreground">{carrier.companyName}</h3>
                    <p className="text-xs text-muted-foreground">
                      {carrier.deliveredCount} delivered · {carrier.returnedCount} returned ·{" "}
                      <span className="font-semibold text-foreground">
                        {carrier.expectedNetPayout.toLocaleString(locale)} DZD Net Expected
                      </span>
                    </p>
                  </div>
                </div>

                {/* Aging Badges */}
                <div className="flex flex-wrap items-center gap-1.5 text-xs">
                  <span className="inline-flex items-center gap-1 rounded bg-muted px-2 py-1 text-muted-foreground">
                    {t("reconciliation.aging.current")}: {carrier.aging.current.count} ({carrier.aging.current.codAmount.toLocaleString(locale)} DZD)
                  </span>
                  <span className="inline-flex items-center gap-1 rounded bg-amber-500/10 px-2 py-1 text-amber-700 dark:text-amber-400 font-medium">
                    {t("reconciliation.aging.overdue7")}: {carrier.aging.overdue7.count}
                  </span>
                  {carrier.aging.overdue14.count > 0 && (
                    <span className="inline-flex items-center gap-1 rounded bg-orange-500/10 px-2 py-1 text-orange-700 dark:text-orange-400 font-medium">
                      {t("reconciliation.aging.overdue14")}: {carrier.aging.overdue14.count}
                    </span>
                  )}
                  {carrier.aging.overdue30.count > 0 && (
                    <span className="inline-flex items-center gap-1 rounded bg-destructive/10 px-2 py-1 text-destructive font-bold">
                      <AlertTriangle size={12} />
                      {t("reconciliation.aging.overdue30")}: {carrier.aging.overdue30.count}
                    </span>
                  )}
                </div>
              </div>

              {/* Table of Shipments */}
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-10">
                        <input
                          type="checkbox"
                          checked={
                            carrier.shipments.length > 0 &&
                            carrier.shipments.every((s) => selectedShipmentIds.includes(s.shipmentId))
                          }
                          onChange={(e) => {
                            const ids = carrier.shipments.map((s) => s.shipmentId);
                            if (e.target.checked) {
                              setSelectedShipmentIds((curr) => Array.from(new Set([...curr, ...ids])));
                            } else {
                              setSelectedShipmentIds((curr) => curr.filter((id) => !ids.includes(id)));
                            }
                          }}
                          className="size-4 rounded border-border text-primary accent-primary"
                        />
                      </TableHead>
                      <TableHead>{t("reconciliation.table.tracking")}</TableHead>
                      <TableHead>{t("reconciliation.table.order")}</TableHead>
                      <TableHead>{t("reconciliation.table.status")}</TableHead>
                      <TableHead>{t("reconciliation.table.age")}</TableHead>
                      <TableHead>{t("reconciliation.table.cod_amount")}</TableHead>
                      <TableHead>{t("reconciliation.table.shipping_fee")}</TableHead>
                      <TableHead>{t("reconciliation.table.net_payout")}</TableHead>
                      <TableHead>{t("reconciliation.table.net_profit")}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {carrier.shipments
                      .filter(
                        (s) =>
                          !searchQuery.trim() ||
                          s.trackingNumber.toLowerCase().includes(searchQuery.toLowerCase().trim()) ||
                          s.orderNumber.toLowerCase().includes(searchQuery.toLowerCase().trim()) ||
                          s.customerName.toLowerCase().includes(searchQuery.toLowerCase().trim()),
                      )
                      .map((item) => (
                      <TableRow key={item.shipmentId}>
                        <TableCell>
                          <input
                            type="checkbox"
                            checked={selectedShipmentIds.includes(item.shipmentId)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelectedShipmentIds((curr) => [...curr, item.shipmentId]);
                              } else {
                                setSelectedShipmentIds((curr) => curr.filter((id) => id !== item.shipmentId));
                              }
                            }}
                            className="size-4 rounded border-border text-primary accent-primary"
                          />
                        </TableCell>
                        <TableCell className="font-mono text-xs font-semibold">{item.trackingNumber}</TableCell>
                        <TableCell>
                          <div className="font-medium text-xs text-foreground">{item.orderNumber}</div>
                          <div className="text-[11px] text-muted-foreground">{item.customerName}</div>
                        </TableCell>
                        <TableCell>
                          <Badge tone={item.status === "delivered" ? "success" : "critical"}>
                            {t(`reconciliation.status.${item.status}` as any)}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <span
                            className={`text-xs font-medium ${
                              item.ageDays > 30
                                ? "text-destructive font-bold"
                                : item.ageDays > 7
                                ? "text-amber-600"
                                : "text-muted-foreground"
                            }`}
                          >
                            {item.ageDays}d
                          </span>
                        </TableCell>
                        <TableCell className="font-mono text-xs">
                          {item.codAmount > 0 ? `${item.codAmount.toLocaleString(locale)} DZD` : "-"}
                        </TableCell>
                        <TableCell className="font-mono text-xs text-destructive">
                          -{item.status === "delivered" ? item.shippingCost : item.returnFee} DZD
                        </TableCell>
                        <TableCell className="font-mono text-xs font-semibold text-foreground">
                          {item.expectedNetPayout.toLocaleString(locale)} DZD
                        </TableCell>
                        <TableCell
                          className={`font-mono text-xs font-bold ${
                            item.expectedNetProfit >= 0 ? "text-emerald-600" : "text-destructive"
                          }`}
                        >
                          {item.expectedNetProfit.toLocaleString(locale)} DZD
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </Card>
          ))}

          {allPendingShipments.length === 0 && (
            <EmptyState
              icon={<CheckCircle2 />}
              title={t("reconciliation.empty.no_pending")}
              description={t("reconciliation.subtitle")}
            />
          )}

          {/* Floating Action Bar when shipments are selected */}
          {selectedShipmentIds.length > 0 && (
            <div className="sticky bottom-4 z-20 flex items-center justify-between rounded-xl border border-primary/20 bg-card p-4 shadow-xl">
              <div className="flex items-center gap-3 text-sm font-semibold text-foreground">
                <CheckCircle2 className="text-primary" size={18} />
                <span>{t("reconciliation.actions.settle_selected", { count: selectedShipmentIds.length })}</span>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="sm" onClick={() => setSelectedShipmentIds([])}>
                  {t("reconciliation.actions.cancel")}
                </Button>
                <Button size="sm" onClick={() => openBatchModal(true)}>
                  <Calculator size={14} className="me-1.5" />
                  {t("reconciliation.actions.new_settlement")}
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: SETTLEMENT HISTORY */}
      {activeTab === "history" && (
        <Card className="overflow-x-auto border border-border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("reconciliation.table.reference")}</TableHead>
                <TableHead>{t("reconciliation.table.carrier")}</TableHead>
                <TableHead>{t("reconciliation.table.date")}</TableHead>
                <TableHead>{t("reconciliation.table.shipments_count")}</TableHead>
                <TableHead>{t("reconciliation.table.cod_amount")}</TableHead>
                <TableHead>{t("reconciliation.table.shipping_fee")}</TableHead>
                <TableHead>{t("reconciliation.table.net_payout")}</TableHead>
                <TableHead>{t("reconciliation.table.net_profit")}</TableHead>
                <TableHead>{t("reconciliation.table.batch_status")}</TableHead>
                <TableHead className="text-end">{t("reconciliation.actions.view_details")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {settlementsData?.settlements.map((batch) => (
                <TableRow key={batch.id}>
                  <TableCell className="font-mono text-xs font-bold text-foreground">{batch.reference}</TableCell>
                  <TableCell>
                    <div className="font-semibold text-xs text-foreground">{batch.companyName}</div>
                    <div className="text-[11px] text-muted-foreground uppercase">{batch.companyCode}</div>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {batch.settledAt ? new Date(batch.settledAt).toLocaleDateString(locale) : "-"}
                  </TableCell>
                  <TableCell className="text-xs font-semibold">{batch.shipmentCount}</TableCell>
                  <TableCell className="font-mono text-xs">
                    {batch.totalSettledAmount.toLocaleString(locale)} DZD
                  </TableCell>
                  <TableCell className="font-mono text-xs text-destructive">
                    -{(batch.totalShippingFees + batch.totalReturnFees + batch.totalCarrierFees).toLocaleString(locale)} DZD
                  </TableCell>
                  <TableCell className="font-mono text-xs font-bold text-primary">
                    {batch.netPayout.toLocaleString(locale)} DZD
                  </TableCell>
                  <TableCell
                    className={`font-mono text-xs font-bold ${
                      batch.netProfit >= 0 ? "text-emerald-600" : "text-destructive"
                    }`}
                  >
                    {batch.netProfit.toLocaleString(locale)} DZD
                  </TableCell>
                  <TableCell>
                    <Badge tone={batch.status === "settled" ? "success" : "critical"}>
                      {t(`reconciliation.status.${batch.status}` as any)}
                    </Badge>
                    {batch.discrepancyCount > 0 && (
                      <span className="ms-1.5 text-[11px] text-destructive font-bold">
                        ({batch.discrepancyCount} discrepancies)
                      </span>
                    )}
                  </TableCell>
                  <TableCell className="text-end">
                    <Button variant="ghost" size="sm" onClick={() => openSettlementDetail(batch.id)}>
                      {t("reconciliation.actions.view_details")}
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {(!settlementsData || settlementsData.settlements.length === 0) && (
            <EmptyState
              icon={<FileSpreadsheet />}
              title={t("reconciliation.empty.no_history")}
              description={t("reconciliation.subtitle")}
            />
          )}
        </Card>
      )}

      {/* TAB 3: DISCREPANCY LEDGER */}
      {activeTab === "discrepancies" && (
        <div className="space-y-4">
          {allDiscrepancies.length > 0 ? (
            allDiscrepancies.map((batch) => (
              <Card key={batch.id} className="p-4 border border-destructive/30 bg-card space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-border pb-3">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="text-destructive shrink-0" size={18} />
                    <span className="font-semibold text-sm text-foreground">
                      {batch.reference} ({batch.companyName})
                    </span>
                    <Badge tone="critical">{batch.discrepancyCount} Discrepancies</Badge>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => openSettlementDetail(batch.id)}>
                    {t("reconciliation.actions.view_details")}
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">
                  Expected: {batch.totalExpectedAmount.toLocaleString(locale)} DZD · Settled:{" "}
                  {batch.totalSettledAmount.toLocaleString(locale)} DZD · Difference:{" "}
                  <span className="font-bold text-destructive">
                    {(batch.totalExpectedAmount - batch.totalSettledAmount).toLocaleString(locale)} DZD
                  </span>
                </p>
              </Card>
            ))
          ) : (
            <EmptyState
              icon={<CheckCircle2 />}
              title={t("reconciliation.empty.no_discrepancies")}
              description={t("reconciliation.subtitle")}
            />
          )}
        </div>
      )}

      {/* NEW SETTLEMENT MODAL */}
      <Dialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={t("reconciliation.modal.title")}
      >
        <div className="space-y-5 p-2">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <h2 className="text-base font-bold text-foreground">{t("reconciliation.modal.title")}</h2>
            <button
              onClick={() => setModalOpen(false)}
              className="text-muted-foreground hover:text-foreground"
            >
              <X size={18} />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-medium text-foreground mb-1">
                {t("reconciliation.modal.carrier_label")}
              </label>
              <Select
                value={settlementCompanyId}
                onChange={(e) => setSettlementCompanyId(e.target.value)}
                className="w-full"
              >
                {pendingData?.carriers.map((c) => (
                  <option key={c.companyId} value={c.companyId}>
                    {c.companyName}
                  </option>
                ))}
              </Select>
            </div>

            <div>
              <label className="block font-medium text-foreground mb-1">
                {t("reconciliation.modal.reference_label")}
              </label>
              <Input
                type="text"
                value={settlementRef}
                onChange={(e) => setSettlementRef(e.target.value)}
                placeholder={t("reconciliation.modal.reference_placeholder")}
              />
            </div>

            <div>
              <label className="block font-medium text-foreground mb-1">
                {t("reconciliation.modal.settled_at_label")}
              </label>
              <Input
                type="date"
                value={settledAtDate}
                onChange={(e) => setSettledAtDate(e.target.value)}
              />
            </div>

            <div>
              <label className="block font-medium text-foreground mb-1">
                {t("reconciliation.modal.fee_percent_label")}
              </label>
              <Input
                type="number"
                min="0"
                max="10"
                step="0.5"
                value={carrierFeePct}
                onChange={(e) => setCarrierFeePct(parseFloat(e.target.value) || 0)}
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block font-medium text-foreground mb-1">
                {t("reconciliation.modal.note_label")}
              </label>
              <Input
                type="text"
                value={settlementNote}
                onChange={(e) => setSettlementNote(e.target.value)}
                placeholder={t("reconciliation.modal.note_placeholder")}
              />
            </div>
          </div>

          {/* Mode Switcher */}
          <div className="flex items-center gap-2 border-b border-border pb-2 text-xs">
            <button
              type="button"
              onClick={() => setModalMode("select")}
              className={`pb-1 font-semibold ${
                modalMode === "select"
                  ? "border-b-2 border-primary text-primary"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {t("reconciliation.modal.mode_select")}
            </button>
            <button
              type="button"
              onClick={() => setModalMode("csv")}
              className={`pb-1 font-semibold ${
                modalMode === "csv"
                  ? "border-b-2 border-primary text-primary"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {t("reconciliation.modal.mode_csv")}
            </button>
          </div>

          {modalMode === "select" ? (
            <div className="rounded-lg border border-border bg-muted/30 p-3 text-xs space-y-1">
              <div className="font-medium text-foreground">
                {t("reconciliation.modal.summary_selected", { count: selectedShipmentIds.length })}
              </div>
              <p className="text-muted-foreground text-[11px]">
                {selectedShipmentIds.length === 0
                  ? "Select parcels from the table or switch to CSV import."
                  : "All chosen parcels will be marked as settled under this batch reference."}
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              <textarea
                dir="ltr"
                rows={5}
                value={csvText}
                onChange={(e) => setCsvText(e.target.value)}
                placeholder={t("reconciliation.modal.csv_placeholder")}
                className="w-full rounded-lg border border-border bg-card p-3 font-mono text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              />
              <p className="text-[11px] text-muted-foreground">
                Format: <code>trackingNumber, status (delivered/returned), settledAmount, shippingFee, returnFee</code>
              </p>
            </div>
          )}

          <div className="flex items-center justify-end gap-2 border-t border-border pt-4">
            <Button variant="ghost" size="sm" onClick={() => setModalOpen(false)}>
              {t("reconciliation.actions.cancel")}
            </Button>
            <Button size="sm" onClick={handleCreateSettlement} disabled={submitting}>
              {submitting ? t("reconciliation.actions.saving") : t("reconciliation.actions.save_settlement")}
            </Button>
          </div>
        </div>
      </Dialog>

      {/* DETAIL MODAL */}
      {detailSettlement && (
        <Dialog
          open={true}
          onClose={() => setDetailSettlement(null)}
          title={`${detailSettlement.reference} — ${detailSettlement.companyName}`}
        >
          <div className="space-y-4 p-2 max-w-3xl">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div>
                <h2 className="text-base font-bold text-foreground">
                  {detailSettlement.reference} — {detailSettlement.companyName}
                </h2>
                <p className="text-xs text-muted-foreground">
                  {detailSettlement.shipmentCount} shipments · Net Payout:{" "}
                  <span className="font-semibold text-foreground">
                    {detailSettlement.netPayout.toLocaleString(locale)} DZD
                  </span>
                </p>
              </div>
              <button
                onClick={() => setDetailSettlement(null)}
                className="text-muted-foreground hover:text-foreground"
              >
                <X size={18} />
              </button>
            </div>

            <div className="max-h-96 overflow-y-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t("reconciliation.table.tracking")}</TableHead>
                    <TableHead>{t("reconciliation.table.status")}</TableHead>
                    <TableHead>{t("reconciliation.table.cod_amount")}</TableHead>
                    <TableHead>{t("reconciliation.table.shipping_fee")}</TableHead>
                    <TableHead>{t("reconciliation.table.net_payout")}</TableHead>
                    <TableHead>{t("reconciliation.table.discrepancy")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {detailSettlement.items.map((line) => (
                    <TableRow key={line.id}>
                      <TableCell className="font-mono text-xs font-semibold">{line.trackingNumber}</TableCell>
                      <TableCell>
                        <Badge tone={line.status === "delivered" ? "success" : "critical"}>
                          {t(`reconciliation.status.${line.status}` as any)}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-mono text-xs">
                        {line.settledCodAmount.toLocaleString(locale)} DZD
                      </TableCell>
                      <TableCell className="font-mono text-xs text-destructive">
                        -{line.shippingFee + line.returnFee + line.carrierFee} DZD
                      </TableCell>
                      <TableCell className="font-mono text-xs font-bold text-foreground">
                        {line.netAmount.toLocaleString(locale)} DZD
                      </TableCell>
                      <TableCell>
                        {line.discrepancyType !== "none" ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-destructive">
                            <AlertCircle size={12} />
                            {line.discrepancyNote || t(`reconciliation.discrepancy_types.${line.discrepancyType}` as any)}
                          </span>
                        ) : (
                          <span className="text-[11px] text-muted-foreground">—</span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        </Dialog>
      )}
    </div>
  );
}

export default function ReconciliationPageApp() {
  return (
    <RequireAuth>
      <ReconciliationContent />
    </RequireAuth>
  );
}
