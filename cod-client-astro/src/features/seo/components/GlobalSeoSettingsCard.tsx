import { useEffect, useState, type SyntheticEvent } from "react";
import { Copy, Plus, Save, Trash2 } from "lucide-react";
import {
  Button,
  Card,
  Field,
  Input,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui";
import { useT } from "@/i18n/react";
import { notify } from "@/lib/notify";
import {
  createSeoRedirect,
  deleteSeoRedirect,
  getGlobalSeoSettings,
  listSeoRedirects,
  updateGlobalSeoSettings,
  type GlobalSeoSettings,
  type SeoRedirectItem,
} from "@/features/seo/api";

export function GlobalSeoSettingsCard() {
  const t = useT("settings");
  const common = useT("common");
  const [settings, setSettings] = useState<GlobalSeoSettings | null>(null);
  const [redirects, setRedirects] = useState<SeoRedirectItem[]>([]);
  const [saving, setSaving] = useState(false);
  const [oldPath, setOldPath] = useState("");
  const [newPath, setNewPath] = useState("");

  useEffect(() => {
    void getGlobalSeoSettings().then(setSettings).catch(() => {});
    void listSeoRedirects().then(setRedirects).catch(() => {});
  }, []);

  if (!settings) return null;

  const sitemapUrl = `https://${settings.domain || "store.wocart.dz"}/sitemap.xml`;

  async function handleSaveGlobal(e: SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    try {
      const updated = await updateGlobalSeoSettings({
        googleSiteVerification: settings.googleSiteVerification || null,
        autoFaqSchemaEnabled: settings.autoFaqSchemaEnabled,
      });
      setSettings(updated);
      notify.success(t("seo_engine.global_saved"));
    } catch {
      notify.error(t("seo_engine.global_error"));
    } finally {
      setSaving(false);
    }
  }

  async function handleAddRedirect(e: SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!oldPath.trim() || !newPath.trim()) return;
    try {
      const created = await createSeoRedirect({
        oldPath: oldPath.trim(),
        newPath: newPath.trim(),
        entityType: "product",
      });
      if (created) {
        setRedirects((prev) => [created, ...prev]);
        setOldPath("");
        setNewPath("");
        notify.success(common("feedback.created"));
      }
    } catch {
      notify.error(t("seo_engine.redirect_error"));
    }
  }

  async function handleDeleteRedirect(id: string) {
    try {
      await deleteSeoRedirect(id);
      setRedirects((prev) => prev.filter((r) => r.id !== id));
      notify.success(common("feedback.deleted"));
    } catch {
      notify.error(t("seo_engine.redirect_error"));
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <form onSubmit={handleSaveGlobal} className="space-y-4">
          <h3 className="text-base font-semibold">{t("seo_engine.global_title")}</h3>

          <Field label={t("seo_engine.sitemap_label")}>
            <div className="flex items-center gap-2">
              <Input dir="ltr" value={sitemapUrl} readOnly />
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  void navigator.clipboard?.writeText(sitemapUrl);
                  notify.success(t("seo_engine.sitemap_copied"));
                }}
              >
                <Copy size={14} />
                <span>{t("seo_engine.copy_btn")}</span>
              </Button>
            </div>
          </Field>

          <Field label={t("seo_engine.gsc_label")}>
            <Input
              dir="ltr"
              value={settings.googleSiteVerification}
              placeholder={t("seo_engine.gsc_placeholder")}
              onChange={(e) =>
                setSettings({ ...settings, googleSiteVerification: e.currentTarget.value })
              }
            />
          </Field>

          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">{t("seo_engine.auto_faq_label")}</span>
            <Switch
              checked={settings.autoFaqSchemaEnabled}
              onChange={(checked) =>
                setSettings({ ...settings, autoFaqSchemaEnabled: checked })
              }
            />
          </div>

          <div className="flex justify-end">
            <Button type="submit" disabled={saving}>
              <Save size={14} />
              <span>{t("seo_engine.save_global_btn")}</span>
            </Button>
          </div>
        </form>
      </Card>

      <Card>
        <div className="space-y-4">
          <h3 className="text-base font-semibold">{t("seo_engine.redirects_title")}</h3>
          <form onSubmit={handleAddRedirect} className="flex flex-wrap items-end gap-3">
            <div className="min-w-48 flex-1">
              <Field label={t("seo_engine.old_path")}>
                <Input
                  dir="ltr"
                  value={oldPath}
                  placeholder="/p/old-slug"
                  onChange={(e) => setOldPath(e.currentTarget.value)}
                />
              </Field>
            </div>
            <div className="min-w-48 flex-1">
              <Field label={t("seo_engine.new_path")}>
                <Input
                  dir="ltr"
                  value={newPath}
                  placeholder="/p/new-slug"
                  onChange={(e) => setNewPath(e.currentTarget.value)}
                />
              </Field>
            </div>
            <Button type="submit">
              <Plus size={14} />
              <span>{t("seo_engine.add_redirect")}</span>
            </Button>
          </form>

          {redirects.length > 0 && (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("seo_engine.old_path")}</TableHead>
                  <TableHead>{t("seo_engine.new_path")}</TableHead>
                  <TableHead>{t("seo_engine.actions")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {redirects.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell className="font-mono text-xs" dir="ltr">
                      {r.oldPath}
                    </TableCell>
                    <TableCell className="font-mono text-xs" dir="ltr">
                      {r.newPath}
                    </TableCell>
                    <TableCell>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => void handleDeleteRedirect(r.id)}
                      >
                        <Trash2 size={14} />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </div>
      </Card>
    </div>
  );
}
