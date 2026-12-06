import { useEffect, useMemo, useState } from "react";
import { ArrowRight, CheckCircle2, FlaskConical, Plus, Sparkles, Trophy, X } from "lucide-react";
import { canScope, useIdentity } from "@/features/auth/components/RequireAuth";
import { createAbTest, listAbTests, listLandingPages, updateAbTest } from "@/features/landing-pages/api";
import { getAllUnifiedTemplates } from "@/features/landing-pages/template-registry";
import type { AbTestFunnelMetrics, AbTestItem, LandingPageListItem } from "@/features/landing-pages/types";
import { Alert, Badge, Button, Card, EmptyState, Select } from "@/components/ui";
import { useLocale, useT } from "@/i18n/react";
import { notify } from "@/lib/notify";
import { SCOPES } from "../../../../../cod-shared/rbac/scopes";

const EMPTY_METRICS: AbTestFunnelMetrics = {
  view: 0,
  motion_interact: 0,
  phone_start: 0,
  purchase: 0,
};

function conversionPercent(metrics: AbTestFunnelMetrics): string {
  if (!metrics.view) return "0.0%";
  return `${((metrics.purchase / metrics.view) * 100).toFixed(1)}%`;
}

function VariantFunnelCard({
  label,
  templateName,
  metrics,
  isWinner,
  canApprove,
  busy,
  onApprove,
}: {
  label: string;
  templateName: string;
  metrics: AbTestFunnelMetrics;
  isWinner: boolean;
  canApprove: boolean;
  busy: boolean;
  onApprove: () => void;
}) {
  const t = useT("landing-pages");
  const locale = useLocale();
  const rate = conversionPercent(metrics);

  return (
    <div
      className={`rounded-xl border p-4 transition-colors ${
        isWinner
          ? "border-emerald-300 bg-emerald-50/40 dark:border-emerald-800 dark:bg-emerald-950/20"
          : "border-border bg-card"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Badge tone={isWinner ? "success" : "neutral"}>{label}</Badge>
            {isWinner && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                <Trophy size={13} aria-hidden="true" />
                {t("ab_test.winner_badge")}
              </span>
            )}
          </div>
          <p className="mt-1.5 truncate text-sm font-semibold text-foreground">{templateName}</p>
        </div>
        {canApprove && (
          <Button
            type="button"
            size="sm"
            variant="secondary"
            disabled={busy}
            onClick={onApprove}
            className="shrink-0"
          >
            <CheckCircle2 size={14} aria-hidden="true" />
            {t("ab_test.approve_winner")}
          </Button>
        )}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <div className="rounded-lg bg-muted/40 p-2.5">
          <p className="text-[11px] text-muted-foreground">{t("ab_test.funnel.views")}</p>
          <p className="mt-0.5 text-base font-bold tabular-nums text-foreground">
            {metrics.view.toLocaleString(locale)}
          </p>
        </div>
        <div className="rounded-lg bg-muted/40 p-2.5">
          <p className="text-[11px] text-muted-foreground">{t("ab_test.funnel.motion_interact")}</p>
          <p className="mt-0.5 text-base font-bold tabular-nums text-foreground">
            {metrics.motion_interact.toLocaleString(locale)}
          </p>
        </div>
        <div className="rounded-lg bg-muted/40 p-2.5">
          <p className="text-[11px] text-muted-foreground">{t("ab_test.funnel.phone_start")}</p>
          <p className="mt-0.5 text-base font-bold tabular-nums text-foreground">
            {metrics.phone_start.toLocaleString(locale)}
          </p>
        </div>
        <div className="rounded-lg bg-primary/10 p-2.5">
          <p className="text-[11px] text-primary">{t("ab_test.funnel.confirmed_rate")}</p>
          <p className="mt-0.5 text-base font-bold tabular-nums text-primary">{rate}</p>
        </div>
      </div>

      <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground">
        <span>{t("ab_test.funnel.views")}</span>
        <ArrowRight size={11} className="rtl:rotate-180" aria-hidden="true" />
        <span>{t("ab_test.funnel.motion_interact")}</span>
        <ArrowRight size={11} className="rtl:rotate-180" aria-hidden="true" />
        <span>{t("ab_test.funnel.phone_start")}</span>
        <ArrowRight size={11} className="rtl:rotate-180" aria-hidden="true" />
        <span className="font-semibold text-foreground">{t("ab_test.funnel.confirmed_rate")}</span>
      </div>
    </div>
  );
}

export function AbSplitTestPanel() {
  const t = useT("landing-pages");
  const common = useT("common");
  const locale = useLocale();
  const identity = useIdentity();

  const canRead = canScope(identity, SCOPES.LANDING_PAGES_READ);
  const canManage = canScope(identity, SCOPES.LANDING_PAGES_MANAGE);

  const templates = useMemo(() => getAllUnifiedTemplates(), []);
  const templateLabel = useMemo(() => {
    const map = new Map<string, string>();
    for (const entry of templates) {
      const name = locale === "ar" ? entry.nameAr : locale === "fr" ? entry.nameFr : entry.nameEn;
      map.set(entry.id, name);
    }
    return map;
  }, [templates, locale]);

  const [tests, setTests] = useState<AbTestItem[] | null>(null);
  const [pages, setPages] = useState<LandingPageListItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  const [targetType, setTargetType] = useState<"storefront" | "landing_page">("storefront");
  const [targetId, setTargetId] = useState<string>("");
  const [variantA, setVariantA] = useState<string>(templates[0]?.id ?? "");
  const [variantB, setVariantB] = useState<string>(templates[1]?.id ?? templates[0]?.id ?? "");

  async function load() {
    if (!canRead) return;
    setError(null);
    try {
      const [testList, lpList] = await Promise.all([listAbTests(), listLandingPages()]);
      setTests(testList);
      setPages(lpList);
      if (lpList.length > 0 && !targetId) {
        setTargetId(lpList[0].id);
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    }
  }

  useEffect(() => {
    void load();
  }, [canRead]);

  async function handleCreate() {
    if (!variantA || !variantB || variantA === variantB) {
      notify.error(t("ab_test.same_template_error"));
      return;
    }
    setCreating(true);
    try {
      await createAbTest({
        target_type: targetType,
        target_id: targetType === "landing_page" ? targetId || null : null,
        variant_a_template: variantA,
        variant_b_template: variantB,
        traffic_split: 50,
      });
      notify.success(t("ab_test.created"));
      setModalOpen(false);
      await load();
    } catch (cause) {
      notify.error(cause instanceof Error ? cause.message : common("feedback.action_failed"));
    } finally {
      setCreating(false);
    }
  }

  async function handleApproveWinner(test: AbTestItem, winnerTemplate: string) {
    setBusyId(test.id);
    try {
      await updateAbTest(test.id, {
        status: "completed",
        winner_template: winnerTemplate,
      });
      notify.success(t("ab_test.winner_approved"));
      await load();
    } catch (cause) {
      notify.error(cause instanceof Error ? cause.message : common("feedback.action_failed"));
    } finally {
      setBusyId(null);
    }
  }

  if (!canRead) return null;

  return (
    <Card
      title={t("ab_test.title")}
      subtitle={t("ab_test.subtitle")}
      action={
        canManage ? (
          <Button type="button" size="sm" onClick={() => setModalOpen((prev) => !prev)}>
            <Plus size={14} aria-hidden="true" />
            {t("ab_test.new_btn")}
          </Button>
        ) : undefined
      }
    >
      {error && (
        <Alert tone="critical" className="mb-4">
          {error}
        </Alert>
      )}

      {modalOpen && (
        <div className="mb-5 rounded-xl border border-primary/25 bg-primary/[0.03] p-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <Sparkles size={16} className="text-primary" aria-hidden="true" />
              <span>{t("ab_test.create_title")}</span>
              <Badge tone="info">50% / 50%</Badge>
            </div>
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              aria-label={common("cancel")}
              className="rounded-md p-1 text-muted-foreground hover:bg-muted"
            >
              <X size={15} />
            </button>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <label className="space-y-1 text-xs font-medium text-foreground">
              <span>{t("ab_test.target_label")}</span>
              <Select
                value={targetType}
                onChange={(e) => setTargetType(e.currentTarget.value as "storefront" | "landing_page")}
              >
                <option value="storefront">{t("ab_test.target_storefront")}</option>
                <option value="landing_page">{t("ab_test.target_landing_page")}</option>
              </Select>
            </label>

            {targetType === "landing_page" && (
              <label className="space-y-1 text-xs font-medium text-foreground">
                <span>{t("ab_test.landing_page_label")}</span>
                <Select value={targetId} onChange={(e) => setTargetId(e.currentTarget.value)}>
                  {pages.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </Select>
              </label>
            )}

            <label className="space-y-1 text-xs font-medium text-foreground">
              <span>{t("ab_test.variant_a")}</span>
              <Select value={variantA} onChange={(e) => setVariantA(e.currentTarget.value)}>
                {templates.map((tpl) => (
                  <option key={tpl.id} value={tpl.id}>
                    {templateLabel.get(tpl.id) ?? tpl.id}
                  </option>
                ))}
              </Select>
            </label>

            <label className="space-y-1 text-xs font-medium text-foreground">
              <span>{t("ab_test.variant_b")}</span>
              <Select value={variantB} onChange={(e) => setVariantB(e.currentTarget.value)}>
                {templates.map((tpl) => (
                  <option key={tpl.id} value={tpl.id}>
                    {templateLabel.get(tpl.id) ?? tpl.id}
                  </option>
                ))}
              </Select>
            </label>
          </div>

          <div className="mt-4 flex justify-end gap-2">
            <Button type="button" variant="ghost" size="sm" onClick={() => setModalOpen(false)}>
              {common("cancel")}
            </Button>
            <Button type="button" size="sm" disabled={creating} onClick={() => void handleCreate()}>
              {t("ab_test.start_btn")}
            </Button>
          </div>
        </div>
      )}

      {tests === null ? (
        <div className="h-28 shimmer rounded-xl" />
      ) : tests.length === 0 ? (
        <EmptyState
          icon={<FlaskConical size={22} />}
          title={t("ab_test.empty_title")}
          description={t("ab_test.empty_description")}
        />
      ) : (
        <div className="space-y-4">
          {tests.map((test) => {
            const metricsA = test.metrics?.[test.variant_a_template] ?? EMPTY_METRICS;
            const metricsB = test.metrics?.[test.variant_b_template] ?? EMPTY_METRICS;
            const isActive = test.status === "active";
            const canApprove = isActive && canManage;

            return (
              <div key={test.id} className="rounded-xl border border-border bg-muted/20 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone={isActive ? "info" : "success"}>
                      {isActive ? t("ab_test.status_active") : t("ab_test.status_completed")}
                    </Badge>
                    <span className="text-xs font-medium text-muted-foreground">
                      {test.target_type === "storefront"
                        ? t("ab_test.target_storefront")
                        : t("ab_test.target_landing_page")}
                    </span>
                    <span className="text-xs text-muted-foreground tabular-nums">
                      ({test.traffic_split}% / {100 - test.traffic_split}%)
                    </span>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(new Date(test.created_at))}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                  <VariantFunnelCard
                    label="A"
                    templateName={templateLabel.get(test.variant_a_template) ?? test.variant_a_template}
                    metrics={metricsA}
                    isWinner={test.winner_template === test.variant_a_template}
                    canApprove={canApprove}
                    busy={busyId === test.id}
                    onApprove={() => void handleApproveWinner(test, test.variant_a_template)}
                  />
                  <VariantFunnelCard
                    label="B"
                    templateName={templateLabel.get(test.variant_b_template) ?? test.variant_b_template}
                    metrics={metricsB}
                    isWinner={test.winner_template === test.variant_b_template}
                    canApprove={canApprove}
                    busy={busyId === test.id}
                    onApprove={() => void handleApproveWinner(test, test.variant_b_template)}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}
