import type { Dispatch, SetStateAction } from "react";
import { Package, Sparkles } from "lucide-react";
import { RichTextField } from "./RichTextField";
import { Card, Field, Input, Select } from "@/components/ui";
import { useT } from "@/i18n/react";
import type { ShippingProfile } from "@/features/products/types";

// The description editor (TipTap + ProseMirror) loads as an async chunk
// through RichTextField, never in the static import graph of the root gate
// chunk; a plain textarea stands in while it loads or if it fails to.

interface ProductBasicInfoCardProps {
  name: string;
  setName: (val: string) => void;
  sku: string;
  setSku: (val: string) => void;
  slug: string;
  setSlug: (val: string) => void;
  categoryId: string;
  setCategoryId: (val: string) => void;
  shippingProfileId: string;
  setShippingProfileId: (val: string) => void;
  description: string;
  setDescription: (val: string) => void;
  setDescriptionFormat: (format: "text" | "html") => void;
  groups: Array<{ id: string; name: string }>;
  shippingProfiles: ShippingProfile[];
  errors: Record<string, string>;
  setErrors: Dispatch<SetStateAction<Record<string, string>>>;
  busy: boolean;
  hasVariantsSwitch: boolean;
}

export function ProductBasicInfoCard({
  name,
  setName,
  sku,
  setSku,
  slug,
  setSlug,
  categoryId,
  setCategoryId,
  shippingProfileId,
  setShippingProfileId,
  description,
  setDescription,
  setDescriptionFormat,
  groups,
  shippingProfiles,
  errors,
  setErrors,
  busy,
  hasVariantsSwitch,
}: ProductBasicInfoCardProps) {
  const t = useT("products");

  function generateSku() {
    const code = Math.random().toString(36).slice(2, 6).toUpperCase();
    setSku(`PARTIX-${code}`);
    setErrors((prev) => ({ ...prev, sku: "" }));
  }

  return (
    <Card
      title={
        <span className="inline-flex items-center gap-2.5">
          <span className="flex size-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400">
            <Package size={16} aria-hidden="true" />
          </span>
          <span>{t("form.section_basic")}</span>
        </span>
      }
    >
      <div className="grid gap-5">
        <Field label={t("form.name_label")} error={errors.name}>
          <Input
            value={name}
            onChange={(event) => setName(event.currentTarget.value)}
            placeholder={t("form.name_placeholder")}
            disabled={busy}
          />
        </Field>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Field label={t("form.group_label")}>
            <Select
              value={categoryId}
              onChange={(event) => setCategoryId(event.currentTarget.value)}
              disabled={busy}
            >
              <option value="">{t("form.group_placeholder")}</option>
              {groups.map((group) => (
                <option key={group.id} value={group.id}>
                  {group.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label={t("form.slug_label")}>
            <div className="flex items-center overflow-hidden rounded-xl border border-input bg-card focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/20" dir="ltr">
              <span className="border-e border-border/70 bg-muted/50 px-2.5 py-2 font-mono text-xs text-muted-foreground select-none">
                /p/
              </span>
              <input
                value={slug}
                onChange={(event) => setSlug(event.currentTarget.value)}
                disabled={busy}
                dir="ltr"
                placeholder="product-slug"
                className="h-9 w-full bg-transparent px-2.5 font-mono text-sm outline-none disabled:opacity-50"
              />
            </div>
          </Field>
          <Field
            label={
              <span className="flex w-full items-center justify-between gap-2">
                <span>{t("form.sku_label")}</span>
                {!busy && !hasVariantsSwitch && (
                  <button
                    type="button"
                    onClick={generateSku}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-blue-600 hover:underline dark:text-blue-400"
                  >
                    <Sparkles size={11} aria-hidden="true" />
                    {t("form.sku_auto")}
                  </button>
                )}
              </span>
            }
            error={errors.sku}
          >
            <Input
              value={sku}
              onChange={(event) => {
                setSku(event.currentTarget.value);
                setErrors((prev) => ({ ...prev, sku: "" }));
              }}
              placeholder={t("form.sku_placeholder")}
              className="font-mono"
              disabled={busy || hasVariantsSwitch}
              dir="ltr"
            />
          </Field>
          {shippingProfiles.length > 0 && (
            <Field label={t("form.shipping_profile")}>
              <Select
                value={shippingProfileId}
                onChange={(event) =>
                  setShippingProfileId(event.currentTarget.value)
                }
                disabled={busy}
              >
                <option value="">{t("form.shipping_profile_default")}</option>
                {shippingProfiles.map((profile) => (
                  <option key={profile.id} value={profile.id}>
                    {profile.name}
                    {profile.isDefault ? " ★" : ""}
                  </option>
                ))}
              </Select>
            </Field>
          )}
        </div>
        <Field label={t("form.description_label")} as="div">
          <RichTextField
            value={description}
            onChange={(value: string) => {
              setDescription(value);
              setDescriptionFormat("html");
            }}
            busy={busy}
          />
        </Field>
      </div>
    </Card>
  );
}
