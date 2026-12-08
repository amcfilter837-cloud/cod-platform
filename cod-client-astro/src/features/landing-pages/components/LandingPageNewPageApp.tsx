import { useEffect, useState } from "react";
import { ArrowLeft, Check, LayoutTemplate, Loader2, Search, Sparkles } from "lucide-react";
import { canScope, RequireAuth, useIdentity } from "@/features/auth/components/RequireAuth";
import { DashboardPage } from "@/components/layout/page";
import { Alert, Badge, PageHeader, Skeleton } from "@/components/ui";
import { useLocale, useT } from "@/i18n/react";
import { SCOPES } from "../../../../../cod-shared/rbac/scopes";
import {
  LANDING_TEMPLATES,
  cloneTemplateDocument,
  type LandingTemplateId,
} from "../../../../../cod-shared/landing-pages/builder";
import { listProducts } from "@/features/products/api";
import { formatMoneyValue } from "@/features/products/model";
import type { Product } from "@/features/products/types";
import { createLandingPage } from "@/features/landing-pages/api";
import { landingPageErrorMessage } from "@/features/landing-pages/model";
import { notify } from "@/lib/notify";
import { resolveStorefrontBaseUrl } from "@/lib/storefront-url";
import { AiLandingPageGeneratorModal } from "./AiLandingPageGeneratorModal";
import type { GeneratedLandingPageDocument } from "@/features/landing-pages/types";

function Gated() {
  const t = useT("landing-pages");
  const common = useT("common");
  const locale = useLocale();
  const auth = useT("auth");
  const identity = useIdentity();
  const [products, setProducts] = useState<Product[] | null>(null);
  const [loadError, setLoadError] = useState<unknown>(null);
  const [query, setQuery] = useState("");
  const [creatingId, setCreatingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [selectedTemplateId, setSelectedTemplateId] = useState<LandingTemplateId>("direct-cod");

  const canManage = canScope(identity, SCOPES.LANDING_PAGES_MANAGE);

  async function load() {
    setLoadError(null);
    try {
      setProducts((await listProducts({ limit: 100 })).data);
    } catch (cause) {
      setLoadError(cause);
    }
  }

  useEffect(() => {
    if (canScope(identity, SCOPES.LANDING_PAGES_READ)) void load();
  }, [identity?.role, identity?.scopes.join(",")]);

  if (!canManage)
    return (
      <Alert role="alert" tone="critical">
        {auth("no_access")}
      </Alert>
    );

  if (loadError)
    return (
      <Alert role="alert" tone="critical">
        <ArrowLeft size={18} className="shrink-0" />
        <div className="flex-1">
          <p className="font-semibold">{t("error_generic")}</p>
          <button
            type="button"
            onClick={() => void load()}
            className="mt-3 text-xs font-semibold underline underline-offset-4"
          >
            {common("retry")}
          </button>
        </div>
      </Alert>
    );

  async function onPick(product: Product) {
    if (creatingId) return;
    setCreatingId(product.id);
    setActionError(null);
    try {
      const created = await createLandingPage({
        name: product.name,
        productId: product.id,
        builderConfig: cloneTemplateDocument(selectedTemplateId),
      });
      window.location.assign(
        `/landing-pages/${encodeURIComponent(created.data.id)}/studio`,
      );
    } catch (cause) {
      const message = landingPageErrorMessage(cause, t);
      setActionError(message);
      notify.error(message);
      setCreatingId(null);
    }
  }

  async function handleApplyAi(generated: GeneratedLandingPageDocument) {
    if (!products || products.length === 0) {
      notify.error(t("new.empty"));
      return;
    }
    const matched =
      products.find((p) =>
        p.name.toLowerCase().includes(generated.productName.toLowerCase()),
      ) || products[0];

    setCreatingId(matched.id);
    setActionError(null);
    try {
      const created = await createLandingPage({
        name: generated.productName || matched.name,
        productId: matched.id,
        builderConfig: cloneTemplateDocument(selectedTemplateId),
      });
      window.location.assign(
        `/landing-pages/${encodeURIComponent(created.data.id)}/studio`,
      );
    } catch (cause) {
      const message = landingPageErrorMessage(cause, t);
      setActionError(message);
      notify.error(message);
      setCreatingId(null);
    }
  }

  const q = query.trim().toLocaleLowerCase();
  const visible = (products ?? []).filter(
    (product) =>
      !q ||
      `${product.name} ${product.sku ?? ""}`.toLocaleLowerCase().indexOf(q) !== -1,
  );

  return (
    <div className="space-y-4">
      {actionError && (
        <Alert role="alert" tone="critical">
          <span className="flex-1">{actionError}</span>
        </Alert>
      )}
      <div className="rounded-xl border border-border bg-card p-3">
        <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-muted-foreground">
          <LayoutTemplate size={14} />
          <span>{t("builder.choose_template")}</span>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
          {LANDING_TEMPLATES.map((tpl) => {
            const active = selectedTemplateId === tpl.id;
            const title = locale === "ar" ? tpl.nameAr : locale === "fr" ? tpl.nameFr : tpl.nameEn;
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => setSelectedTemplateId(tpl.id)}
                className={`relative flex flex-col items-start rounded-lg border p-2.5 text-start transition ${
                  active
                    ? "border-brand bg-brand/5 ring-1 ring-brand"
                    : "border-border bg-background hover:border-brand/40"
                }`}
              >
                <span
                  className="mb-1.5 h-2 w-full rounded-full"
                  style={{ backgroundColor: tpl.document.pageDesign.colors.primaryButton }}
                />
                <span className="line-clamp-1 text-xs font-semibold text-foreground">{title}</span>
                <Badge tone="info" size="sm" className="mt-1.5">
                  {t("registry_gallery.framer_motion_badge")}
                </Badge>
                {active && (
                  <Check size={12} className="absolute end-2 top-2 text-brand" />
                )}
              </button>
            );
          })}
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-4">
          <a
            href={`${resolveStorefrontBaseUrl()}/?template=vitrine`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block text-xs font-semibold text-brand underline underline-offset-2"
          >
            {t("new.vitrine_preview")}
          </a>
          <a
            href={`${resolveStorefrontBaseUrl()}/?template=solene`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block text-xs font-semibold text-brand underline underline-offset-2"
          >
            {t("new.solene_preview")}
          </a>
          <a
            href={`${resolveStorefrontBaseUrl()}/?template=urban-studio`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block text-xs font-semibold text-brand underline underline-offset-2"
          >
            {t("new.urban_studio_preview")}
          </a>
          <a
            href={`${resolveStorefrontBaseUrl()}/?template=velvetica`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block text-xs font-semibold text-brand underline underline-offset-2"
          >
            {t("new.velvetica_preview")}
          </a>
          <a
            href={`${resolveStorefrontBaseUrl()}/?template=dropso`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block text-xs font-semibold text-brand underline underline-offset-2"
          >
            {t("new.dropso_preview")}
          </a>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
        <div className="relative flex-1">
          <Search size={16} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.currentTarget.value)}
            placeholder={t("new.search_placeholder")}
            className="h-10 w-full rounded-xl border border-border bg-background ps-9 pe-3 text-sm"
          />
        </div>
        <button
          type="button"
          onClick={() => setAiModalOpen(true)}
          className="flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-brand px-4 text-xs font-semibold text-brand-foreground shadow-xs transition hover:bg-brand/90"
        >
          <Sparkles size={15} />
          <span>{t("ai.button_generate")}</span>
        </button>
      </div>
      {products === null ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-20 rounded-xl" />
          ))}
        </div>
      ) : visible.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">{t("new.empty")}</p>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {visible.map((product) => (
            <button
              key={product.id}
              type="button"
              disabled={creatingId !== null}
              onClick={() => void onPick(product)}
              className="flex items-center gap-3 rounded-xl bg-card p-3 text-start transition hover:border-brand/40 disabled:opacity-60 shadow-card"
            >
              {product.images?.[0]?.url ? (
                <img
                  src={product.images[0].url}
                  alt={product.name}
                  className="size-14 shrink-0 rounded-lg object-cover"
                />
              ) : (
                <span className="flex size-14 shrink-0 items-center justify-center rounded-lg bg-muted text-xs text-muted-foreground">
                  —
                </span>
              )}
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold">{product.name}</span>
                <span className="mt-0.5 block text-sm tabular-nums text-muted-foreground">
                  {formatMoneyValue(product.price, locale)}
                </span>
              </span>
              {creatingId === product.id ? (
                <Loader2 size={18} className="me-2 animate-spin text-brand" />
              ) : (
                <span className="me-2 text-xs font-semibold text-brand">{t("new.pick")}</span>
              )}
            </button>
          ))}
        </div>
      )}
      <AiLandingPageGeneratorModal
        open={aiModalOpen}
        onClose={() => setAiModalOpen(false)}
        onApply={handleApplyAi}
      />
    </div>
  );
}

export default function LandingPageNewPageApp() {
  const t = useT("landing-pages");
  return (
    <RequireAuth>
      <DashboardPage>
        <PageHeader
          title={t("new.title")}
          subtitle={t("new.subtitle")}
          backHref="/landing-pages"
          backLabel={t("page_title")}
        />
        <Gated />
      </DashboardPage>
    </RequireAuth>
  );
}
