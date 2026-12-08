import { Flag, Star } from "lucide-react";
import { useLocale, useT } from "@/i18n/react";
import { listOf, useMatchName } from "@/features/apps/order-protection/words";
import { relativeTime } from "@/lib/relative-time";
import { RowActions, TableCell, TableRow, openRowOnClick } from "@/components/ui";
import { formatMoney, orderTotal } from "@/features/orders/model";
import type { DeliveryCompany, Driver, OrderListItem } from "@/features/orders/types";
import { StageBadge } from "@/features/orders/components/StageBadge";
import { OrderDelivery } from "@/features/orders/components/OrderDelivery";
import { OrderRowActions } from "@/features/orders/components/OrderRowActions";
import { CodTrustScorePill, TrustScoreBadge } from "@/features/orders/components/OrderProtectionCard";

interface RowProps {
  order: OrderListItem;
  companies: DeliveryCompany[];
  drivers: Driver[];
  /** Present when the row can be picked for a handoff of several orders. */
  selection?: { selected: boolean; onToggle: () => void };
  onChanged: () => void | Promise<void>;
  onError: (message: string) => void;
}

function Pick({ order, selection }: Pick<RowProps, "order" | "selection">) {
  if (!selection) return null;
  return (
    <input
      type="checkbox"
      checked={selection.selected}
      onChange={selection.onToggle}
      aria-label={order.orderNumber}
      className="size-4 cursor-pointer rounded accent-[var(--primary)] pointer-coarse:size-5"
    />
  );
}

function OrderNumber({ order, className = "" }: { order: OrderListItem; className?: string }) {
  const t = useT("apps");
  const locale = useLocale();
  const matchName = useMatchName();
  const reasons = (order.flagReasons ?? []).map(matchName);
  const flagLabel = reasons.length > 0 ? t("order_protection.flag.label_because", { rules: listOf(reasons, locale) }) : t("order_protection.flag.label");
  return (
    <a
      href={`/orders/${order.id}`}
      className={`inline-flex items-center gap-1 font-medium text-foreground underline-offset-2 hover:underline ${className}`}
    >
      {order.orderNumber}
      {(order.flagged ?? 0) > 0 && (
        <span role="img" aria-label={flagLabel} title={flagLabel} className="inline-flex">
          <Flag size={12} aria-hidden="true" className="text-[var(--tone-warning-text)]" />
        </span>
      )}
      {(order.hasReview ?? 0) > 0 && <Star size={12} aria-hidden="true" className="fill-[var(--tone-warning-text)] text-[var(--tone-warning-text)]" />}
    </a>
  );
}

export function OrderDesktopRow({ order, selection, selectable = false, ...actions }: RowProps & { selectable?: boolean }) {
  const locale = useLocale();
  return (
    <TableRow
      onClick={openRowOnClick(`/orders/${order.id}`)}
      className={`cursor-pointer ${selection?.selected ? "bg-[var(--tone-info-bg)]/40" : ""}`}
    >
      {selectable && (
        <TableCell className="w-10">
          <Pick order={order} selection={selection} />
        </TableCell>
      )}
      <TableCell className="whitespace-nowrap">
        <OrderNumber order={order} />
      </TableCell>
      <TableCell className="whitespace-nowrap text-muted-foreground">
        <time dateTime={order.createdAt} title={new Date(order.createdAt).toLocaleString()}>
          {relativeTime(order.createdAt, locale)}
        </time>
      </TableCell>
      <TableCell className="max-w-52 truncate">{order.customerName}</TableCell>
      <TableCell className="whitespace-nowrap tabular-nums text-muted-foreground">
        <div className="flex flex-col gap-1 items-start">
          <span dir="ltr">{order.phone}</span>
          {order.cod_trust_score ? (
            <CodTrustScorePill codTrust={order.cod_trust_score} />
          ) : (
            order.trustScore && <TrustScoreBadge score={order.trustScore} locale={locale} />
          )}
        </div>
      </TableCell>
      <TableCell>
        <div className="flex flex-wrap items-center gap-1.5">
          <StageBadge stage={order.stage} needsAttention={order.needsAttention} />
          {(order.isQuarantined || (order.riskScore ?? 0) > 0) && (
            <span
              className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold tabular-nums ${
                (order.riskScore ?? 0) >= 70
                  ? "border-red-200 bg-red-100 text-red-700 dark:border-red-800 dark:bg-red-950/50 dark:text-red-300"
                  : (order.riskScore ?? 0) >= 40
                    ? "border-amber-200 bg-amber-100 text-amber-800 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-300"
                    : "border-emerald-200 bg-emerald-100 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300"
              }`}
            >
              {order.riskScore ?? 0}/100
            </span>
          )}
        </div>
      </TableCell>
      <TableCell className="max-w-48">
        <OrderDelivery order={order} />
      </TableCell>
      <TableCell numeric>{formatMoney(orderTotal(order), locale)}</TableCell>
      <TableCell className="w-px">
        <RowActions>
          <OrderRowActions order={order} {...actions} />
        </RowActions>
      </TableCell>
    </TableRow>
  );
}

export function OrderMobileCard({ order, selection }: Pick<RowProps, "order" | "selection">) {
  const locale = useLocale();
  return (
    <article
      onClick={openRowOnClick(`/orders/${order.id}`)}
      className="flex cursor-pointer gap-3 px-4 py-3.5 transition-colors active:bg-subtle"
    >
      {selection && (
        <div className="pt-0.5">
          <Pick order={order} selection={selection} />
        </div>
      )}
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-3">
          <OrderNumber order={order} className="text-sm font-semibold" />
          <span className="shrink-0 text-sm font-semibold tabular-nums text-foreground">{formatMoney(orderTotal(order), locale)}</span>
        </div>
        <div className="mt-1 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 text-sm">
          <span className="truncate font-medium text-foreground">{order.customerName}</span>
          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
            <span dir="ltr" className="tabular-nums text-muted-foreground">
              {order.phone}
            </span>
            {order.cod_trust_score ? (
              <CodTrustScorePill codTrust={order.cod_trust_score} />
            ) : (
              order.trustScore && <TrustScoreBadge score={order.trustScore} locale={locale} />
            )}
          </div>
        </div>
        <div className="mt-2 flex min-w-0 flex-wrap items-center gap-2">
          <StageBadge stage={order.stage} needsAttention={order.needsAttention} />
          {(order.isQuarantined || (order.riskScore ?? 0) > 0) && (
            <span
              className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold tabular-nums ${
                (order.riskScore ?? 0) >= 70
                  ? "border-red-200 bg-red-100 text-red-700 dark:border-red-800 dark:bg-red-950/50 dark:text-red-300"
                  : (order.riskScore ?? 0) >= 40
                    ? "border-amber-200 bg-amber-100 text-amber-800 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-300"
                    : "border-emerald-200 bg-emerald-100 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300"
              }`}
            >
              {order.riskScore ?? 0}/100
            </span>
          )}
          {order.shipmentKind && <OrderDelivery order={order} />}
          <time dateTime={order.createdAt} className="ms-auto shrink-0 text-xs text-muted-foreground">
            {relativeTime(order.createdAt, locale)}
          </time>
        </div>
      </div>
    </article>
  );
}
