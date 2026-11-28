import { useEffect, useState } from "react";
import { getSystemStatus, type SystemStatus } from "@/lib/api";
import { useT } from "@/i18n/react";

function whatsappHref(phone: string, text: string): string {
  const digits = phone.replace(/[^\d]/g, "");
  const query = encodeURIComponent(text);
  return digits ? `https://wa.me/${digits}?text=${query}` : `https://wa.me/?text=${query}`;
}

export function SystemStatusBanners() {
  const t = useT("common");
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

  if (status.demoMode) {
    return (
      <div className="sticky top-0 z-[70] flex flex-wrap items-center justify-between gap-2 border-b border-amber-300 bg-amber-50 px-4 py-2 text-xs font-medium text-amber-950">
        <span>{t("demo_banner_text")}</span>
        <a
          href={whatsappHref(status.agencyWhatsapp, t("demo_banner_whatsapp_prefill"))}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center rounded-md bg-amber-600 px-3 py-1 text-xs font-semibold text-white hover:bg-amber-700"
        >
          {t("demo_banner_cta")}
        </a>
      </div>
    );
  }

  if (status.isExpired || status.subscriptionStatus === "suspended") {
    return (
      <div className="fixed inset-0 z-[90] flex items-center justify-center bg-background/95 p-6 backdrop-blur-sm">
        <div className="max-w-md rounded-xl border border-border bg-card p-6 text-center shadow-lg">
          <h2 className="text-lg font-bold text-foreground">{t("subscription_expired_title")}</h2>
          <p className="mt-2 text-sm text-muted-foreground">{t("subscription_expired_body")}</p>
          {status.agencyWhatsapp && (
            <a
              href={whatsappHref(status.agencyWhatsapp, t("subscription_renew_whatsapp_prefill"))}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90"
            >
              {t("subscription_renew_cta")}
            </a>
          )}
        </div>
      </div>
    );
  }

  if (status.subscriptionStatus === "expiring_soon" && status.remainingDays !== null && status.remainingDays <= 30) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-300 bg-amber-50 px-4 py-2 text-xs font-medium text-amber-950">
        <span>{t("subscription_expiring_banner", { days: String(Math.max(1, status.remainingDays)) })}</span>
        {status.agencyWhatsapp && (
          <a
            href={whatsappHref(status.agencyWhatsapp, t("subscription_renew_whatsapp_prefill"))}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center rounded-md bg-amber-600 px-3 py-1 text-xs font-semibold text-white hover:bg-amber-700"
          >
            {t("subscription_renew_cta")}
          </a>
        )}
      </div>
    );
  }

  return null;
}
