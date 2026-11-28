import { useState, useId } from "react";
import { Plus, Trash2, Megaphone, TrendingUp, AlertCircle, ShoppingBag } from "lucide-react";
import {
  Card,
  Button,
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
  Select,
  useConfirmDialog,
} from "@/components/ui";
import { useT } from "@/i18n/react";
import type { AdSpendEntryItem, ProfitAnalyticsResult } from "../types";
import { deleteAdSpend } from "../api";
import { AddAdSpendModal } from "./AddAdSpendModal";

interface RealProfitTabProps {
  data: ProfitAnalyticsResult | null;
  adSpendEntries: AdSpendEntryItem[];
  selectedProductId: string;
  onSelectProduct: (productId: string) => void;
  products: Array<{ id: string; name: string }>;
  onRefresh: () => void;
}

export function RealProfitTab({
  data,
  adSpendEntries,
  selectedProductId,
  onSelectProduct,
  products,
  onRefresh,
}: RealProfitTabProps) {
  const t = useT("analytics");
  const common = useT("common");
  const confirm = useConfirmDialog();
  const [modalOpen, setModalOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const productFilterId = useId();

  const handleDeleteAdSpend = async (id: string) => {
    if (
      !(await confirm({
        title: t("profit.ad_delete_confirm"),
        confirmLabel: common("delete"),
        tone: "danger",
      }))
    ) {
      return;
    }
    try {
      setDeletingId(id);
      await deleteAdSpend(id);
      onRefresh();
    } catch (err) {
      console.error("ad_spend_delete_error", err);
    } finally {
      setDeletingId(null);
    }
  };

  const productList = data?.productBreakdown ?? [];

  return (
    <div className="space-y-6">
      {/* Action / Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border/70 bg-card p-4 shadow-xs">
        <div className="flex items-center gap-3">
          <label htmlFor={productFilterId} className="text-sm font-medium text-muted-foreground">
            {t("profit.ad_product")}:
          </label>
          <div className="w-56">
            <Select
              id={productFilterId}
              value={selectedProductId}
              onChange={(e) => onSelectProduct(e.target.value)}
            >
              <option value="">{t("profit.filter_all")}</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </Select>
          </div>
        </div>

        <Button onClick={() => setModalOpen(true)} className="flex items-center gap-2">
          <Plus className="h-4 w-4" />
          <span>{t("profit.btn_add_ad_spend")}</span>
        </Button>
      </div>

      {/* Product Profitability Breakdown Table */}
      <Card title={t("profit.breakdown_title")}>
        {productList.length === 0 ? (
          <div className="py-12 text-center text-sm text-muted-foreground">
            <ShoppingBag className="mx-auto mb-3 h-8 w-8 opacity-40" />
            <p>{t("profit.no_breakdown_data")}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("profit.col_product")}</TableHead>
                  <TableHead className="text-center">{t("profit.col_delivered")}</TableHead>
                  <TableHead className="text-center">{t("profit.col_returned")}</TableHead>
                  <TableHead className="text-end">{t("profit.col_revenue")}</TableHead>
                  <TableHead className="text-end">{t("profit.col_cogs")}</TableHead>
                  <TableHead className="text-end">{t("profit.col_packaging")}</TableHead>
                  <TableHead className="text-end">{t("profit.col_ad_spend")}</TableHead>
                  <TableHead className="text-end">{t("profit.col_return_loss")}</TableHead>
                  <TableHead className="text-end">{t("profit.col_net_profit")}</TableHead>
                  <TableHead className="text-center">{t("profit.col_margin")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {productList.map((item) => {
                  const isPositive = item.netProfitDzd >= 0;
                  return (
                    <TableRow key={item.productId}>
                      <TableCell className="font-semibold text-foreground">
                        {item.productName}
                      </TableCell>
                      <TableCell className="text-center font-medium text-emerald-600 dark:text-emerald-400">
                        {item.unitsDelivered}
                      </TableCell>
                      <TableCell className="text-center font-medium text-rose-600 dark:text-rose-400">
                        {item.unitsReturned}
                      </TableCell>
                      <TableCell className="text-end font-medium">
                        {item.revenueDzd.toLocaleString()} {common("currency.symbol")}
                      </TableCell>
                      <TableCell className="text-end text-muted-foreground">
                        {item.cogsDzd.toLocaleString()} {common("currency.symbol")}
                      </TableCell>
                      <TableCell className="text-end text-muted-foreground">
                        {item.packagingDzd.toLocaleString()} {common("currency.symbol")}
                      </TableCell>
                      <TableCell className="text-end text-muted-foreground">
                        {item.adSpendDzd.toLocaleString()} {common("currency.symbol")}
                      </TableCell>
                      <TableCell className="text-end text-muted-foreground">
                        {item.returnLossDzd.toLocaleString()} {common("currency.symbol")}
                      </TableCell>
                      <TableCell className={`text-end font-bold ${isPositive ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`}>
                        {isPositive ? "+" : ""}
                        {item.netProfitDzd.toLocaleString()} {common("currency.symbol")}
                      </TableCell>
                      <TableCell className="text-center">
                        <span
                          className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                            isPositive
                              ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                              : "bg-rose-500/10 text-rose-700 dark:text-rose-300"
                          }`}
                        >
                          {item.marginPercent}%
                        </span>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </Card>

      {/* Ad Spend History Log */}
      <Card title={t("profit.ad_history_title")}>
        {adSpendEntries.length === 0 ? (
          <div className="py-8 text-center text-sm text-muted-foreground">
            <Megaphone className="mx-auto mb-2 h-7 w-7 opacity-40" />
            <p>{t("profit.ad_no_entries")}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("profit.ad_date")}</TableHead>
                  <TableHead>{t("profit.ad_platform")}</TableHead>
                  <TableHead>{t("profit.ad_product")}</TableHead>
                  <TableHead className="text-end">{t("profit.ad_amount_dzd")}</TableHead>
                  <TableHead>{t("profit.ad_notes")}</TableHead>
                  <TableHead className="w-16"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {adSpendEntries.map((entry) => (
                  <TableRow key={entry.id}>
                    <TableCell className="font-mono text-xs">{entry.date}</TableCell>
                    <TableCell className="capitalize font-medium">{entry.platform}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {entry.productName || t("profit.ad_product_all")}
                    </TableCell>
                    <TableCell className="text-end font-semibold text-foreground">
                      {entry.amountDzd.toLocaleString()} {common("currency.symbol")}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {entry.notes || "—"}
                    </TableCell>
                    <TableCell className="text-end">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteAdSpend(entry.id)}
                        disabled={deletingId === entry.id}
                        className="text-rose-600 hover:text-rose-700 hover:bg-rose-500/10"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </Card>

      {/* Add Ad Spend Modal */}
      <AddAdSpendModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSuccess={onRefresh}
        products={products}
      />
    </div>
  );
}
