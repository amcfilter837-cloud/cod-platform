import { useEffect, useState, type SyntheticEvent } from "react";
import { ArrowDown, ArrowUp, Plus, Save, Trash2 } from "lucide-react";
import { Alert, Button, Card, Field, Input } from "@/components/ui";
import { useT } from "@/i18n/react";
import { notify } from "@/lib/notify";
import {
  getStoreFooterConfig,
  saveStoreFooterConfig,
  type FooterConfig,
} from "@/features/settings/footer-api";
import { getActiveFooterSocialEntries, type FooterSocialLinks } from "../../../../../cod-shared/stores/footer";

const SOCIAL_KEYS: Array<keyof FooterSocialLinks> = [
  "whatsapp",
  "facebook",
  "instagram",
  "tiktok",
  "youtube",
  "snapchat",
  "x",
  "telegram",
];

function makeId(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}`;
}

export function FooterBuilderCard() {
  const t = useT("settings");
  const [config, setConfig] = useState<FooterConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    getStoreFooterConfig()
      .then((res) => {
        if (alive) setConfig(res);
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

  async function handleSave(e: SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!config) return;
    setSaving(true);
    try {
      const saved = await saveStoreFooterConfig(config);
      setConfig(saved);
      notify.success(t("social_contact.saved"));
    } catch {
      notify.error(t("social_contact.error_save"));
    } finally {
      setSaving(false);
    }
  }

  function addColumn() {
    if (!config) return;
    setConfig({
      ...config,
      columns: [
        ...config.columns,
        {
          id: makeId("col"),
          title: { ar: t("footer_builder.new_column"), en: t("footer_builder.new_column"), fr: t("footer_builder.new_column") },
          order: config.columns.length,
          visible: true,
          links: [],
        },
      ],
    });
  }

  function moveColumn(index: number, delta: -1 | 1) {
    if (!config) return;
    const target = index + delta;
    if (target < 0 || target >= config.columns.length) return;
    const next = [...config.columns];
    const [item] = next.splice(index, 1);
    next.splice(target, 0, item);
    setConfig({
      ...config,
      columns: next.map((col, idx) => ({ ...col, order: idx })),
    });
  }

  function deleteColumn(index: number) {
    if (!config) return;
    setConfig({
      ...config,
      columns: config.columns
        .filter((_, idx) => idx !== index)
        .map((col, idx) => ({ ...col, order: idx })),
    });
  }

  function addLink(colIndex: number) {
    if (!config) return;
    const columns = [...config.columns];
    const col = columns[colIndex];
    if (!col) return;
    columns[colIndex] = {
      ...col,
      links: [
        ...col.links,
        {
          id: makeId("lnk"),
          label: { ar: t("footer_builder.new_link"), en: t("footer_builder.new_link"), fr: t("footer_builder.new_link") },
          href: "/",
          openInNewTab: false,
          visible: true,
        },
      ],
    };
    setConfig({ ...config, columns });
  }

  if (loading) return <div className="h-56 shimmer rounded-xl" />;
  if (error || !config) {
    return (
      <Alert role="alert" tone="critical">
        {error ?? t("social_contact.error_load")}
      </Alert>
    );
  }

  const activeSocial = getActiveFooterSocialEntries(config.social);

  return (
    <form onSubmit={handleSave} className="mx-auto max-w-5xl space-y-6 p-4 pb-24 md:p-6">
      <Card>
        <div className="space-y-4">
          <h2 className="text-base font-semibold">{t("footer_builder.title")}</h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
            {(
              [
                ["enabled", t("footer_builder.enabled")],
                ["showLogo", t("footer_builder.show_logo")],
                ["showDescription", t("footer_builder.show_description")],
                ["showLanguageCurrency", t("footer_builder.show_currency")],
                ["showSocialBar", t("footer_builder.show_social")],
              ] as const
            ).map(([key, label]) => (
              <label key={key} className="flex min-h-[44px] items-center gap-2 rounded-lg border border-border px-3 text-sm">
                <input
                  type="checkbox"
                  checked={config[key]}
                  onChange={(e) => setConfig({ ...config, [key]: e.currentTarget.checked })}
                  disabled={saving}
                />
                <span>{label}</span>
              </label>
            ))}
            <Field label={t("footer_builder.columns_count")}>
              <Input
                type="number"
                min={1}
                max={4}
                value={String(config.columnsCount)}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    columnsCount: Math.max(1, Math.min(4, Number(e.currentTarget.value) || 1)),
                  })
                }
                disabled={saving}
              />
            </Field>
          </div>
        </div>
      </Card>

      <Card>
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold">{t("footer_builder.columns_title")}</h3>
            <Button type="button" variant="secondary" onClick={addColumn} disabled={saving}>
              <Plus size={16} />
              <span>{t("footer_builder.add_column")}</span>
            </Button>
          </div>

          {config.columns.map((col, colIdx) => (
            <div key={col.id} className="space-y-3 rounded-xl border border-border p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="flex items-center gap-2 text-sm font-medium">
                  <input
                    type="checkbox"
                    checked={col.visible}
                    onChange={(e) => {
                      const columns = [...config.columns];
                      columns[colIdx] = { ...col, visible: e.currentTarget.checked };
                      setConfig({ ...config, columns });
                    }}
                  />
                  <span>Visible</span>
                </label>
                <div className="flex items-center gap-1">
                  <Button type="button" variant="ghost" onClick={() => moveColumn(colIdx, -1)} disabled={colIdx === 0}>
                    <ArrowUp size={15} />
                  </Button>
                  <Button type="button" variant="ghost" onClick={() => moveColumn(colIdx, 1)} disabled={colIdx === config.columns.length - 1}>
                    <ArrowDown size={15} />
                  </Button>
                  <Button type="button" variant="ghost" onClick={() => deleteColumn(colIdx)}>
                    <Trash2 size={15} />
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                {(["ar", "en", "fr"] as const).map((lang) => (
                  <Field key={lang} label={`Title (${lang.toUpperCase()})`}>
                    <Input
                      value={col.title[lang]}
                      onChange={(e) => {
                        const columns = [...config.columns];
                        columns[colIdx] = {
                          ...col,
                          title: { ...col.title, [lang]: e.currentTarget.value },
                        };
                        setConfig({ ...config, columns });
                      }}
                    />
                  </Field>
                ))}
              </div>

              <div className="space-y-2 border-t border-border pt-3">
                {col.links.map((lnk, lnkIdx) => (
                  <div key={lnk.id} className="grid grid-cols-1 gap-2 rounded-lg bg-muted/40 p-2 md:grid-cols-5">
                    {(["ar", "en", "fr"] as const).map((lang) => (
                      <Input
                        key={lang}
                        placeholder={lang.toUpperCase()}
                        value={lnk.label[lang]}
                        onChange={(e) => {
                          const columns = [...config.columns];
                          const links = [...col.links];
                          links[lnkIdx] = {
                            ...lnk,
                            label: { ...lnk.label, [lang]: e.currentTarget.value },
                          };
                          columns[colIdx] = { ...col, links };
                          setConfig({ ...config, columns });
                        }}
                      />
                    ))}
                    <Input
                      dir="ltr"
                      placeholder="/exchange"
                      value={lnk.href}
                      onChange={(e) => {
                        const columns = [...config.columns];
                        const links = [...col.links];
                        links[lnkIdx] = { ...lnk, href: e.currentTarget.value };
                        columns[colIdx] = { ...col, links };
                        setConfig({ ...config, columns });
                      }}
                    />
                    <div className="flex items-center justify-end gap-2">
                      <label className="flex items-center gap-1 text-xs">
                        <input
                          type="checkbox"
                          checked={lnk.visible}
                          onChange={(e) => {
                            const columns = [...config.columns];
                            const links = [...col.links];
                            links[lnkIdx] = { ...lnk, visible: e.currentTarget.checked };
                            columns[colIdx] = { ...col, links };
                            setConfig({ ...config, columns });
                          }}
                        />
                        <span>Show</span>
                      </label>
                      <Button
                        type="button"
                        variant="ghost"
                        onClick={() => {
                          const columns = [...config.columns];
                          columns[colIdx] = {
                            ...col,
                            links: col.links.filter((_, idx) => idx !== lnkIdx),
                          };
                          setConfig({ ...config, columns });
                        }}
                      >
                        <Trash2 size={14} />
                      </Button>
                    </div>
                  </div>
                ))}
                <Button type="button" variant="secondary" onClick={() => addLink(colIdx)}>
                  <Plus size={14} />
                  <span>{t("footer_builder.add_link")}</span>
                </Button>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <div className="space-y-4">
          <h3 className="text-sm font-semibold">{t("footer_builder.contact_title")}</h3>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <Field label={t("footer_builder.phone")}>
              <Input
                dir="ltr"
                value={config.contact.phone}
                onChange={(e) =>
                  setConfig({ ...config, contact: { ...config.contact, phone: e.currentTarget.value } })
                }
              />
            </Field>
            <Field label={t("footer_builder.email")}>
              <Input
                dir="ltr"
                value={config.contact.email}
                onChange={(e) =>
                  setConfig({ ...config, contact: { ...config.contact, email: e.currentTarget.value } })
                }
              />
            </Field>
            <Field label={t("footer_builder.address")}>
              <Input
                value={config.contact.address}
                onChange={(e) =>
                  setConfig({ ...config, contact: { ...config.contact, address: e.currentTarget.value } })
                }
              />
            </Field>
            <Field label={t("footer_builder.working_hours")}>
              <Input
                value={config.contact.workingHours}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    contact: { ...config.contact, workingHours: e.currentTarget.value },
                  })
                }
              />
            </Field>
            <label className="flex min-h-[44px] items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={config.contact.showExchangeLink}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    contact: { ...config.contact, showExchangeLink: e.currentTarget.checked },
                  })
                }
              />
              <span>{t("footer_builder.show_exchange")}</span>
            </label>
            <Field label={t("footer_builder.exchange_href")}>
              <Input
                dir="ltr"
                value={config.contact.exchangeLinkHref}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    contact: { ...config.contact, exchangeLinkHref: e.currentTarget.value },
                  })
                }
              />
            </Field>
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {(["ar", "en", "fr"] as const).map((lang) => (
              <Field key={lang} label={`Copyright (${lang.toUpperCase()})`}>
                <Input
                  value={config.contact.copyright[lang]}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      contact: {
                        ...config.contact,
                        copyright: { ...config.contact.copyright, [lang]: e.currentTarget.value },
                      },
                    })
                  }
                />
              </Field>
            ))}
          </div>
        </div>
      </Card>

      <Card>
        <div className="space-y-4">
          <h3 className="text-sm font-semibold">{t("footer_builder.social_title")}</h3>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {SOCIAL_KEYS.map((key) => (
              <Field key={key} label={key.toUpperCase()}>
                <Input
                  dir="ltr"
                  placeholder={key === "whatsapp" ? "213555123456" : `https://${key}.com/...`}
                  value={config.social[key]}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      social: { ...config.social, [key]: e.currentTarget.value },
                    })
                  }
                />
              </Field>
            ))}
          </div>
        </div>
      </Card>

      <Card>
        <div className="space-y-3">
          <h3 className="text-sm font-semibold">Preview</h3>
          <div className="rounded-xl border border-border bg-muted/30 p-4 text-sm">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
              {config.columns
                .filter((col) => col.visible)
                .map((col) => (
                  <div key={col.id}>
                    <p className="font-semibold">{col.title.ar || col.title.en || col.title.fr}</p>
                    <ul className="mt-1 space-y-1 text-muted-foreground">
                      {col.links
                        .filter((lnk) => lnk.visible)
                        .map((lnk) => (
                          <li key={lnk.id}>{lnk.label.ar || lnk.label.en || lnk.label.fr}</li>
                        ))}
                    </ul>
                  </div>
                ))}
            </div>
            {config.showSocialBar && activeSocial.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2 border-t border-border pt-3">
                {activeSocial.map((s) => (
                  <span key={s.key} className="rounded-full border border-border px-2.5 py-1 text-xs">
                    {s.key}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </Card>

      <div className="flex justify-end">
        <Button type="submit" disabled={saving}>
          <Save size={16} />
          <span>{saving ? t("store.saving") : t("social_contact.save_btn")}</span>
        </Button>
      </div>
    </form>
  );
}
