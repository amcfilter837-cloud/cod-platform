import { useState } from "react";
import { Check, Copy, ExternalLink, Rss } from "lucide-react";
import { Button, Card, Input } from "@/components/ui";
import { useT } from "@/i18n/react";
import { publicApiUrl } from "@/lib/api";
import { notify } from "@/lib/notify";
import type { StoreConfig } from "@/features/settings/types";

function resolveCatalogFeedUrl(storeConfig: StoreConfig): string {
  const domain = storeConfig.domain?.trim();
  if (domain) {
    const clean = domain.replace(/^https?:\/\//, "").replace(/\/+$/, "");
    return `https://${clean}/feed/catalog.xml`;
  }
  const apiOrigin = publicApiUrl().replace(/\/+$/, "");
  return `${apiOrigin}/feed/catalog.xml`;
}

export function CatalogFeedCard({ storeConfig }: { storeConfig: StoreConfig }) {
  const t = useT("settings");
  const [copied, setCopied] = useState(false);
  const feedUrl = resolveCatalogFeedUrl(storeConfig);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(feedUrl);
      setCopied(true);
      notify.success(t("catalog_feed.copied"));
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      notify.error(t("catalog_feed.copy_error"));
    }
  }

  return (
    <Card
      title={t("catalog_feed.title")}
      subtitle={t("catalog_feed.subtitle")}
      action={
        <a
          href={feedUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-link hover:underline"
        >
          <span>{t("catalog_feed.preview")}</span>
          <ExternalLink size={13} aria-hidden="true" />
        </a>
      }
    >
      <div className="space-y-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Rss
              size={15}
              className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              readOnly
              value={feedUrl}
              dir="ltr"
              aria-label={t("catalog_feed.url_label")}
              className="ps-9 font-mono text-xs"
            />
          </div>
          <Button type="button" onClick={() => void handleCopy()} className="shrink-0">
            {copied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
            <span>{copied ? t("catalog_feed.copied_btn") : t("catalog_feed.copy_btn")}</span>
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <div className="rounded-xl border border-border bg-muted/25 p-3.5">
            <p className="text-xs font-semibold text-foreground">{t("catalog_feed.meta_title")}</p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              {t("catalog_feed.meta_steps")}
            </p>
          </div>
          <div className="rounded-xl border border-border bg-muted/25 p-3.5">
            <p className="text-xs font-semibold text-foreground">{t("catalog_feed.tiktok_title")}</p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              {t("catalog_feed.tiktok_steps")}
            </p>
          </div>
        </div>
      </div>
    </Card>
  );
}
