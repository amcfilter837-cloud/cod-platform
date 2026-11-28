import { useEffect, useState, type SyntheticEvent } from "react";
import { Plus, Ticket, Trash2 } from "lucide-react";
import { canScope, RequireAuth, useIdentity } from "@/features/auth/components/RequireAuth";
import { DashboardPage } from "@/components/layout/page";
import {
  Alert,
  Badge,
  Button,
  Card,
  Field,
  Input,
  PageHeader,
  Select,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui";
import { useLocale, useT } from "@/i18n/react";
import { notify } from "@/lib/notify";
import { formatMoney } from "@/features/orders/model";
import { SCOPES } from "../../../../../cod-shared/rbac/scopes";
import {
  createPromoCode,
  deletePromoCode,
  listPromoCodes,
  updatePromoCode,
  type PromoCodeItem,
  type PromoDiscountType,
} from "@/features/marketing/promo-codes-api";

function InfluencerCouponsView() {
  const t = useT("coupons");
  const common = useT("common");
  const auth = useT("auth");
  const locale = useLocale();
  const identity = useIdentity();

  const canRead = canScope(identity, SCOPES.COUPONS_READ);
  const canManage = canScope(identity, SCOPES.COUPONS_MANAGE);

  const [items, setItems] = useState<PromoCodeItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [code, setCode] = useState("");
  const [influencerName, setInfluencerName] = useState("");
  const [discountType, setDiscountType] = useState<PromoDiscountType>("percentage");
  const [discountValue, setDiscountValue] = useState("10");
  const [minOrderDzd, setMinOrderDzd] = useState("0");
  const [maxUses, setMaxUses] = useState("");
  const [expiresAt, setExpiresAt] = useState("");

  async function load() {
    setLoading(true);
    setError(null);
    try {
      setItems(await listPromoCodes());
    } catch {
      setError(t("error_load"));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (canRead) void load();
  }, [canRead]);

  if (!canRead) {
    return (
      <Alert role="alert" tone="critical">
        {auth("no_access")}
      </Alert>
    );
  }

  async function handleCreate(e: SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!code.trim() || !influencerName.trim()) return;
    setSubmitting(true);
    try {
      const created = await createPromoCode({
        code: code.trim().toUpperCase(),
        influencerName: influencerName.trim(),
        discountType,
        discountValue: discountType === "free_shipping" ? 0 : Number(discountValue) || 0,
        minOrderDzd: Number(minOrderDzd) || 0,
        maxUses: maxUses.trim() ? Number(maxUses) : null,
        expiresAt: expiresAt.trim() ? expiresAt.trim() : null,
        isActive: true,
      });
      setItems((prev) => [
        { ...created, deliveredOrdersCount: 0, totalSalesDzd: 0 },
        ...prev,
      ]);
      setCode("");
      setInfluencerName("");
      setMaxUses("");
      setExpiresAt("");
      notify.success(t("form.success_add"));
    } catch {
      notify.error(t("error_generic"));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleToggle(item: PromoCodeItem) {
    try {
      const updated = await updatePromoCode(item.id, { isActive: !item.isActive });
      setItems((prev) =>
        prev.map((row) => (row.id === item.id ? { ...row, isActive: updated.isActive } : row))
      );
      notify.success(common("feedback.updated"));
    } catch {
      notify.error(t("error_generic"));
    }
  }

  async function handleDelete(item: PromoCodeItem) {
    try {
      await deletePromoCode(item.id);
      setItems((prev) => prev.filter((row) => row.id !== item.id));
      notify.success(common("feedback.deleted"));
    } catch {
      notify.error(t("error_generic"));
    }
  }

  function formatDiscount(item: PromoCodeItem) {
    if (item.discountType === "free_shipping") return t("influencer.type_free_shipping");
    if (item.discountType === "percentage") return `${item.discountValue}%`;
    return formatMoney(item.discountValue, locale);
  }

  return (
    <div className="space-y-6">
      <PageHeader title={t("influencer.page_title")} subtitle={t("influencer.page_subtitle")} />

      {error && (
        <Alert role="alert" tone="critical">
          {error}
        </Alert>
      )}

      {canManage && (
        <Card>
          <form onSubmit={handleCreate} className="space-y-4">
            <h2 className="flex items-center gap-2 text-base font-semibold">
              <Ticket size={18} />
              <span>{t("influencer.create_title")}</span>
            </h2>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <Field label={t("influencer.code")}>
                <Input
                  value={code}
                  onChange={(e) => setCode(e.currentTarget.value.toUpperCase())}
                  placeholder={t("influencer.code_placeholder")}
                  required
                  disabled={submitting}
                />
              </Field>
              <Field label={t("influencer.influencer_name")}>
                <Input
                  value={influencerName}
                  onChange={(e) => setInfluencerName(e.currentTarget.value)}
                  placeholder={t("influencer.influencer_placeholder")}
                  required
                  disabled={submitting}
                />
              </Field>
              <Field label={t("influencer.discount_type")}>
                <Select
                  value={discountType}
                  onChange={(e) => setDiscountType(e.target.value as PromoDiscountType)}
                  disabled={submitting}
                >
                  <option value="percentage">{t("influencer.type_percentage")}</option>
                  <option value="fixed_dzd">{t("influencer.type_fixed_dzd")}</option>
                  <option value="free_shipping">{t("influencer.type_free_shipping")}</option>
                </Select>
              </Field>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
              {discountType !== "free_shipping" && (
                <Field label={t("influencer.discount_value")}>
                  <Input
                    type="number"
                    min={1}
                    max={discountType === "percentage" ? 100 : undefined}
                    value={discountValue}
                    onChange={(e) => setDiscountValue(e.currentTarget.value)}
                    disabled={submitting}
                  />
                </Field>
              )}
              <Field label={t("influencer.min_order_dzd")}>
                <Input
                  type="number"
                  min={0}
                  value={minOrderDzd}
                  onChange={(e) => setMinOrderDzd(e.currentTarget.value)}
                  disabled={submitting}
                />
              </Field>
              <Field label={t("influencer.max_uses")}>
                <Input
                  type="number"
                  min={1}
                  value={maxUses}
                  onChange={(e) => setMaxUses(e.currentTarget.value)}
                  disabled={submitting}
                />
              </Field>
              <Field label={t("influencer.expires_at")}>
                <Input
                  type="date"
                  value={expiresAt}
                  onChange={(e) => setExpiresAt(e.currentTarget.value)}
                  disabled={submitting}
                />
              </Field>
            </div>

            <div className="flex justify-end">
              <Button type="submit" disabled={submitting}>
                <Plus size={16} />
                <span>{t("influencer.create_btn")}</span>
              </Button>
            </div>
          </form>
        </Card>
      )}

      <Card>
        <h2 className="mb-4 text-base font-semibold">{t("influencer.table_title")}</h2>
        {loading ? (
          <div className="h-32 shimmer rounded-lg" />
        ) : items.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">{t("influencer.empty")}</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("influencer.col_code")}</TableHead>
                <TableHead>{t("influencer.col_influencer")}</TableHead>
                <TableHead>{t("influencer.col_discount")}</TableHead>
                <TableHead>{t("influencer.col_uses")}</TableHead>
                <TableHead>{t("influencer.col_delivered")}</TableHead>
                <TableHead>{t("influencer.col_sales")}</TableHead>
                <TableHead>{t("influencer.col_status")}</TableHead>
                {canManage && <TableHead>{t("influencer.col_actions")}</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-mono font-bold">{item.code}</TableCell>
                  <TableCell>{item.influencerName}</TableCell>
                  <TableCell>
                    <Badge tone="neutral">{formatDiscount(item)}</Badge>
                  </TableCell>
                  <TableCell className="tabular-nums">
                    {item.maxUses ? `${item.usedCount} / ${item.maxUses}` : item.usedCount}
                  </TableCell>
                  <TableCell className="tabular-nums font-semibold">{item.deliveredOrdersCount}</TableCell>
                  <TableCell className="tabular-nums font-semibold">
                    {formatMoney(item.totalSalesDzd, locale)}
                  </TableCell>
                  <TableCell>
                    {canManage ? (
                      <Switch
                        checked={item.isActive}
                        onChange={() => void handleToggle(item)}
                      />
                    ) : (
                      <Badge tone={item.isActive ? "success" : "neutral"}>
                        {item.isActive ? t("state.live") : t("state.inactive")}
                      </Badge>
                    )}
                  </TableCell>
                  {canManage && (
                    <TableCell>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => void handleDelete(item)}
                      >
                        <Trash2 size={14} />
                      </Button>
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Card>
    </div>
  );
}

export default function InfluencerCouponsPageApp() {
  return (
    <RequireAuth>
      <DashboardPage>
        <InfluencerCouponsView />
      </DashboardPage>
    </RequireAuth>
  );
}
