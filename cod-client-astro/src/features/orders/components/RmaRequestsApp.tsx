import { useCallback, useEffect, useState } from "react";
import { ArrowLeftRight, CheckCircle2, Image as ImageIcon, MessageCircle, RefreshCw, Search, Truck, XCircle } from "lucide-react";
import { Badge, Button, Card, Dialog, Input } from "@/components/ui";
import { RequireAuth } from "@/features/auth/components/RequireAuth";
import { useT } from "@/i18n/react";
import { publicApiUrl } from "@/lib/api";
import { listRmaRequests, updateRmaRequest, type RmaRequestRow, type RmaStatus } from "../rma-api";

const STATUS_TABS: Array<"all" | RmaStatus> = [
  "all",
  "pending",
  "approved",
  "carrier_dispatched",
  "completed",
  "rejected",
];

function statusTone(status: RmaStatus): "neutral" | "info" | "success" | "warning" | "critical" {
  switch (status) {
    case "pending":
      return "warning";
    case "approved":
    case "carrier_dispatched":
      return "info";
    case "completed":
      return "success";
    case "rejected":
      return "critical";
  }
}

function resolveMediaUrl(url: string): string {
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  return `${publicApiUrl()}${url.startsWith("/") ? url : `/${url}`}`;
}

function normalizeDzWhatsappDigits(rawPhone: string): string {
  const digits = rawPhone.replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("213")) return digits;
  if (digits.startsWith("0") && digits.length === 10) return `213${digits.slice(1)}`;
  return digits;
}

function buildRmaWhatsappHref(row: RmaRequestRow, statusText: string): string | null {
  const phoneDigits = normalizeDzWhatsappDigits(row.customerPhone);
  if (!phoneDigits) return null;
  const oldLabels = row.items.map((i) => i.oldVariantLabel || i.productName).filter(Boolean).join(", ");
  const variantLabels = row.items.map((i) => i.newVariantLabel).filter(Boolean).join(", ");
  const totalFee = Math.max(0, (row.exchangeShippingFeeDzd || 0) + (row.priceDifferenceDzd || 0));
  if (row.returnCondition === "damaged_worn") {
    const lines = [
      `#${row.orderNumber} (${variantLabels || oldLabels})`,
      statusText,
      totalFee > 0 ? `${totalFee} DZD` : "",
    ].filter(Boolean);
    return `https://wa.me/${phoneDigits}?text=${encodeURIComponent(lines.join("\n"))}`;
  }
  const lines = [
    `${statusText} (${row.orderNumber})`,
    variantLabels ? variantLabels : "",
    (row.status === "approved" || row.status === "carrier_dispatched") && totalFee > 0 ? `${totalFee} DZD` : "",
  ].filter(Boolean);
  return `https://wa.me/${phoneDigits}?text=${encodeURIComponent(lines.join("\n"))}`;
}

function RmaRequestsContent() {
  const t = useT("orders");
  const [rows, setRows] = useState<RmaRequestRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<"all" | RmaStatus>("all");
  const [search, setSearch] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [whatsappNotify, setWhatsappNotify] = useState<{ orderNumber: string; url: string } | null>(null);
  const [previewPhotos, setPreviewPhotos] = useState<string[] | null>(null);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setErrorMsg(null);
      const res = await listRmaRequests({
        status: statusFilter === "all" ? undefined : statusFilter,
        search,
      });
      setRows(res.data ?? []);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : t("rma.action_error"));
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search, t]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleAction = async (
    row: RmaRequestRow,
    payload: Parameters<typeof updateRmaRequest>[1],
  ) => {
    try {
      setBusyId(row.id);
      setErrorMsg(null);
      const res = await updateRmaRequest(row.id, payload);
      if (res.data?.whatsappNotification?.url) {
        setWhatsappNotify({
          orderNumber: row.orderNumber,
          url: res.data.whatsappNotification.url,
        });
      }
      await loadData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : t("rma.action_error"));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">{t("rma.title")}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{t("rma.subtitle")}</p>
        </div>
        <Button variant="secondary" onClick={loadData} disabled={loading}>
          <RefreshCw className={`me-2 h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          {t("rma.refresh")}
        </Button>
      </div>

      {errorMsg && (
        <div className="rounded-lg border border-rose-500/20 bg-rose-500/10 p-3 text-sm text-rose-600 dark:text-rose-400">
          {errorMsg}
        </div>
      )}

      {whatsappNotify && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-900 dark:text-emerald-200">
          <span>
            {t("rma.whatsapp_ready")} <strong dir="ltr">{whatsappNotify.orderNumber}</strong>
          </span>
          <a
            href={whatsappNotify.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            {t("rma.btn_whatsapp_notify")}
          </a>
        </div>
      )}

      <Card>
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap gap-1.5">
            {STATUS_TABS.map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  statusFilter === tab
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:text-foreground"
                }`}
              >
                {tab === "all" ? t("rma.filter_all") : t(`rma.status_${tab}`)}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.currentTarget.value)}
              placeholder={t("rma.search_placeholder")}
              className="ps-9"
            />
          </div>
        </div>
      </Card>

      <Card className="overflow-hidden p-0">
        {rows.length === 0 ? (
          <div className="py-12 text-center text-sm text-muted-foreground">
            {t("rma.empty")}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-start text-sm">
              <thead className="border-b border-border bg-muted/40 text-xs font-medium text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 text-start">{t("rma.col_order")}</th>
                  <th className="px-4 py-3 text-start">{t("rma.col_type")}</th>
                  <th className="px-4 py-3 text-start">{t("rma.col_items")}</th>
                  <th className="px-4 py-3 text-start">{t("rma.col_amounts")}</th>
                  <th className="px-4 py-3 text-start">{t("rma.col_photos")}</th>
                  <th className="px-4 py-3 text-start">{t("rma.col_status")}</th>
                  <th className="px-4 py-3 text-end">{t("rma.col_actions")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {rows.map((row) => {
                  const totalCod = Math.max(0, row.priceDifferenceDzd + row.exchangeShippingFeeDzd);
                  const isBusy = busyId === row.id;
                  return (
                    <tr key={row.id} className="hover:bg-muted/20">
                      <td className="px-4 py-3 align-top">
                        <div className="font-semibold text-foreground">#{row.orderNumber}</div>
                        <div className="text-xs text-muted-foreground">{row.customerName}</div>
                        <div className="text-xs text-muted-foreground" dir="ltr">
                          {row.customerPhone}
                        </div>
                      </td>

                      <td className="px-4 py-3 align-top">
                        <Badge tone={row.type === "exchange" ? "info" : "warning"}>
                          {row.type === "exchange" ? t("rma.type_exchange") : t("rma.type_return")}
                        </Badge>
                        <div className="mt-1 text-xs font-medium text-foreground">{row.reason}</div>
                        {row.customerNotes && (
                          <div className="mt-0.5 max-w-xs text-xs text-muted-foreground">
                            {row.customerNotes}
                          </div>
                        )}
                      </td>

                      <td className="px-4 py-3 align-top">
                        <div className="space-y-1.5">
                          {row.items.map((item) => (
                            <div key={item.id} className="text-xs">
                              <div className="font-medium text-foreground">
                                {item.quantity}x {item.productName}
                              </div>
                              {row.type === "exchange" && (
                                <div className="mt-0.5 flex items-center gap-1 text-muted-foreground">
                                  <span>{item.oldVariantLabel || "-"}</span>
                                  <ArrowLeftRight className="h-3 w-3 text-primary" />
                                  <span className="font-semibold text-foreground">
                                    {item.newVariantLabel || "-"}
                                  </span>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </td>

                      <td className="px-4 py-3 align-top text-xs">
                        <div className="flex justify-between gap-4">
                          <span className="text-muted-foreground">{t("rma.price_diff")}:</span>
                          <span className="font-medium">
                            {row.priceDifferenceDzd} {t("rma.currency")}
                          </span>
                        </div>
                        <div className="flex justify-between gap-4">
                          <span className="text-muted-foreground">{t("rma.shipping_fee")}:</span>
                          <span className="font-medium">
                            {row.exchangeShippingFeeDzd} {t("rma.currency")}
                          </span>
                        </div>
                        <div className="mt-1 flex justify-between gap-4 border-t border-border pt-1 font-semibold text-foreground">
                          <span>{t("rma.total_collect")}:</span>
                          <span>
                            {totalCod} {t("rma.currency")}
                          </span>
                        </div>
                      </td>

                      <td className="px-4 py-3 align-top">
                        {row.photoUrls.length === 0 ? (
                          <span className="text-xs text-muted-foreground">{t("rma.no_photos")}</span>
                        ) : (
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => setPreviewPhotos(row.photoUrls)}
                          >
                            <ImageIcon className="me-1.5 h-3.5 w-3.5" />
                            {t("rma.view_photos")} ({row.photoUrls.length})
                          </Button>
                        )}
                      </td>

                      <td className="px-4 py-3 align-top">
                        <Badge tone={statusTone(row.status)}>{t(`rma.status_${row.status}`)}</Badge>
                        {row.stockReservedAt && (
                          <div className="mt-1">
                            <Badge tone="info">{t("rma.stock_reserved")}</Badge>
                          </div>
                        )}
                        {row.returnCondition === "damaged_worn" ? (
                          <div className="mt-1">
                            <Badge tone="warning">{t("rma.stock_damaged_worn")}</Badge>
                          </div>
                        ) : (
                          row.stockReturnedAt && (
                            <div className="mt-1">
                              <Badge tone="success">{t("rma.stock_returned")}</Badge>
                            </div>
                          )
                        )}
                        {row.newTrackingId && (
                          <div className="mt-1.5 text-xs text-muted-foreground">
                            <div>{t("rma.tracking_id")}:</div>
                            <code className="font-mono font-semibold text-foreground">
                              {row.newTrackingId}
                            </code>
                          </div>
                        )}
                      </td>

                      <td className="px-4 py-3 align-top text-end">
                        <div className="flex flex-col items-end gap-1.5">
                          {row.type === "exchange" &&
                            !row.newTrackingId &&
                            (row.status === "pending" || row.status === "approved") && (
                              <Button
                                size="sm"
                                disabled={isBusy}
                                onClick={() => handleAction(row, { createCourierExchange: true })}
                              >
                                <Truck className="me-1.5 h-3.5 w-3.5" />
                                {t("rma.btn_dispatch_exchange")}
                              </Button>
                            )}

                          {row.status === "pending" && (
                            <Button
                              size="sm"
                              variant="secondary"
                              disabled={isBusy}
                              onClick={() => handleAction(row, { status: "approved" })}
                            >
                              <CheckCircle2 className="me-1.5 h-3.5 w-3.5" />
                              {t("rma.btn_approve")}
                            </Button>
                          )}

                          {(row.status === "approved" || row.status === "carrier_dispatched") && (
                            <>
                              <Button
                                size="sm"
                                variant="secondary"
                                disabled={isBusy}
                                onClick={() => handleAction(row, { status: "completed", returnCondition: "sellable" })}
                              >
                                <CheckCircle2 className="me-1.5 h-3.5 w-3.5" />
                                {t("rma.btn_complete")}
                              </Button>
                              <Button
                                size="sm"
                                variant="secondary"
                                disabled={isBusy}
                                onClick={() => handleAction(row, { status: "completed", returnCondition: "damaged_worn" })}
                              >
                                <XCircle className="me-1.5 h-3.5 w-3.5" />
                                {t("rma.btn_complete_damaged")}
                              </Button>
                            </>
                          )}

                          {row.status === "pending" && (
                            <Button
                              size="sm"
                              variant="danger"
                              disabled={isBusy}
                              onClick={() => handleAction(row, { status: "rejected" })}
                            >
                              <XCircle className="me-1.5 h-3.5 w-3.5" />
                              {t("rma.btn_reject")}
                            </Button>
                          )}

                          {(row.status === "approved" ||
                            row.status === "carrier_dispatched" ||
                            row.status === "rejected" ||
                            row.returnCondition === "damaged_worn") &&
                            (() => {
                              const label =
                                row.returnCondition === "damaged_worn"
                                  ? t("rma.stock_damaged_worn")
                                  : t(`rma.status_${row.status}`);
                              const waHref = buildRmaWhatsappHref(row, label);
                              return waHref ? (
                                <a
                                  href={waHref}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1.5 rounded-md border border-emerald-600/30 bg-emerald-600/10 px-2.5 py-1.5 text-xs font-medium text-emerald-700 hover:bg-emerald-600/20 dark:text-emerald-300"
                                >
                                  <MessageCircle className="h-3.5 w-3.5" />
                                  {t("rma.btn_whatsapp_notify")}
                                </a>
                              ) : null;
                            })()}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Dialog
        open={Boolean(previewPhotos)}
        onClose={() => setPreviewPhotos(null)}
        title={t("rma.col_photos")}
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {(previewPhotos ?? []).map((url, idx) => (
            <a key={idx} href={resolveMediaUrl(url)} target="_blank" rel="noreferrer">
              <img
                src={resolveMediaUrl(url)}
                alt=""
                className="h-40 w-full rounded-lg border border-border object-cover"
              />
            </a>
          ))}
        </div>
      </Dialog>
    </div>
  );
}

export default function RmaRequestsApp() {
  return (
    <RequireAuth>
      <RmaRequestsContent />
    </RequireAuth>
  );
}
