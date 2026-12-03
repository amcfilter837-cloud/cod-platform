import React from "react";
import { Copy, Share2 } from "lucide-react";
import { Button } from "@/components/ui";
import { Card } from "@/components/ui";
import { useT } from "@/i18n/react";
import { notify } from "@/lib/notify";

export const CustomerShareLinksCard = ({ domain, slug }: { domain: string, slug: string }) => {
  const t = useT("share-links");
  const storeUrl = `https://${domain}/`;
  const landingPageUrl = `https://${domain}/lp/${slug}`;

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    notify.success(t("link-copied"));
  };

  const shareOnWhatsApp = (url: string) => {
    window.open(`https://wa.me/?text=${encodeURIComponent(url)}`, "_blank");
    notify.success(t("shared-on-whatsapp"));
  };

  return (
    <Card className="p-6 space-y-4">
      <h3 className="font-semibold text-lg">{t("share-your-store")}</h3>
      <div className="space-y-3">
        <div className="flex items-center justify-between p-3 border rounded-lg bg-card">
          <div>
            <p className="text-xs text-muted-foreground">{t("full-boutique-storefront")}</p>
            <p className="text-sm font-medium truncate max-w-[240px]">{storeUrl}</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => copyToClipboard(storeUrl)} title={t("copy-link")}>
              <Copy className="w-4 h-4" />
            </Button>
            <Button variant="outline" size="sm" onClick={() => shareOnWhatsApp(storeUrl)} title={t("share-on-whatsapp")}>
              <Share2 className="w-4 h-4" />
            </Button>
          </div>
        </div>
        <div className="flex items-center justify-between p-3 border rounded-lg bg-card">
          <div>
            <p className="text-xs text-muted-foreground">{t("direct-landing-page")}</p>
            <p className="text-sm font-medium truncate max-w-[240px]">{landingPageUrl}</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => copyToClipboard(landingPageUrl)} title={t("copy-link")}>
              <Copy className="w-4 h-4" />
            </Button>
            <Button variant="outline" size="sm" onClick={() => shareOnWhatsApp(landingPageUrl)} title={t("share-on-whatsapp")}>
              <Share2 className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
};
