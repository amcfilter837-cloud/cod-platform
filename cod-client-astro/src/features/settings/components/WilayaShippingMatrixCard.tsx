import { useEffect, useMemo, useState } from "react";
import { MapPin, Save, Search } from "lucide-react";
import { Alert, Button, Card, Input } from "@/components/ui";
import { useLocale, useT } from "@/i18n/react";
import { notify } from "@/lib/notify";
import {
  getWilayaShippingMatrix,
  listShippingProfiles,
  setShippingRules,
  type ShippingRuleDraft,
  type WilayaShippingMatrixRow,
} from "@/features/delivery/api";

export function WilayaShippingMatrixCard() {
  const t = useT("settings");
  const common = useT("common");
  const locale = useLocale();

  const [rows, setRows] = useState<WilayaShippingMatrixRow[] | null>(null);
  const [defaultProfileId, setDefaultProfileId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setError(null);
    try {
      const [matrix, profiles] = await Promise.all([
        getWilayaShippingMatrix(),
        listShippingProfiles(),
      ]);
      setRows(matrix);
      const def = profiles.find((p) => p.isDefault) ?? profiles[0] ?? null;
      setDefaultProfileId(def?.id ?? null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    }
  }

  useEffect(() => {
    void load();
  }, []);

  const filtered = useMemo(() => {
    if (!rows) return [];
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter(
      (r) =>
        r.code.includes(q) ||
        r.name_ar.toLowerCase().includes(q) ||
        r.name_fr.toLowerCase().includes(q) ||
        r.name_en.toLowerCase().includes(q),
    );
  }, [rows, search]);

  function updateRow(wilayaId: number, patch: Partial<WilayaShippingMatrixRow>) {
    setRows((prev) =>
      prev ? prev.map((r) => (r.wilaya_id === wilayaId ? { ...r, ...patch } : r)) : prev,
    );
  }

  async function handleSave() {
    if (!rows || !defaultProfileId) return;
    setSaving(true);
    try {
      const rules: ShippingRuleDraft[] = rows.map((r) => ({
        wilayaId: r.wilaya_id,
        homePrice: Math.max(0, Math.round(Number(r.home_price_dzd) || 0)),
        stopDeskPrice: Math.max(0, Math.round(Number(r.stop_desk_price_dzd) || 0)),
        homeEnabled: r.home_enabled,
        stopDeskEnabled: r.stop_desk_enabled,
      }));
      await setShippingRules(defaultProfileId, rules);
      notify.success(common("feedback.saved"));
    } catch (cause) {
      notify.error(cause instanceof Error ? cause.message : common("feedback.action_failed"));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card
      title={t("wilaya_matrix.title")}
      subtitle={t("wilaya_matrix.subtitle")}
      action={
        defaultProfileId ? (
          <Button type="button" size="sm" disabled={saving || !rows} onClick={() => void handleSave()}>
            <Save size={14} aria-hidden="true" />
            <span>{saving ? common("saving") : common("save")}</span>
          </Button>
        ) : undefined
      }
    >
      {error && (
        <Alert tone="critical" className="mb-4">
          {error}
        </Alert>
      )}

      {rows === null ? (
        <div className="h-40 shimmer rounded-xl" />
      ) : (
        <div className="space-y-3">
          <div className="relative max-w-sm">
            <Search
              size={15}
              className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.currentTarget.value)}
              placeholder={t("shipping.search_wilaya")}
              className="ps-9"
            />
          </div>

          <div className="max-h-[420px] overflow-auto rounded-xl border border-border">
            <table className="w-full text-sm">
              <thead className="sticky top-0 z-10 border-b border-border bg-muted/90 backdrop-blur">
                <tr>
                  <th className="px-3 py-2.5 text-start font-medium text-muted-foreground">
                    {t("wilaya_matrix.wilaya_col")}
                  </th>
                  <th className="px-3 py-2.5 text-start font-medium text-muted-foreground">
                    {t("wilaya_matrix.home_col")}
                  </th>
                  <th className="px-3 py-2.5 text-start font-medium text-muted-foreground">
                    {t("wilaya_matrix.desk_col")}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((row) => {
                  const name =
                    locale === "ar" ? row.name_ar : locale === "fr" ? row.name_fr : row.name_en;
                  return (
                    <tr key={row.wilaya_id} className="hover:bg-muted/20">
                      <td className="px-3 py-2 font-medium text-foreground">
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin size={13} className="text-muted-foreground" aria-hidden="true" />
                          <span className="tabular-nums text-muted-foreground">{row.code}</span>
                          <span>{name}</span>
                        </span>
                      </td>
                      <td className="px-3 py-2">
                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={row.home_enabled}
                            onChange={(e) =>
                              updateRow(row.wilaya_id, { home_enabled: e.currentTarget.checked })
                            }
                            aria-label={`${name} ${t("wilaya_matrix.home_col")}`}
                            className="size-4 accent-[var(--primary)]"
                          />
                          <Input
                            type="number"
                            min={0}
                            step={50}
                            disabled={!row.home_enabled}
                            value={row.home_price_dzd}
                            onChange={(e) =>
                              updateRow(row.wilaya_id, {
                                home_price_dzd: Number(e.currentTarget.value),
                              })
                            }
                            className="h-8 w-24 tabular-nums"
                          />
                        </div>
                      </td>
                      <td className="px-3 py-2">
                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={row.stop_desk_enabled}
                            onChange={(e) =>
                              updateRow(row.wilaya_id, {
                                stop_desk_enabled: e.currentTarget.checked,
                              })
                            }
                            aria-label={`${name} ${t("wilaya_matrix.desk_col")}`}
                            className="size-4 accent-[var(--primary)]"
                          />
                          <Input
                            type="number"
                            min={0}
                            step={50}
                            disabled={!row.stop_desk_enabled}
                            value={row.stop_desk_price_dzd}
                            onChange={(e) =>
                              updateRow(row.wilaya_id, {
                                stop_desk_price_dzd: Number(e.currentTarget.value),
                              })
                            }
                            className="h-8 w-24 tabular-nums"
                          />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </Card>
  );
}
