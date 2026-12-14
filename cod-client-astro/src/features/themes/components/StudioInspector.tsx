import { useState } from "react";
import { ImageUploader } from "@/features/uploads/components/ImageUploader";
import type { MediaImage } from "@/features/uploads/api";
import { SearchPicker, type PickerOption } from "@/components/ui/search-picker";
import { ColorSwatches } from "@/components/ui/color-swatches";
import { Input, Switch } from "@/components/ui";
import { Select } from "@/components/ui/select";
import { useT } from "@/i18n/react";
import {
  Bold,
  ChevronDown,
  ChevronRight,
  Globe,
  Italic,
  Link as LinkIcon,
  List,
  Palette,
  Plus,
  Sliders,
  Sparkles,
  Trash2,
  Type,
  X,
} from "lucide-react";
import { listProducts } from "@/features/products/api";
import { listCollections } from "@/features/collections/api";

export interface StudioInspectorProps {
  activeTab: "sections" | "settings";
  selectedSection: any | null;
  manifestComponent: any | null;
  onUpdateSectionProps: (sectionId: string, updatedProps: Record<string, any>) => void;
  onCloseSection: () => void;
  onRemoveSection: (sectionId: string) => void;
  locale: string;
  themeSettings: Record<string, any>;
  onUpdateThemeSettings: (updatedSettings: Record<string, any>) => void;
}

const HEADING_FONTS = [
  "Alexandria",
  "Cairo",
  "Readex Pro",
  "Tajawal",
  "El Messiri",
  "Amiri",
  "Almarai",
  "Playfair Display",
  "Plus Jakarta Sans",
  "Syne",
  "Rubik",
  "Chakra Petch",
];

const BODY_FONTS = [
  "Readex Pro",
  "Inter",
  "Cairo",
  "Tajawal",
  "Almarai",
  "IBM Plex Sans Arabic",
  "Noto Kufi Arabic",
  "Chakra Petch",
  "Work Sans",
];

export function StudioInspector({
  activeTab,
  selectedSection,
  manifestComponent,
  onUpdateSectionProps,
  onCloseSection,
  onRemoveSection,
  locale,
  themeSettings = {},
  onUpdateThemeSettings,
}: StudioInspectorProps) {
  const t = useT("themes");
  const [expandedListItems, setExpandedListItems] = useState<Record<string, boolean>>({});

  // ───────────────────────────────────────────────────────────────────────────
  // Tab 1: Global Theme Settings Inspector
  // ───────────────────────────────────────────────────────────────────────────
  if (activeTab === "settings") {
    const primaryColor = themeSettings.primaryColor || "#111827";
    const backgroundColor = themeSettings.backgroundColor || "#ffffff";
    const accentColor = themeSettings.accentColor || "#0284c7";
    const surfaceColor = themeSettings.surfaceColor || "#f8fafc";
    const textColor = themeSettings.textColor || "#0f172a";
    const headingFont = themeSettings.headingFont || "Alexandria";
    const bodyFont = themeSettings.bodyFont || "Readex Pro";
    const radius = themeSettings.radius || "soft";
    const buttonStyle = themeSettings.buttonStyle || "solid";
    const motionMode =
      themeSettings.motionMode === "editorial"
        ? "editorial"
        : themeSettings.motionMode === "3d-stage"
          ? "3d-stage"
          : "cine-storyboard";

    const setSetting = (key: string, value: any) => {
      onUpdateThemeSettings({ ...themeSettings, [key]: value });
    };

    return (
      <div className="flex h-full w-80 shrink-0 flex-col border-s border-border bg-card text-card-foreground">
        <div className="flex items-center justify-between border-b border-border p-3.5">
          <div className="flex items-center gap-2">
            <Sliders className="size-4 text-primary" />
            <h3 className="font-semibold text-sm">{t("studio.settings_tab")}</h3>
          </div>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto p-4 text-xs">
          {/* Brand Colors */}
          <div className="space-y-3">
            <div className="flex items-center gap-1.5 font-semibold text-foreground uppercase tracking-wider text-[11px]">
              <Palette className="size-3.5 text-primary" />
              <span>{t("studio.brand_colors")}</span>
            </div>

            <div className="space-y-2.5">
              <div>
                <label className="mb-1 block font-medium text-muted-foreground">{t("studio.primary_color")}</label>
                <ColorSwatches
                  value={primaryColor}
                  onChange={(c) => setSetting("primaryColor", c)}
                  label={t("studio.primary_color")}
                />
              </div>

              <div>
                <label className="mb-1 block font-medium text-muted-foreground">{t("studio.accent_color")}</label>
                <ColorSwatches
                  value={accentColor}
                  onChange={(c) => setSetting("accentColor", c)}
                  label={t("studio.accent_color")}
                />
              </div>

              <div>
                <label className="mb-1 block font-medium text-muted-foreground">{t("studio.bg_color")}</label>
                <ColorSwatches
                  value={backgroundColor}
                  onChange={(c) => setSetting("backgroundColor", c)}
                  label={t("studio.bg_color")}
                />
              </div>

              <div>
                <label className="mb-1 block font-medium text-muted-foreground">{t("studio.surface_color")}</label>
                <ColorSwatches
                  value={surfaceColor}
                  onChange={(c) => setSetting("surfaceColor", c)}
                  label={t("studio.surface_color")}
                />
              </div>

              <div>
                <label className="mb-1 block font-medium text-muted-foreground">{t("studio.text_color")}</label>
                <ColorSwatches
                  value={textColor}
                  onChange={(c) => setSetting("textColor", c)}
                  label={t("studio.text_color")}
                />
              </div>
            </div>
          </div>

          {/* Typography */}
          <div className="space-y-3 border-t border-border pt-4">
            <div className="flex items-center gap-1.5 font-semibold text-foreground uppercase tracking-wider text-[11px]">
              <Type className="size-3.5 text-primary" />
              <span>{t("studio.typography")}</span>
            </div>

            <div className="space-y-2.5">
              <div>
                <label className="mb-1 block font-medium text-muted-foreground">Heading Font (العناوين)</label>
                <Select
                  value={headingFont}
                  onChange={(e) => setSetting("headingFont", e.target.value)}
                  size="sm"
                  className="w-full text-xs"
                >
                  {HEADING_FONTS.map((font) => (
                    <option key={font} value={font}>
                      {font}
                    </option>
                  ))}
                </Select>
              </div>

              <div>
                <label className="mb-1 block font-medium text-muted-foreground">Body Font (النصوص)</label>
                <Select
                  value={bodyFont}
                  onChange={(e) => setSetting("bodyFont", e.target.value)}
                  size="sm"
                  className="w-full text-xs"
                >
                  {BODY_FONTS.map((font) => (
                    <option key={font} value={font}>
                      {font}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
          </div>

          {/* Layout & Corners */}
          <div className="space-y-3 border-t border-border pt-4">
            <div className="flex items-center gap-1.5 font-semibold text-foreground uppercase tracking-wider text-[11px]">
              <Sparkles className="size-3.5 text-primary" />
              <span>{t("studio.layout")}</span>
            </div>

            <div>
              <label className="mb-1 block font-medium text-muted-foreground">{t("studio.layout")}</label>
              <Select
                value={radius}
                onChange={(e) => setSetting("radius", e.target.value)}
                size="sm"
                className="w-full text-xs"
              >
                <option value="none">{t("studio.radius_none")}</option>
                <option value="sm">{t("studio.radius_sm")}</option>
                <option value="soft">{t("studio.radius_soft")}</option>
                <option value="lg">{t("studio.radius_lg")}</option>
                <option value="full">{t("studio.radius_full")}</option>
              </Select>
            </div>

            <div>
              <label className="mb-1 block font-medium text-muted-foreground">{t("library.motion_mode_label")}</label>
              <Select
                value={motionMode}
                onChange={(e) => setSetting("motionMode", e.target.value)}
                size="sm"
                className="w-full text-xs"
              >
                <option value="cine-storyboard">{t("library.motion_mode_cine_storyboard")}</option>
                <option value="editorial">{t("library.motion_mode_editorial")}</option>
                <option value="3d-stage">{t("library.motion_mode_3d_stage")}</option>
              </Select>
            </div>
          </div>

          {/* Buttons */}
          <div className="space-y-3 border-t border-border pt-4">
            <div className="flex items-center gap-1.5 font-semibold text-foreground uppercase tracking-wider text-[11px]">
              <span>{t("studio.buttons")}</span>
            </div>

            <div>
              <label className="mb-1 block font-medium text-muted-foreground">{t("studio.btn_style")}</label>
              <Select
                value={buttonStyle}
                onChange={(e) => setSetting("buttonStyle", e.target.value)}
                size="sm"
                className="w-full text-xs"
              >
                <option value="solid">{t("studio.btn_solid")}</option>
                <option value="outline">{t("studio.btn_outline")}</option>
                <option value="soft">{t("studio.radius_soft")}</option>
              </Select>
            </div>
          </div>

          {/* Social Links */}
          <div className="space-y-3 border-t border-border pt-4">
            <div className="flex items-center gap-1.5 font-semibold text-foreground uppercase tracking-wider text-[11px]">
              <Globe className="size-3.5 text-primary" />
              <span>{t("studio.social_links")}</span>
            </div>

            <div className="space-y-2">
              <div>
                <label className="mb-1 block font-medium text-muted-foreground">WhatsApp</label>
                <Input
                  value={themeSettings.whatsapp || ""}
                  onChange={(e) => setSetting("whatsapp", e.target.value)}
                  placeholder="+213..."
                  className="h-8 text-xs"
                />
              </div>

              <div>
                <label className="mb-1 block font-medium text-muted-foreground">{t("studio.social_fb")}</label>
                <Input
                  value={themeSettings.facebook || ""}
                  onChange={(e) => setSetting("facebook", e.target.value)}
                  placeholder="https://facebook.com/..."
                  className="h-8 text-xs"
                />
              </div>

              <div>
                <label className="mb-1 block font-medium text-muted-foreground">{t("studio.social_ig")}</label>
                <Input
                  value={themeSettings.instagram || ""}
                  onChange={(e) => setSetting("instagram", e.target.value)}
                  placeholder="https://instagram.com/..."
                  className="h-8 text-xs"
                />
              </div>

              <div>
                <label className="mb-1 block font-medium text-muted-foreground">{t("studio.social_tiktok")}</label>
                <Input
                  value={themeSettings.tiktok || ""}
                  onChange={(e) => setSetting("tiktok", e.target.value)}
                  placeholder="https://tiktok.com/@..."
                  className="h-8 text-xs"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ───────────────────────────────────────────────────────────────────────────
  // Tab 2: Section Inspector (when no section is selected)
  // ───────────────────────────────────────────────────────────────────────────
  if (!selectedSection) {
    return (
      <div className="flex h-full w-80 shrink-0 flex-col items-center justify-center border-s border-border bg-card p-6 text-center text-card-foreground">
        <div className="grid size-12 place-items-center rounded-full bg-muted text-muted-foreground">
          <Sliders className="size-6" />
        </div>
        <p className="mt-3 text-xs text-muted-foreground leading-relaxed">{t("studio.no_selection")}</p>
      </div>
    );
  }

  // ───────────────────────────────────────────────────────────────────────────
  // Tab 2: Selected Section Form Inspector
  // ───────────────────────────────────────────────────────────────────────────
  const currentProps = selectedSection.props || {};

  const handlePropChange = (key: string, value: any) => {
    onUpdateSectionProps(selectedSection.id, {
      ...currentProps,
      [key]: value,
    });
  };

  // Helper to format/extract localized string
  const getLocalizedValue = (val: any) => {
    if (typeof val === "object" && val !== null) {
      return val[locale] ?? val.ar ?? val.fr ?? val.en ?? "";
    }
    return val ?? "";
  };

  const handleLocalizedPropChange = (key: string, text: string) => {
    const existing = currentProps[key];
    if (typeof existing === "object" && existing !== null) {
      handlePropChange(key, { ...existing, [locale]: text });
    } else {
      handlePropChange(key, { [locale]: text });
    }
  };

  // Schema fields from manifest or inferred from currentProps
  const schemaFields: any[] = manifestComponent?.fields || Object.keys(currentProps).map((key) => {
    const val = currentProps[key];
    const kind =
      typeof val === "boolean"
        ? "boolean"
        : typeof val === "number"
        ? "number"
        : Array.isArray(val)
        ? "list"
        : key.toLowerCase().includes("image")
        ? "image"
        : key.toLowerCase().includes("color")
        ? "color"
        : key.toLowerCase().includes("product")
        ? "product"
        : key.toLowerCase().includes("collection")
        ? "collection"
        : "text";
    return { key, kind, label: key };
  });

  // Product Search Callback for SearchPicker
  async function searchProducts(query: string): Promise<PickerOption[]> {
    try {
      const res = await listProducts({ search: query, limit: 10 });
      return (res.data || []).map((p) => ({
        id: p.id,
        label: p.name,
        detail: p.sku ? `${p.sku} • ${p.price} DZD` : `${p.price} DZD`,
      }));
    } catch {
      return [];
    }
  }

  // Collection Search Callback for SearchPicker
  async function searchCollections(query: string): Promise<PickerOption[]> {
    try {
      const collections = await listCollections();
      const q = query.toLowerCase();
      return (collections || [])
        .filter((c) => !q || c.title.toLowerCase().includes(q) || c.handle.toLowerCase().includes(q))
        .map((c) => ({
          id: c.handle,
          label: c.title,
          detail: c.handle,
        }));
    } catch {
      return [];
    }
  }

  return (
    <div className="flex h-full w-80 shrink-0 flex-col border-s border-border bg-card text-card-foreground">
      {/* Inspector Header */}
      <div className="flex items-center justify-between border-b border-border p-3">
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-semibold text-xs capitalize text-foreground">
            {manifestComponent?.label?.ar ||
              manifestComponent?.label?.fr ||
              manifestComponent?.label?.en ||
              selectedSection.type.replace(/-/g, " ")}
          </h3>
          <p className="font-mono text-[10px] text-muted-foreground">{selectedSection.id}</p>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onRemoveSection(selectedSection.id)}
            className="rounded p-1 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
            title={t("studio.remove_section")}
          >
            <Trash2 className="size-3.5" />
          </button>
          <button
            type="button"
            onClick={onCloseSection}
            className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <X className="size-3.5" />
          </button>
        </div>
      </div>

      {/* Fields List */}
      <div className="flex-1 space-y-4 overflow-y-auto p-3 text-xs">
        {schemaFields.map((field) => {
          const fieldKey = field.key;
          const fieldLabel =
            typeof field.label === "object"
              ? field.label[locale] || field.label.ar || field.label.en
              : field.label || fieldKey;
          const fieldValue = currentProps[fieldKey];

          // ── Text / String Field ──────────────────────────────────────────
          if (field.kind === "text" || field.kind === "string") {
            const strVal = getLocalizedValue(fieldValue);
            return (
              <div key={fieldKey} className="space-y-1">
                <label className="block font-medium text-muted-foreground">{fieldLabel}</label>
                <Input
                  value={strVal}
                  onChange={(e) => handleLocalizedPropChange(fieldKey, e.target.value)}
                  className="h-8 text-xs"
                />
              </div>
            );
          }

          // ── Textarea Field ───────────────────────────────────────────────
          if (field.kind === "textarea") {
            const strVal = getLocalizedValue(fieldValue);
            return (
              <div key={fieldKey} className="space-y-1">
                <label className="block font-medium text-muted-foreground">{fieldLabel}</label>
                <textarea
                  rows={3}
                  value={strVal}
                  onChange={(e) => handleLocalizedPropChange(fieldKey, e.target.value)}
                  className="w-full rounded-lg border border-border bg-background p-2 text-xs focus:ring-1 focus:ring-primary focus:outline-none"
                />
              </div>
            );
          }

          // ── Rich Text Field with formatting helpers ──────────────────────
          if (field.kind === "richtext") {
            const strVal = typeof fieldValue === "string" ? fieldValue : getLocalizedValue(fieldValue);
            return (
              <div key={fieldKey} className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="block font-medium text-muted-foreground">{fieldLabel}</label>
                  <div className="flex items-center gap-1 text-muted-foreground">
                    <button
                      type="button"
                      onClick={() => handleLocalizedPropChange(fieldKey, `${strVal} **نص عريض**`)}
                      className="rounded p-1 hover:bg-muted"
                      title={t("studio.editor_bold")}
                    >
                      <Bold className="size-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleLocalizedPropChange(fieldKey, `${strVal} *نص مائل*`)}
                      className="rounded p-1 hover:bg-muted"
                      title={t("studio.editor_italic")}
                    >
                      <Italic className="size-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleLocalizedPropChange(fieldKey, `${strVal} [رابط](https://)`)}
                      className="rounded p-1 hover:bg-muted"
                      title={t("studio.editor_link")}
                    >
                      <LinkIcon className="size-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleLocalizedPropChange(fieldKey, `${strVal}\n- عنصر قائمة`)}
                      className="rounded p-1 hover:bg-muted"
                      title={t("studio.editor_list")}
                    >
                      <List className="size-3" />
                    </button>
                  </div>
                </div>
                <textarea
                  rows={4}
                  value={strVal}
                  onChange={(e) => handleLocalizedPropChange(fieldKey, e.target.value)}
                  className="w-full rounded-lg border border-border bg-background p-2 text-xs focus:ring-1 focus:ring-primary focus:outline-none"
                />
              </div>
            );
          }

          // ── Boolean / Switch Field ───────────────────────────────────────
          if (field.kind === "boolean" || field.kind === "switch") {
            return (
              <div key={fieldKey} className="flex items-center justify-between py-1">
                <label className="font-medium text-muted-foreground">{fieldLabel}</label>
                <Switch
                  checked={Boolean(fieldValue)}
                  onChange={(checked: boolean) => handlePropChange(fieldKey, checked)}
                />
              </div>
            );
          }

          // ── Number / Range Field ─────────────────────────────────────────
          if (field.kind === "number" || field.kind === "range") {
            return (
              <div key={fieldKey} className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="font-medium text-muted-foreground">{fieldLabel}</label>
                  <span className="font-mono text-muted-foreground text-[10px]">{fieldValue ?? 0}</span>
                </div>
                <Input
                  type="number"
                  min={field.min}
                  max={field.max}
                  step={field.step || 1}
                  value={fieldValue ?? 0}
                  onChange={(e) => handlePropChange(fieldKey, Number(e.target.value))}
                  className="h-8 text-xs"
                />
              </div>
            );
          }

          // ── Select Field ─────────────────────────────────────────────────
          if (field.kind === "select" && Array.isArray(field.options)) {
            return (
              <div key={fieldKey} className="space-y-1">
                <label className="block font-medium text-muted-foreground">{fieldLabel}</label>
                <Select
                  value={fieldValue ?? ""}
                  onChange={(e) => handlePropChange(fieldKey, e.target.value)}
                  size="sm"
                  className="w-full text-xs"
                >
                  {field.options.map((opt: any) => {
                    const optVal = typeof opt === "object" ? opt.value : opt;
                    const optLabel = typeof opt === "object" ? opt.label || opt.value : opt;
                    return (
                      <option key={optVal} value={optVal}>
                        {optLabel}
                      </option>
                    );
                  })}
                </Select>
              </div>
            );
          }

          // ── Image Picker (Connected to ImageUploader) ────────────────────
          if (field.kind === "image") {
            const mediaImage: MediaImage | null =
              typeof fieldValue === "object" && fieldValue?.url
                ? {
                    key: fieldValue.key || fieldValue.id || "img",
                    url: fieldValue.url,
                    width: fieldValue.width ?? 800,
                    height: fieldValue.height ?? 600,
                  }
                : typeof fieldValue === "string" && fieldValue
                ? {
                    key: "img",
                    url: fieldValue,
                    width: 800,
                    height: 600,
                  }
                : null;

            return (
              <div key={fieldKey} className="space-y-1.5">
                <label className="block font-medium text-muted-foreground">{fieldLabel}</label>
                <ImageUploader
                  value={mediaImage}
                  onChange={(img) => handlePropChange(fieldKey, img ? { url: img.url, key: img.key } : null)}
                  alt={fieldLabel}
                  shape="landscape"
                />
              </div>
            );
          }

          // ── Product Picker (SearchPicker) ────────────────────────────────
          if (field.kind === "product") {
            const selectedOption: PickerOption | null = fieldValue
              ? {
                  id: String(fieldValue),
                  label: typeof fieldValue === "object" ? fieldValue.name || fieldValue.label : String(fieldValue),
                }
              : null;

            return (
              <div key={fieldKey} className="space-y-1">
                <label className="block font-medium text-muted-foreground">{fieldLabel}</label>
                <SearchPicker
                  value={selectedOption}
                  onChange={(opt) => handlePropChange(fieldKey, opt ? opt.id : null)}
                  search={searchProducts}
                  placeholder={t("studio.pick_product")}
                  emptyLabel={t("studio.no_products_found")}
                />
              </div>
            );
          }

          // ── Collection Picker (SearchPicker) ─────────────────────────────
          if (field.kind === "collection") {
            const selectedOption: PickerOption | null = fieldValue
              ? {
                  id: String(fieldValue),
                  label: typeof fieldValue === "object" ? fieldValue.title || fieldValue.label : String(fieldValue),
                }
              : null;

            return (
              <div key={fieldKey} className="space-y-1">
                <label className="block font-medium text-muted-foreground">{fieldLabel}</label>
                <SearchPicker
                  value={selectedOption}
                  onChange={(opt) => handlePropChange(fieldKey, opt ? opt.id : null)}
                  search={searchCollections}
                  placeholder={t("studio.pick_collection")}
                  emptyLabel={t("studio.no_collections_found")}
                />
              </div>
            );
          }

          // ── Color Swatches ───────────────────────────────────────────────
          if (field.kind === "color") {
            const colorVal = typeof fieldValue === "string" ? fieldValue : "#111827";
            return (
              <div key={fieldKey} className="space-y-1.5">
                <label className="block font-medium text-muted-foreground">{fieldLabel}</label>
                <ColorSwatches
                  value={colorVal}
                  onChange={(c) => handlePropChange(fieldKey, c)}
                  label={fieldLabel}
                />
              </div>
            );
          }

          // ── Repeatable Nested Items / Blocks (Kind: list) ─────────────────
          if (field.kind === "list" && Array.isArray(fieldValue)) {
            const items = fieldValue as any[];
            const subfields = field.fields || [];

            const addItem = () => {
              const newItem: any = { id: `item-${Date.now()}`, props: {} };
              subfields.forEach((sf: any) => {
                newItem.props[sf.key] = sf.default ?? "";
              });
              handlePropChange(fieldKey, [...items, newItem]);
            };

            const removeItem = (idx: number) => {
              const next = [...items];
              next.splice(idx, 1);
              handlePropChange(fieldKey, next);
            };

            const updateItemProp = (idx: number, subKey: string, val: any) => {
              const next = [...items];
              const target = { ...next[idx] };
              target.props = { ...target.props, [subKey]: val };
              next[idx] = target;
              handlePropChange(fieldKey, next);
            };

            return (
              <div key={fieldKey} className="space-y-2 border-t border-border pt-3">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-foreground">{fieldLabel} ({items.length})</span>
                  <button
                    type="button"
                    onClick={addItem}
                    className="flex items-center gap-1 rounded bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary hover:bg-primary/20"
                  >
                    <Plus className="size-3" />
                    <span>{t("studio.add_item")}</span>
                  </button>
                </div>

                <div className="space-y-1.5">
                  {items.map((item, idx) => {
                    const itemKey = `${fieldKey}-${idx}`;
                    const isExpanded = !!expandedListItems[itemKey];
                    const itemTitle =
                      item.props?.question ||
                      item.props?.title ||
                      item.props?.heading ||
                      item.props?.label ||
                      `#${idx + 1}`;
                    const displayTitle = typeof itemTitle === "object" ? Object.values(itemTitle)[0] : itemTitle;

                    return (
                      <div key={item.id || idx} className="rounded-lg border border-border bg-background p-2">
                        <div className="flex items-center justify-between">
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedListItems((prev) => ({ ...prev, [itemKey]: !prev[itemKey] }))
                            }
                            className="flex items-center gap-1.5 font-medium text-foreground hover:text-primary text-start truncate max-w-[190px]"
                          >
                            {isExpanded ? (
                              <ChevronDown className="size-3 shrink-0" />
                            ) : (
                              <ChevronRight className="size-3 shrink-0 rtl:rotate-180" />
                            )}
                            <span className="truncate">{String(displayTitle)}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => removeItem(idx)}
                            className="text-muted-foreground hover:text-destructive p-0.5"
                            title={t("studio.remove_section")}
                          >
                            <Trash2 className="size-3" />
                          </button>
                        </div>

                        {/* Expanded subfields */}
                        {isExpanded && subfields.length > 0 && (
                          <div className="mt-2 space-y-2 border-t border-border/60 pt-2 text-[11px]">
                            {subfields.map((sf: any) => {
                              const subVal = item.props?.[sf.key] ?? "";
                              return (
                                <div key={sf.key} className="space-y-1">
                                  <label className="block text-muted-foreground font-medium">{sf.label || sf.key}</label>
                                  {sf.kind === "richtext" || sf.kind === "textarea" ? (
                                    <textarea
                                      rows={2}
                                      value={typeof subVal === "object" ? Object.values(subVal)[0] : subVal}
                                      onChange={(e) => updateItemProp(idx, sf.key, e.target.value)}
                                      className="w-full rounded border border-border bg-card p-1.5 text-xs"
                                    />
                                  ) : (
                                    <Input
                                      value={typeof subVal === "object" ? Object.values(subVal)[0] : subVal}
                                      onChange={(e) => updateItemProp(idx, sf.key, e.target.value)}
                                      className="h-7 text-xs"
                                    />
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          }

          // Fallback text field
          return (
            <div key={fieldKey} className="space-y-1">
              <label className="block font-medium text-muted-foreground">{fieldLabel}</label>
              <Input
                value={typeof fieldValue === "object" ? JSON.stringify(fieldValue) : String(fieldValue ?? "")}
                onChange={(e) => handlePropChange(fieldKey, e.target.value)}
                className="h-8 text-xs font-mono"
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
