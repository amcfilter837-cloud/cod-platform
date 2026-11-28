import {
  ArrowLeft,
  Loader2,
  Monitor,
  MousePointerClick,
  Play,
  Redo2,
  Save,
  Smartphone,
  Tablet,
  Undo2,
  UploadCloud,
} from "lucide-react";
import { Badge, Button } from "@/components/ui";
import { Select } from "@/components/ui/select";
import { useT } from "@/i18n/react";

export type ViewportMode = "desktop" | "tablet" | "mobile";
export type StudioLocale = "ar" | "fr" | "en";
export type PreviewMode = "edit" | "interactive";

export interface StudioHeaderProps {
  themeName: string;
  themeId: string;
  surface: string;
  onSurfaceChange: (surface: string) => void;
  locale: StudioLocale;
  onLocaleChange: (locale: StudioLocale) => void;
  viewport: ViewportMode;
  onViewportChange: (viewport: ViewportMode) => void;
  previewMode?: PreviewMode;
  onPreviewModeChange?: (mode: PreviewMode) => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  isSaving: boolean;
  isPublishing: boolean;
  hasUnsavedChanges: boolean;
  onSaveDraft: () => void;
  onPublish: () => void;
}

export const SURFACES = [
  { id: "home", labelKey: "studio.page_home" },
  { id: "product", labelKey: "studio.page_product" },
  { id: "collection", labelKey: "studio.page_collection" },
  { id: "checkout", labelKey: "studio.page_checkout" },
  { id: "cart", labelKey: "studio.page_cart" },
  { id: "thank-you", labelKey: "studio.page_thank_you" },
  { id: "track-order", labelKey: "studio.page_track_order" },
];

export function StudioHeader({
  themeName,
  themeId,
  surface,
  onSurfaceChange,
  locale,
  onLocaleChange,
  viewport,
  onViewportChange,
  previewMode = "edit",
  onPreviewModeChange,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  isSaving,
  isPublishing,
  hasUnsavedChanges,
  onSaveDraft,
  onPublish,
}: StudioHeaderProps) {
  const t = useT("themes");

  return (
    <header className="flex h-14 w-full shrink-0 items-center justify-between border-b border-border bg-card px-3 text-card-foreground shadow-xs select-none">
      {/* Left: Back button, Theme info, Surface selector, Locale switcher */}
      <div className="flex items-center gap-2">
        <a
          href="/themes"
          className="flex size-8 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          title={t("studio.back")}
        >
          <ArrowLeft className="size-4 rtl:rotate-180" />
        </a>

        <div className="hidden items-center gap-1.5 sm:flex">
          <span className="font-semibold text-sm tracking-tight">{themeName}</span>
          <Badge tone="neutral" className="font-mono text-xs text-muted-foreground">
            {themeId}
          </Badge>
        </div>

        <div className="h-5 w-px bg-border" />

        {/* Surface / Page selector */}
        <Select
          value={surface}
          onChange={(e) => onSurfaceChange(e.target.value)}
          size="sm"
          className="h-8 font-medium text-xs"
        >
          {SURFACES.map((s) => (
            <option key={s.id} value={s.id}>
              {t(s.labelKey)}
            </option>
          ))}
        </Select>

        {/* Locale toggle */}
        <div className="flex h-8 items-center rounded-lg border border-border bg-background p-0.5 text-xs">
          {(["ar", "fr", "en"] as StudioLocale[]).map((loc) => (
            <button
              key={loc}
              type="button"
              onClick={() => onLocaleChange(loc)}
              className={`rounded-md px-2 py-0.5 font-medium uppercase transition-colors ${
                locale === loc
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {loc}
            </button>
          ))}
        </div>
      </div>

      {/* Center: Viewport switchers, Edit/Interactive mode & Undo/Redo */}
      <div className="flex items-center gap-2">
        {/* Undo / Redo */}
        <div className="hidden items-center rounded-lg border border-border bg-background p-0.5 md:flex">
          <button
            type="button"
            onClick={onUndo}
            disabled={!canUndo}
            className="flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground disabled:opacity-30"
            title={t("studio.undo")}
          >
            <Undo2 className="size-3.5" />
          </button>
          <button
            type="button"
            onClick={onRedo}
            disabled={!canRedo}
            className="flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground disabled:opacity-30"
            title={t("studio.redo")}
          >
            <Redo2 className="size-3.5" />
          </button>
        </div>

        {/* Edit / Interactive Mode Toggle */}
        {onPreviewModeChange && (
          <div className="hidden h-8 items-center rounded-lg border border-border bg-background p-0.5 sm:flex">
            <button
              type="button"
              onClick={() => onPreviewModeChange("edit")}
              className={`flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-colors ${
                previewMode === "edit"
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              title={t("studio.mode_edit")}
            >
              <MousePointerClick className="size-3" />
              <span className="hidden lg:inline">{t("studio.mode_edit")}</span>
            </button>
            <button
              type="button"
              onClick={() => onPreviewModeChange("interactive")}
              className={`flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-colors ${
                previewMode === "interactive"
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              title={t("studio.mode_interactive")}
            >
              <Play className="size-3" />
              <span className="hidden lg:inline">{t("studio.mode_interactive")}</span>
            </button>
          </div>
        )}

        {/* Viewport Modes */}
        <div className="flex h-8 items-center rounded-lg border border-border bg-background p-0.5">
          <button
            type="button"
            onClick={() => onViewportChange("desktop")}
            className={`flex size-7 items-center justify-center rounded-md transition-colors ${
              viewport === "desktop"
                ? "bg-primary text-primary-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
            title={t("studio.preview_desktop")}
          >
            <Monitor className="size-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onViewportChange("tablet")}
            className={`flex size-7 items-center justify-center rounded-md transition-colors ${
              viewport === "tablet"
                ? "bg-primary text-primary-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
            title={t("studio.preview_tablet")}
          >
            <Tablet className="size-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onViewportChange("mobile")}
            className={`flex size-7 items-center justify-center rounded-md transition-colors ${
              viewport === "mobile"
                ? "bg-primary text-primary-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
            title={t("studio.preview_mobile")}
          >
            <Smartphone className="size-3.5" />
          </button>
        </div>
      </div>

      {/* Right: Save Draft & Publish Buttons */}
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onSaveDraft}
          disabled={isSaving || !hasUnsavedChanges}
          className="h-8 gap-1.5 text-xs"
        >
          {isSaving ? (
            <Loader2 className="size-3.5 animate-spin" />
          ) : (
            <Save className="size-3.5" />
          )}
          <span>{isSaving ? t("studio.saving") : t("studio.save_draft")}</span>
        </Button>

        <Button
          type="button"
          size="sm"
          onClick={onPublish}
          disabled={isPublishing}
          className="h-8 gap-1.5 bg-emerald-600 text-xs font-semibold text-white shadow-xs hover:bg-emerald-700 dark:bg-emerald-600 dark:hover:bg-emerald-500"
        >
          {isPublishing ? (
            <Loader2 className="size-3.5 animate-spin" />
          ) : (
            <UploadCloud className="size-3.5" />
          )}
          <span>{isPublishing ? t("studio.publishing") : t("studio.publish")}</span>
        </Button>
      </div>
    </header>
  );
}
