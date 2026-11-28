import { useEffect, useState } from "react";
import { CheckCircle2, Circle, Copy, X } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { notify } from "@/lib/notify";
import { useT } from "@/i18n/react";
import { Button, Card, LinkButton } from "@/components/ui";

export interface OnboardingStatus {
  storeConfigured: boolean;
  courierConnected: boolean;
  firstProductAdded: boolean;
  firstLandingPageReady: boolean;
  latestLandingPage: {
    id: string;
    slug: string;
    publicUrl: string;
  } | null;
}

const DISMISS_KEY = "wocart_quickstart_dismissed";

export function QuickStartChecklist() {
  const t = useT("dashboard");
  const [status, setStatus] = useState<OnboardingStatus | null>(null);
  const [dismissed, setDismissed] = useState(() => {
    try {
      return window.localStorage.getItem(DISMISS_KEY) === "1";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (dismissed) return;
    let alive = true;
    apiFetch<OnboardingStatus>("/api/dashboard/onboarding-status")
      .then((data) => {
        if (alive) setStatus(data);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [dismissed]);

  if (dismissed || !status) return null;

  const steps = [
    {
      key: "store",
      done: status.storeConfigured,
      label: t("quickstart.step_store"),
      href: "/settings",
      cta: t("quickstart.cta_store"),
    },
    {
      key: "courier",
      done: status.courierConnected,
      label: t("quickstart.step_courier"),
      href: "/delivery/companies",
      cta: t("quickstart.cta_courier"),
    },
    {
      key: "product",
      done: status.firstProductAdded,
      label: t("quickstart.step_product"),
      href: "/products/new",
      cta: t("quickstart.cta_product"),
    },
    {
      key: "landing",
      done: status.firstLandingPageReady,
      label: t("quickstart.step_landing"),
      href: "/landing-pages/new",
      cta: t("quickstart.cta_landing"),
    },
  ];

  const completed = steps.filter((s) => s.done).length;
  if (completed === steps.length) return null;

  const percent = Math.round((completed / steps.length) * 100);

  function dismiss() {
    setDismissed(true);
    try {
      window.localStorage.setItem(DISMISS_KEY, "1");
    } catch {}
  }

  function copyAdLink() {
    if (!status?.latestLandingPage?.publicUrl) return;
    void navigator.clipboard?.writeText(status.latestLandingPage.publicUrl).then(() => {
      notify.success(t("quickstart.copied"));
    });
  }

  return (
    <Card className="p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-foreground">
            {t("quickstart.title", { done: String(completed), total: String(steps.length) })}
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground">{t("quickstart.subtitle")}</p>
        </div>
        <button
          type="button"
          onClick={dismiss}
          aria-label={t("quickstart.dismiss")}
          className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <X size={16} />
        </button>
      </div>

      <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-muted">
        <div
          className="h-full rounded-full bg-primary transition-all"
          style={{ width: `${percent}%` }}
        />
      </div>

      <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((step) => (
          <div
            key={step.key}
            className="flex flex-col justify-between gap-2 rounded-lg border border-border bg-background/60 p-3"
          >
            <div className="flex items-start gap-2">
              {step.done ? (
                <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-emerald-600" />
              ) : (
                <Circle size={16} className="mt-0.5 shrink-0 text-muted-foreground" />
              )}
              <span className={`text-xs font-medium ${step.done ? "line-through text-muted-foreground" : "text-foreground"}`}>
                {step.label}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {!step.done && (
                <LinkButton href={step.href} size="sm" variant="outline">
                  {step.cta}
                </LinkButton>
              )}
              {step.key === "landing" && status.latestLandingPage && (
                <Button type="button" size="sm" variant="outline" onClick={copyAdLink}>
                  <Copy size={12} />
                  {t("quickstart.copy_ad_link")}
                </Button>
              )}
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
