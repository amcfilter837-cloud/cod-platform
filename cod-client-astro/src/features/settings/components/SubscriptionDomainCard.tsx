import { useEffect, useState } from "react";
import { Card } from "@/components/ui";
import { getSystemStatus, type SystemStatus } from "@/lib/api";
import { useT } from "@/i18n/react";

function formatDate(value: string | null): string {
  if (!value) return "—";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return parsed.toISOString().slice(0, 10);
}

export function SubscriptionDomainCard() {
  const t = useT("settings");
  const [status, setStatus] = useState<SystemStatus | null>(null);

  useEffect(() => {
    let alive = true;
    getSystemStatus()
      .then((data) => {
        if (alive) setStatus(data);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  if (!status) return null;

  const badgeClass =
    status.subscriptionStatus === "suspended" || status.isExpired
      ? "bg-red-100 text-red-800 border-red-200"
      : status.subscriptionStatus === "expiring_soon"
        ? "bg-amber-100 text-amber-800 border-amber-200"
        : "bg-emerald-100 text-emerald-800 border-emerald-200";

  return (
    <Card className="p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-foreground">{t("subscription.title")}</h2>
        <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badgeClass}`}>
          {status.remainingDays !== null
            ? t("subscription.remaining_days", { days: String(Math.max(0, status.remainingDays)) })
            : t(`subscription.status_${status.subscriptionStatus}`)}
        </span>
      </div>
      <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <dt className="text-xs text-muted-foreground">{t("subscription.store_name")}</dt>
          <dd className="mt-0.5 font-medium text-foreground">{status.storeName || status.clientSlug}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">{t("subscription.custom_domain")}</dt>
          <dd className="mt-0.5 font-medium text-foreground">{status.customDomain || "—"}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">{t("subscription.started_at")}</dt>
          <dd className="mt-0.5 font-medium text-foreground">{formatDate(status.subscriptionStartedAt)}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">{t("subscription.expires_at")}</dt>
          <dd className="mt-0.5 font-medium text-foreground">{formatDate(status.subscriptionExpiresAt)}</dd>
        </div>
      </dl>
    </Card>
  );
}
