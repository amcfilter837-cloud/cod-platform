import { useEffect, useState } from "react";
import { ShieldAlert } from "lucide-react";
import { RequireAuth } from "@/features/auth/components/RequireAuth";
import { DashboardPage } from "@/components/layout/page";
import { Badge, PageHeader, Skeleton } from "@/components/ui";
import { useLocale, useT } from "@/i18n/react";
import { apiFetch } from "@/lib/api";
import { notify } from "@/lib/notify";
import { formatMoneyValue } from "@/features/products/model";

interface WilayaRule {
  disableStopDesk: boolean;
  customShippingDzd: number | null;
  requireManualConfirmation: boolean;
  blockWilaya: boolean;
}

interface WilayaRetourRow {
  wilayaId: number;
  wilayaName: string;
  totalOrders: number;
  deliveredOrders: number;
  returnedOrders: number;
  deliveredPct: number;
  retourPct: number;
  netRevenueDzd: number;
  rule: WilayaRule;
}

function ShieldContent() {
  const t = useT("analytics");
  const locale = useLocale();
  const [rows, setRows] = useState<WilayaRetourRow[] | null>(null);

  async function load() {
    try {
      const res = await apiFetch<{ success: boolean; data: WilayaRetourRow[] }>(
        "/api/analytics/wilaya-retour",
      );
      setRows(res.data);
    } catch {
      notify.error(t("wilaya_shield.error_load"));
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function toggleRule(wilayaId: number, patch: Partial<WilayaRule>) {
    try {
      await apiFetch(`/api/analytics/wilaya-retour/${wilayaId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      notify.success(t("wilaya_shield.saved"));
      await load();
    } catch {
      notify.error(t("wilaya_shield.error_save"));
    }
  }

  if (rows === null) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-14 rounded-xl" />
        ))}
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-card">
      <table className="w-full text-start text-xs">
        <thead className="border-b border-border bg-muted/40 text-muted-foreground">
          <tr>
            <th className="p-3 text-start">{t("wilaya_shield.col_wilaya")}</th>
            <th className="p-3 text-start">{t("wilaya_shield.col_orders")}</th>
            <th className="p-3 text-start">{t("wilaya_shield.col_delivered")}</th>
            <th className="p-3 text-start">{t("wilaya_shield.col_retour")}</th>
            <th className="p-3 text-start">{t("wilaya_shield.col_revenue")}</th>
            <th className="p-3 text-start">{t("wilaya_shield.col_no_desk")}</th>
            <th className="p-3 text-start">{t("wilaya_shield.col_manual")}</th>
            <th className="p-3 text-start">{t("wilaya_shield.col_block")}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {rows.map((r) => (
            <tr key={r.wilayaId}>
              <td className="p-3 font-semibold">
                {r.wilayaId} — {r.wilayaName}
              </td>
              <td className="p-3 tabular-nums">{r.totalOrders}</td>
              <td className="p-3 tabular-nums text-emerald-600 font-bold">{r.deliveredPct}%</td>
              <td className="p-3 tabular-nums">
                <Badge tone={r.retourPct >= 35 ? "critical" : r.retourPct >= 20 ? "warning" : "neutral"}>
                  {r.retourPct}%
                </Badge>
              </td>
              <td className="p-3 tabular-nums">{formatMoneyValue(r.netRevenueDzd, locale)}</td>
              <td className="p-3">
                <input
                  type="checkbox"
                  checked={r.rule.disableStopDesk}
                  onChange={(e) => void toggleRule(r.wilayaId, { disableStopDesk: e.currentTarget.checked })}
                />
              </td>
              <td className="p-3">
                <input
                  type="checkbox"
                  checked={r.rule.requireManualConfirmation}
                  onChange={(e) =>
                    void toggleRule(r.wilayaId, { requireManualConfirmation: e.currentTarget.checked })
                  }
                />
              </td>
              <td className="p-3">
                <input
                  type="checkbox"
                  checked={r.rule.blockWilaya}
                  onChange={(e) => void toggleRule(r.wilayaId, { blockWilaya: e.currentTarget.checked })}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function WilayaRetourShieldApp() {
  const t = useT("analytics");
  return (
    <RequireAuth>
      <DashboardPage>
        <PageHeader
          title={t("wilaya_shield.title")}
          subtitle={t("wilaya_shield.subtitle")}
        />
        <div className="mb-4 flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/5 p-3 text-xs text-amber-700">
          <ShieldAlert size={16} />
          <span>{t("wilaya_shield.banner")}</span>
        </div>
        <ShieldContent />
      </DashboardPage>
    </RequireAuth>
  );
}
