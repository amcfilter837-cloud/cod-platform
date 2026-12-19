import { useEffect, useState } from "react";
import { Check, LayoutDashboard, Save } from "lucide-react";
import { Alert, Button, Card } from "@/components/ui";
import { useT } from "@/i18n/react";
import { notify } from "@/lib/notify";
import {
  applyDashboardLayout,
  getDashboardLayout,
  readCachedDashboardLayout,
  saveDashboardLayout,
  type DashboardLayoutMode,
} from "@/features/settings/dashboard-layout-api";

export function DashboardLayoutSwitcherCard() {
  const t = useT("settings");
  const [selected, setSelected] = useState<DashboardLayoutMode>(() => readCachedDashboardLayout());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    getDashboardLayout()
      .then((mode) => {
        if (alive) setSelected(mode);
      })
      .catch(() => {
        if (alive) setError(t("social_contact.error_load"));
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, []);

  async function handleSave() {
    setSaving(true);
    try {
      const saved = await saveDashboardLayout(selected);
      setSelected(saved);
      notify.success(t("social_contact.saved"));
    } catch {
      notify.error(t("social_contact.error_save"));
    } finally {
      setSaving(false);
    }
  }

  function handleSelect(mode: DashboardLayoutMode) {
    setSelected(mode);
    applyDashboardLayout(mode);
  }

  if (loading) return <div className="h-48 shimmer rounded-xl" />;

  return (
    <Card>
      <div className="space-y-5">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <LayoutDashboard size={18} aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-base font-semibold">Dashboard & Sidebar Layout</h2>
            <p className="text-sm text-muted-foreground">
              Switch between Classic and Shopify-inspired admin shells per store.
            </p>
          </div>
        </div>

        {error && (
          <Alert role="alert" tone="critical">
            {error}
          </Alert>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {(
            [
              {
                id: "classic" as const,
                title: "Classic",
                desc: "Existing dashboard sidebar, surface tokens, and card layout.",
                swatchBg: "bg-card",
                swatchBar: "bg-sidebar",
                swatchAccent: "bg-foreground/15",
              },
              {
                id: "shopify" as const,
                title: "Shopify",
                desc: "Neutral #F1F1F1 canvas, crisp #EBEBEB sidebar, high-contrast pills.",
                swatchBg: "bg-[#F1F1F1]",
                swatchBar: "bg-[#EBEBEB]",
                swatchAccent: "bg-[#222222]/25",
              },
              {
                id: "etsy" as const,
                title: "Etsy",
                desc: "Warm #FAF9F6 canvas, editorial sidebar, terracotta #F1641E accent.",
                swatchBg: "bg-[#FAF9F6]",
                swatchBar: "bg-[#F4EFEA]",
                swatchAccent: "bg-[#F1641E]",
              },
              {
                id: "amazon" as const,
                title: "Amazon",
                desc: "High-density #EAEDED canvas, navy #131921/#232F3E shell, amber #FF9900 accent.",
                swatchBg: "bg-[#EAEDED]",
                swatchBar: "bg-[#232F3E]",
                swatchAccent: "bg-[#FF9900]",
              },
              {
                id: "stripe" as const,
                title: "Stripe",
                desc: "Pure white canvas, hairline #E6E8EB borders, indigo #635BFF accent.",
                swatchBg: "bg-[#FFFFFF]",
                swatchBar: "bg-[#F7F9FC]",
                swatchAccent: "bg-[#635BFF]",
              },
              {
                id: "noon" as const,
                title: "Noon",
                desc: "Bright white RTL-first canvas, slate #404553 ink, yellow #FEEE00 accent.",
                swatchBg: "bg-[#FFFFFF]",
                swatchBar: "bg-[#F9FAFB]",
                swatchAccent: "bg-[#FEEE00]",
              },
              {
                id: "apple" as const,
                title: "Apple",
                desc: "Airy translucent frosted glass shell with calm neutral typography.",
                swatchBg: "bg-[#F5F5F7]",
                swatchBar: "bg-white/70",
                swatchAccent: "bg-[#0071E3]",
              },
            ]
          ).map((option) => {
            const active = selected === option.id;
            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={active}
                onClick={() => handleSelect(option.id)}
                className={`flex min-h-[44px] flex-col gap-3 rounded-xl border p-4 text-start transition-colors ${
                  active
                    ? "border-primary bg-primary/5 ring-1 ring-primary"
                    : "border-border bg-card hover:bg-muted/40"
                }`}
              >
                <div className={`flex h-20 w-full overflow-hidden rounded-lg border border-border ${option.swatchBg}`}>
                  <div className={`w-1/4 border-e border-border ${option.swatchBar}`} />
                  <div className="flex flex-1 flex-col gap-1.5 p-2">
                    <div className={`h-2.5 w-1/2 rounded ${option.swatchAccent}`} />
                    <div className="h-6 w-full rounded bg-foreground/10" />
                    <div className="h-4 w-3/4 rounded bg-foreground/10" />
                  </div>
                </div>
                <div className="flex w-full items-center justify-between gap-2">
                  <span className="font-semibold text-foreground">{option.title}</span>
                  {active && (
                    <span className="inline-flex size-6 items-center justify-center rounded-full bg-primary text-primary-foreground">
                      <Check size={14} aria-hidden="true" />
                    </span>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">{option.desc}</p>
              </button>
            );
          })}
        </div>

        <div className="flex justify-end">
          <Button type="button" onClick={handleSave} disabled={saving}>
            <Save size={16} />
            <span>{saving ? t("store.saving") : t("social_contact.save_btn")}</span>
          </Button>
        </div>
      </div>
    </Card>
  );
}
