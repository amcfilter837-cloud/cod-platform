import { useEffect, useState } from "react";
import { ShieldCheck } from "lucide-react";
import { useT } from "@/i18n/react";
import { apiFetch } from "@/lib/api";
import { Card, Select, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui";

interface AuditLogRow {
  id: string;
  actorUserId: string;
  actorName: string;
  action: string;
  targetLabel: string;
  diffSummary: string;
  createdAt: string;
}

export function StaffAuditLogCard() {
  const t = useT("team");
  const [rows, setRows] = useState<AuditLogRow[]>([]);
  const [actionFilter, setActionFilter] = useState("all");

  useEffect(() => {
    const qs = actionFilter === "all" ? "" : `?action=${encodeURIComponent(actionFilter)}`;
    void apiFetch<{ success: boolean; data: AuditLogRow[] }>(`/api/users/audit-logs${qs}`)
      .then((res) => setRows(res.data))
      .catch(() => setRows([]));
  }, [actionFilter]);

  return (
    <Card title={t("audit.title")}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <ShieldCheck size={14} className="text-emerald-600" />
          <span>{t("audit.subtitle")}</span>
        </p>
        <div className="w-56">
          <Select value={actionFilter} onChange={(e) => setActionFilter(e.target.value)}>
            <option value="all">{t("audit.filter_all")}</option>
            <option value="order.deleted">{t("audit.action_order_deleted")}</option>
            <option value="order.status_changed">{t("audit.action_order_status")}</option>
            <option value="inventory.adjusted">{t("audit.action_inventory")}</option>
            <option value="product.price_changed">{t("audit.action_product_price")}</option>
            <option value="settings.updated">{t("audit.action_settings")}</option>
          </Select>
        </div>
      </div>

      {rows.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t("audit.empty")}</p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("audit.col_actor")}</TableHead>
              <TableHead>{t("audit.col_action")}</TableHead>
              <TableHead>{t("audit.col_target")}</TableHead>
              <TableHead>{t("audit.col_diff")}</TableHead>
              <TableHead>{t("audit.col_time")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row.id}>
                <TableCell className="font-medium">{row.actorName}</TableCell>
                <TableCell className="font-mono text-xs">{row.action}</TableCell>
                <TableCell>{row.targetLabel}</TableCell>
                <TableCell className="text-xs text-muted-foreground">{row.diffSummary}</TableCell>
                <TableCell className="text-xs text-muted-foreground" dir="ltr">
                  {new Date(row.createdAt).toLocaleString()}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </Card>
  );
}
