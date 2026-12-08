import { useEffect, useState } from "react";
import { AlertCircle, AlertTriangle, Ban, Flag, ShieldCheck, UserCheck } from "lucide-react";
import { Button, Card, useConfirmDialog } from "@/components/ui";
import { canScope, useIdentity } from "@/features/auth/components/RequireAuth";
import { useLocale, useT } from "@/i18n/react";
import { decidingFirst, listOf, useMatchName } from "@/features/apps/order-protection/words";
import { notify } from "@/lib/notify";
import { addToBlockList, attemptOfOrder, type OrderAttempt } from "@/features/apps/order-protection/api";
import { AttemptSignalsLine } from "@/features/apps/order-protection/AttemptSignals";
import type { CodTrustScore, TrustScore } from "@/features/orders/types";
import { SCOPES } from "../../../../../cod-shared/rbac/scopes";

export function CodTrustScorePill({ codTrust }: { codTrust: CodTrustScore }) {
  const ordersT = useT("orders");
  const title = ordersT("cod_trust.stats_title", {
    delivered: codTrust.delivered_count,
    returned: codTrust.returned_count,
  });

  if (codTrust.score === "trusted") {
    return (
      <span
        title={title}
        className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300"
      >
        <ShieldCheck size={11} aria-hidden="true" className="shrink-0" />
        <span>{ordersT("cod_trust.trusted")}</span>
        {codTrust.delivered_count > 0 && (
          <span className="tabular-nums opacity-75">({codTrust.delivered_count})</span>
        )}
      </span>
    );
  }

  if (codTrust.score === "high_return_risk") {
    return (
      <span
        title={title}
        className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300"
      >
        <AlertTriangle size={11} aria-hidden="true" className="shrink-0" />
        <span>{ordersT("cod_trust.high_return_risk")}</span>
        {codTrust.returned_count > 0 && (
          <span className="tabular-nums opacity-75">({codTrust.returned_count})</span>
        )}
      </span>
    );
  }

  return (
    <span
      title={title}
      className="inline-flex items-center gap-1 rounded-full border border-sky-200 bg-sky-50 px-2 py-0.5 text-[11px] font-medium text-sky-700 dark:border-sky-800 dark:bg-sky-950/40 dark:text-sky-300"
    >
      <UserCheck size={11} aria-hidden="true" className="shrink-0" />
      <span>{ordersT("cod_trust.new")}</span>
    </span>
  );
}

export function TrustScoreBadge({ score, locale }: { score: TrustScore | null | undefined; locale: string }) {
  const ordersT = useT("orders");
  if (!score) return null;

  const title = locale === "ar" ? score.labelAr : locale === "fr" ? score.labelFr : score.labelEn;
  const hasHistoryIssue = score.totalReturned > 0 || score.totalCancelled > 0;
  const retourDetail =
    score.totalReturned > 0 && score.totalCancelled > 0
      ? ordersT("retour.badge_returns_cancelled", { returned: score.totalReturned, cancelled: score.totalCancelled })
      : score.totalReturned > 0
        ? ordersT("retour.badge_returns", { returned: score.totalReturned, rate: score.returnRate ?? 0 })
        : score.totalCancelled > 0
          ? ordersT("retour.badge_cancelled", { cancelled: score.totalCancelled })
          : null;

  if (score.tier === "high_risk") {
    return (
      <span
        title={title}
        className="inline-flex items-center gap-1 rounded bg-rose-50 px-2 py-0.5 text-xs font-semibold text-rose-700 border border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800"
      >
        <AlertTriangle size={12} aria-hidden="true" />
        <span>{retourDetail ?? `${score.returnRate}% returns`}</span>
      </span>
    );
  }

  if (score.tier === "moderate_risk") {
    return (
      <span
        title={title}
        className="inline-flex items-center gap-1 rounded bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-700 border border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800"
      >
        <AlertCircle size={12} aria-hidden="true" />
        <span>{retourDetail ?? `${score.returnRate}%`}</span>
      </span>
    );
  }

  if (score.tier === "trusted" && score.deliveryRate !== null) {
    return (
      <span className="inline-flex flex-wrap items-center gap-1">
        <span
          title={title}
          className="inline-flex items-center gap-1 rounded bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800"
        >
          <ShieldCheck size={12} aria-hidden="true" />
          <span>{score.deliveryRate}% {ordersT("retour.trusted")}</span>
        </span>
        {hasHistoryIssue && retourDetail && (
          <span className="inline-flex items-center gap-1 rounded bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700 border border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800">
            {retourDetail}
          </span>
        )}
      </span>
    );
  }

  return (
    <span className="inline-flex flex-wrap items-center gap-1">
      <span
        title={title}
        className="inline-flex items-center gap-1 rounded bg-muted/60 px-2 py-0.5 text-xs text-muted-foreground border border-border"
      >
        <UserCheck size={12} aria-hidden="true" />
        <span>{ordersT("retour.new_customer")}</span>
      </span>
      {hasHistoryIssue && retourDetail && (
        <span className="inline-flex items-center gap-1 rounded bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700 border border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800">
          {retourDetail}
        </span>
      )}
    </span>
  );
}

/** On an order the App screened: why it was flagged, and blocking who sent it. Nothing at all otherwise. */
export function OrderProtectionCard({ orderId }: { orderId: string }) {
  const t = useT("apps");
  const locale = useLocale();
  const matchName = useMatchName();
  const confirm = useConfirmDialog();
  const identity = useIdentity();
  const canRead = canScope(identity, SCOPES.ORDER_PROTECTION_READ);
  const canManage = canScope(identity, SCOPES.ORDER_PROTECTION_MANAGE);
  const [attempt, setAttempt] = useState<OrderAttempt | null>(null);

  useEffect(() => {
    if (!canRead) return;
    let alive = true;
    attemptOfOrder(orderId)
      .then((found) => alive && setAttempt(found))
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [canRead, orderId]);

  if (!attempt) return null;

  async function block(kind: "phone" | "ip", value: string) {
    if (kind === "ip") {
      const sure = await confirm({ title: t("order_protection.flag.block_ip_title", { value }), description: t("order_protection.block.ip_warning"), confirmLabel: t("order_protection.flag.block_ip") });
      if (!sure) return;
    }
    try {
      await addToBlockList({ kind, value, ...(attempt?.orderNumber ? { note: attempt.orderNumber } : {}) });
      notify.success(t("order_protection.spam.blocked", { phone: value }));
    } catch {
      notify.error(t("order_protection.block.add_failed"));
    }
  }

  const reasons = decidingFirst(attempt.matches, "flag").deciding.map(matchName);

  return (
    <Card title={t("names.order-protection")}>
      {/* Shared COD Trust Score & History */}
      {attempt.trustScore && (
        <div className="mb-4 rounded-lg border border-border bg-subtle p-3">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {locale === "ar" ? "مؤشر الثقة الموحد (Trust Score)" : "Shared COD Trust Score"}
            </span>
            <TrustScoreBadge score={attempt.trustScore} locale={locale} />
          </div>

          <p className="text-sm font-medium text-foreground mb-2.5">
            {locale === "ar"
              ? attempt.trustScore.labelAr
              : locale === "fr"
              ? attempt.trustScore.labelFr
              : attempt.trustScore.labelEn}
          </p>

          <div className="grid grid-cols-4 gap-2 text-center text-xs">
            <div className="rounded bg-background p-1.5 border border-border">
              <span className="block text-muted-foreground">{locale === "ar" ? "مستلم" : "Delivered"}</span>
              <span className="font-semibold text-emerald-600">{attempt.trustScore.totalDelivered}</span>
            </div>
            <div className="rounded bg-background p-1.5 border border-border">
              <span className="block text-muted-foreground">{locale === "ar" ? "مرتجع" : "Returned"}</span>
              <span className="font-semibold text-rose-600">{attempt.trustScore.totalReturned}</span>
            </div>
            <div className="rounded bg-background p-1.5 border border-border">
              <span className="block text-muted-foreground">{locale === "ar" ? "ملغي" : "Cancelled"}</span>
              <span className="font-semibold text-amber-600">{attempt.trustScore.totalCancelled}</span>
            </div>
            <div className="rounded bg-background p-1.5 border border-border">
              <span className="block text-muted-foreground">{locale === "ar" ? "نسبة التسليم" : "Success"}</span>
              <span className="font-semibold text-foreground">
                {attempt.trustScore.deliveryRate !== null ? `${attempt.trustScore.deliveryRate}%` : "—"}
              </span>
            </div>
          </div>

          {attempt.trustScore.tier === "high_risk" && (
            <div className="mt-2.5 rounded bg-rose-50 p-2 text-xs text-rose-800 border border-rose-200 dark:bg-rose-950/50 dark:text-rose-200 dark:border-rose-800">
              {locale === "ar"
                ? "⚠️ تنبيه مخاطر الإرجاع: نسبة المرتجعات لهذا الرقم مرتفعة (> 40%). يوصى بطلب تأكيد هاتفياً أو رمز OTP قبل تسليم الطرد لشركة التوصيل."
                : "⚠️ Return Risk Warning: Customer has a high historical return rate (> 40%). Phone confirmation or OTP verification recommended prior to fulfillment."}
            </div>
          )}
        </div>
      )}

      {attempt.outcome === "flagged" && reasons.length > 0 && (
        <p className="mb-3 flex items-start gap-2 text-sm text-[var(--tone-warning-text)]">
          <Flag size={15} className="mt-0.5 shrink-0" aria-hidden="true" />
          {t("order_protection.flag.because", { rules: listOf(reasons, locale) })}
        </p>
      )}
      <div className="mb-3 empty:hidden">
        <AttemptSignalsLine signals={attempt.signals} />
      </div>
      {canManage && (
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => void block("phone", attempt.phone)}>
            <Ban size={14} aria-hidden="true" />
            {t("order_protection.flag.block_phone")}
          </Button>
          {attempt.ipKey && (
            <Button variant="secondary" onClick={() => void block("ip", attempt.ipKey!)}>
              <Ban size={14} aria-hidden="true" />
              {t("order_protection.flag.block_ip")}
            </Button>
          )}
        </div>
      )}
    </Card>
  );
}
