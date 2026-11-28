import { useEffect, useState } from "react";
import { ClipboardList, Printer } from "lucide-react";
import { Button, Dialog } from "@/components/ui";
import { useT } from "@/i18n/react";
import { apiFetch } from "@/lib/api";

interface BulkLabelItem {
  orderId: string;
  orderNumber: string;
  trackingId: string;
  customerName: string;
  customerPhone: string;
  wilayaName: string;
  communeName: string;
  codAmountDzd: number;
  prepaymentStatus: string;
  items: Array<{ productName: string; variantLabel: string; quantity: number }>;
}

interface PickingListEntry {
  key: string;
  productName: string;
  variantLabel: string;
  totalQty: number;
}

export function BulkPickingPrintModal({
  open,
  orderIds,
  initialTab,
  onClose,
}: {
  open: boolean;
  orderIds: string[];
  initialTab: "labels" | "picking";
  onClose: () => void;
}) {
  const t = useT("orders");
  const [tab, setTab] = useState<"labels" | "picking">(initialTab);
  const [labels, setLabels] = useState<BulkLabelItem[]>([]);
  const [pickingList, setPickingList] = useState<PickingListEntry[]>([]);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (!open || orderIds.length === 0) return;
    void apiFetch<{
      success: boolean;
      data: { labels: BulkLabelItem[]; pickingList: PickingListEntry[] };
    }>(`/api/orders/bulk-picking?ids=${encodeURIComponent(orderIds.join(","))}`).then((res) => {
      setLabels(res.data.labels);
      setPickingList(res.data.pickingList);
    });
  }, [open, orderIds.join(",")]);

  return (
    <Dialog open={open} onClose={onClose} title={t("bulk_print.title")}>
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2 print:hidden">
          <div className="inline-flex rounded-lg bg-muted p-1">
            <button
              type="button"
              onClick={() => setTab("labels")}
              className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold ${
                tab === "labels" ? "bg-card text-foreground shadow-2xs" : "text-muted-foreground"
              }`}
            >
              <Printer size={13} />
              <span>{t("bulk_print.tab_labels")}</span>
            </button>
            <button
              type="button"
              onClick={() => setTab("picking")}
              className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold ${
                tab === "picking" ? "bg-card text-foreground shadow-2xs" : "text-muted-foreground"
              }`}
            >
              <ClipboardList size={13} />
              <span>{t("bulk_print.tab_picking")}</span>
            </button>
          </div>
          <Button type="button" size="sm" onClick={() => window.print()}>
            <Printer size={13} className="me-1" />
            {t("bulk_print.print_btn")}
          </Button>
        </div>

        {tab === "labels" ? (
          <div className="grid max-h-[60vh] grid-cols-1 gap-3 overflow-y-auto sm:grid-cols-2 print:max-h-none">
            {labels.map((lbl) => (
              <div key={lbl.orderId} className="rounded-xl border-2 border-foreground/80 bg-white p-3 text-xs text-black">
                <div className="flex items-center justify-between border-b border-black/20 pb-1.5 font-mono font-bold">
                  <span>#{lbl.orderNumber}</span>
                  <span>{lbl.trackingId}</span>
                </div>
                <div className="mt-2 space-y-0.5">
                  <div className="font-bold">{lbl.customerName}</div>
                  <div dir="ltr">{lbl.customerPhone}</div>
                  <div>{lbl.wilayaName} — {lbl.communeName}</div>
                </div>
                <div className="mt-2 rounded bg-black/5 p-1.5 font-bold">
                  {lbl.items.map((it, idx) => (
                    <div key={idx}>
                      {it.quantity}x {it.productName} {it.variantLabel ? `(${it.variantLabel})` : ""}
                    </div>
                  ))}
                </div>
                <div className="mt-2 flex items-center justify-between border-t border-black/20 pt-1.5 text-sm font-black">
                  <span>COD:</span>
                  <span>{lbl.codAmountDzd} DZD</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="max-h-[60vh] overflow-y-auto rounded-xl border border-border">
            <table className="w-full text-start text-xs">
              <thead className="border-b border-border bg-muted/40">
                <tr>
                  <th className="p-2.5 text-start">{t("bulk_print.col_done")}</th>
                  <th className="p-2.5 text-start">{t("bulk_print.col_qty")}</th>
                  <th className="p-2.5 text-start">{t("bulk_print.col_item")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {pickingList.map((row) => (
                  <tr key={row.key}>
                    <td className="p-2.5">
                      <input type="checkbox" className="size-4" />
                    </td>
                    <td className="p-2.5 font-black tabular-nums">{row.totalQty}x</td>
                    <td className="p-2.5 font-semibold">
                      {row.productName} {row.variantLabel ? `— ${row.variantLabel}` : ""}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Dialog>
  );
}
