import { useEffect, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Bookmark,
  BookmarkPlus,
  Copy,
  Eye,
  EyeOff,
  LayoutTemplate,
  Monitor,
  Plus,
  Redo2,
  Smartphone,
  Trash2,
  Undo2,
} from "lucide-react";
import { Badge, Button, Field, Input, Select } from "@/components/ui";
import { useLocale, useT } from "@/i18n/react";
import { notify } from "@/lib/notify";
import {
  ARABIC_FONTS,
  ARCHETYPE_PRESETS,
  BASE_FONT_SIZES,
  BORDER_RADII,
  BUILDER_BLOCK_TYPES,
  BUTTON_ANIMATIONS,
  BUTTON_STYLES,
  CARD_SHADOWS,
  DEFAULT_QUANTITY_BUNDLE_TIERS,
  DESIGN_ARCHETYPES,
  LATIN_FONTS,
  QUANTITY_BUNDLE_DISCOUNT_TYPES,
  SAVED_SECTION_CATEGORIES,
  cloneSavedSectionAsBlock,
  cloneTemplateDocument,
  createDefaultBlock,
  type ArabicFontFamily,
  type BaseFontSize,
  type BuilderBlock,
  type BuilderBlockType,
  type BuilderBorderRadius,
  type BuilderButtonAnimation,
  type BuilderButtonStyle,
  type BuilderCardShadow,
  type ScarcityOfferConfig,
  type DesignArchetype,
  type LandingBuilderDocument,
  type LatinFontFamily,
  type PageDesign,
  type QuantityBundleDiscountType,
  type QuantityBundlesConfig,
  type QuantityBundleTier,
  type SavedLandingSection,
  type SavedSectionCategory,
} from "../../../../../cod-shared/landing-pages/builder";
import { deleteSavedLandingSection, listSavedLandingSections } from "../api";
import { SaveSectionModal } from "./SaveSectionModal";
import { SoleneLookbookEditor } from "./SoleneLookbookEditor";
import { VelveticaLookbookEditor } from "./VelveticaLookbookEditor";
import { TemplateGalleryModal } from "./TemplateGalleryModal";

export function VisualBuilderPanel({
  value,
  onChange,
  productName,
  productPrice,
  images,
}: {
  value: LandingBuilderDocument | null | undefined;
  onChange: (next: LandingBuilderDocument) => void;
  productName: string;
  productPrice: number;
  images: Array<{ url: string; altText?: string | null }>;
}) {
  const t = useT("landing-pages");
  const locale = useLocale();
  const doc = value ?? cloneTemplateDocument("direct-cod");

  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(doc.blocks[0]?.id ?? null);
  const [inspectorTab, setInspectorTab] = useState<"content" | "design" | "lookbook">("content");
  const [viewport, setViewport] = useState<"mobile" | "desktop">("mobile");
  const [templatesOpen, setTemplatesOpen] = useState(false);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [history, setHistory] = useState<LandingBuilderDocument[]>([]);
  const [redoStack, setRedoStack] = useState<LandingBuilderDocument[]>([]);
  const [libraryTab, setLibraryTab] = useState<"blocks" | "saved">("blocks");
  const [savedSections, setSavedSections] = useState<SavedLandingSection[]>([]);
  const [savedCategory, setSavedCategory] = useState<SavedSectionCategory | "all">("all");
  const [saveTargetBlock, setSaveTargetBlock] = useState<BuilderBlock | null>(null);

  useEffect(() => {
    let active = true;
    void listSavedLandingSections()
      .then((rows) => {
        if (active) setSavedSections(rows);
      })
      .catch(() => {
        // Non-critical library fetch
      });
    return () => {
      active = false;
    };
  }, []);

  const insertSavedSection = (section: SavedLandingSection) => {
    const blk = cloneSavedSectionAsBlock(section);
    commit({ ...doc, blocks: [...doc.blocks, blk] });
    setSelectedBlockId(blk.id);
    setInspectorTab("content");
  };

  const handleDeleteSavedSection = async (sectionId: string) => {
    try {
      await deleteSavedLandingSection(sectionId);
      setSavedSections((prev) => prev.filter((s) => s.id !== sectionId));
      notify.success(t("builder.saved_section_deleted"));
    } catch {
      notify.error(t("error_generic"));
    }
  };

  const commit = (next: LandingBuilderDocument) => {
    setHistory((h) => [...h.slice(-19), doc]);
    setRedoStack([]);
    onChange(next);
  };

  const undo = () => {
    if (history.length === 0) return;
    const prev = history[history.length - 1]!;
    setHistory((h) => h.slice(0, -1));
    setRedoStack((r) => [doc, ...r]);
    onChange(prev);
  };

  const redo = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[0]!;
    setRedoStack((r) => r.slice(1));
    setHistory((h) => [...h, doc]);
    onChange(next);
  };

  const selectedBlock = doc.blocks.find((b) => b.id === selectedBlockId) ?? null;

  const addBlock = (type: BuilderBlockType) => {
    const blk = createDefaultBlock(type);
    commit({ ...doc, blocks: [...doc.blocks, blk] });
    setSelectedBlockId(blk.id);
    setInspectorTab("content");
  };

  const updateBlock = (id: string, patch: Partial<BuilderBlock>) => {
    commit({
      ...doc,
      blocks: doc.blocks.map((b) => (b.id === id ? { ...b, ...patch } : b)),
    });
  };

  const duplicateBlock = (blk: BuilderBlock) => {
    const copy: BuilderBlock = {
      ...JSON.parse(JSON.stringify(blk)),
      id: `blk_${blk.type.toLowerCase()}_${Math.random().toString(36).slice(2, 7)}`,
    };
    const idx = doc.blocks.findIndex((b) => b.id === blk.id);
    const next = [...doc.blocks];
    next.splice(idx + 1, 0, copy);
    commit({ ...doc, blocks: next });
    setSelectedBlockId(copy.id);
  };

  const removeBlock = (id: string) => {
    const next = doc.blocks.filter((b) => b.id !== id);
    commit({ ...doc, blocks: next });
    if (selectedBlockId === id) setSelectedBlockId(next[0]?.id ?? null);
  };

  const moveBlock = (from: number, to: number) => {
    if (to < 0 || to >= doc.blocks.length || from === to) return;
    const next = [...doc.blocks];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved!);
    commit({ ...doc, blocks: next });
  };

  const updateDesign = (patch: Partial<PageDesign>) => {
    commit({ ...doc, pageDesign: { ...doc.pageDesign, ...patch } });
  };

  const { colors, shape, fontFamilyAr, fontFamilyLatin, baseFontSize } = doc.pageDesign;
  const localizedCopy = (content: Record<string, unknown>) => {
    const copy = content.copy;
    if (!copy || typeof copy !== "object") return "";
    const values = copy as Record<string, unknown>;
    return String(values[locale] ?? values.en ?? values.fr ?? values.ar ?? "");
  };
  const selectedImage = (content: Record<string, unknown>) => {
    const overlay = String(content.overlayImageUrl ?? "");
    const product = String(content.productImageUrl ?? "");
    return overlay || product || images[0]?.url || "";
  };

  return (
    <div className="space-y-4">
      {/* Builder Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-card p-3">
        <div className="flex items-center gap-2">
          <Button size="sm" variant="secondary" onClick={() => setTemplatesOpen(true)}>
            <LayoutTemplate size={15} className="me-1.5" />
            {t("builder.change_template")}
          </Button>
          <Button size="sm" variant="secondary" onClick={undo} disabled={history.length === 0} aria-label={t("builder.undo")}>
            <Undo2 size={15} />
          </Button>
          <Button size="sm" variant="secondary" onClick={redo} disabled={redoStack.length === 0} aria-label={t("builder.redo")}>
            <Redo2 size={15} />
          </Button>
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-border bg-muted/40 p-1">
          <button
            type="button"
            onClick={() => setViewport("mobile")}
            className={`flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium ${
              viewport === "mobile" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
            }`}
          >
            <Smartphone size={14} />
            375px
          </button>
          <button
            type="button"
            onClick={() => setViewport("desktop")}
            className={`flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium ${
              viewport === "desktop" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
            }`}
          >
            <Monitor size={14} />
            100%
          </button>
        </div>
      </div>

      {/* 3-Column Visual Studio */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Left Panel: Blocks & Layers */}
        <div className="space-y-3 rounded-xl border border-border bg-card p-3 lg:col-span-3">
          <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            {t("builder.layers_title")}
          </div>

          <div className="space-y-1.5">
            {doc.blocks.map((blk, idx) => (
              <div
                key={blk.id}
                draggable
                onDragStart={() => setDragIndex(idx)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  if (dragIndex !== null) moveBlock(dragIndex, idx);
                  setDragIndex(null);
                }}
                onClick={() => setSelectedBlockId(blk.id)}
                className={`flex cursor-pointer items-center justify-between gap-1 rounded-lg border px-2.5 py-2 text-xs transition-colors ${
                  selectedBlockId === blk.id
                    ? "border-primary bg-primary/5 font-semibold text-foreground"
                    : "border-border hover:bg-muted/40"
                } ${!blk.visible ? "opacity-50" : ""}`}
              >
                <span className="truncate">{t(`builder.block_${blk.type}`)}</span>
                <div className="flex shrink-0 items-center gap-0.5" onClick={(e) => e.stopPropagation()}>
                  <button type="button" className="p-1 hover:text-primary" onClick={() => moveBlock(idx, idx - 1)} disabled={idx === 0}>
                    <ArrowUp size={12} />
                  </button>
                  <button type="button" className="p-1 hover:text-primary" onClick={() => moveBlock(idx, idx + 1)} disabled={idx === doc.blocks.length - 1}>
                    <ArrowDown size={12} />
                  </button>
                  <button type="button" className="p-1 hover:text-primary" onClick={() => updateBlock(blk.id, { visible: !blk.visible })}>
                    {blk.visible ? <Eye size={12} /> : <EyeOff size={12} />}
                  </button>
                  <button type="button" className="p-1 hover:text-primary" onClick={() => duplicateBlock(blk)}>
                    <Copy size={12} />
                  </button>
                  <button
                    type="button"
                    className="p-1 hover:text-primary"
                    title={t("builder.save_section_btn")}
                    onClick={() => setSaveTargetBlock(blk)}
                  >
                    <BookmarkPlus size={12} />
                  </button>
                  <button type="button" className="p-1 hover:text-rose-500" onClick={() => removeBlock(blk.id)}>
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-border pt-3">
            <div className="mb-2 grid grid-cols-2 gap-1 rounded-lg bg-muted p-1">
              <button
                type="button"
                onClick={() => setLibraryTab("blocks")}
                className={`rounded-md py-1 text-[11px] font-semibold ${
                  libraryTab === "blocks" ? "bg-card text-foreground shadow-2xs" : "text-muted-foreground"
                }`}
              >
                {t("builder.tab_standard_blocks")}
              </button>
              <button
                type="button"
                onClick={() => setLibraryTab("saved")}
                className={`flex items-center justify-center gap-1 rounded-md py-1 text-[11px] font-semibold ${
                  libraryTab === "saved" ? "bg-card text-foreground shadow-2xs" : "text-muted-foreground"
                }`}
              >
                <Bookmark size={11} />
                <span className="truncate">{t("builder.tab_saved_sections")}</span>
              </button>
            </div>

            {libraryTab === "blocks" ? (
              <div className="grid grid-cols-2 gap-1.5">
                {BUILDER_BLOCK_TYPES.map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => addBlock(type)}
                    className="flex items-center gap-1 rounded-md border border-border bg-muted/30 px-2 py-1.5 text-start text-[11px] font-medium hover:border-primary/40 hover:bg-primary/5"
                  >
                    <Plus size={11} className="shrink-0 text-primary" />
                    <span className="truncate">{t(`builder.block_${type}`)}</span>
                  </button>
                ))}
              </div>
            ) : (
              <div className="space-y-2">
                <Select
                  value={savedCategory}
                  onChange={(e) => setSavedCategory(e.currentTarget.value as SavedSectionCategory | "all")}
                >
                  <option value="all">{t("builder.saved_sections_filter_all")}</option>
                  {SAVED_SECTION_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {t(`builder.category_${cat}`)}
                    </option>
                  ))}
                </Select>
                {savedSections.filter((s) => savedCategory === "all" || s.category === savedCategory).length === 0 ? (
                  <p className="rounded-lg border border-dashed border-border p-3 text-center text-[11px] text-muted-foreground">
                    {t("builder.saved_sections_empty")}
                  </p>
                ) : (
                  <div className="max-h-60 space-y-1.5 overflow-y-auto">
                    {savedSections
                      .filter((s) => savedCategory === "all" || s.category === savedCategory)
                      .map((section) => (
                        <div
                          key={section.id}
                          onClick={() => insertSavedSection(section)}
                          className="group flex cursor-pointer items-center justify-between gap-2 rounded-lg border border-border bg-background p-2 text-xs transition hover:border-primary/50 hover:bg-primary/5"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="truncate font-semibold text-foreground">{section.name}</div>
                            <div className="mt-1 flex items-center gap-1.5">
                              <Badge tone="neutral">{t(`builder.category_${section.category}`)}</Badge>
                              <span className="truncate text-[10px] text-muted-foreground">
                                {t(`builder.block_${section.blockType}`)}
                              </span>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              void handleDeleteSavedSection(section.id);
                            }}
                            className="rounded p-1 text-muted-foreground opacity-70 hover:bg-rose-500/10 hover:text-rose-500 group-hover:opacity-100"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Center Panel: Live Interactive Canvas */}
        <div className="flex justify-center overflow-x-auto rounded-xl border border-border bg-muted/30 p-4 lg:col-span-5">
          <div
            className="min-h-[540px] w-full overflow-hidden border border-border transition-all"
            style={{
              maxWidth: viewport === "mobile" ? "375px" : "100%",
              backgroundColor: colors.background,
              color: colors.textPrimary,
              fontFamily: `"${fontFamilyAr}", "${fontFamilyLatin}", sans-serif`,
              fontSize: baseFontSize,
              borderRadius: shape.borderRadius,
            }}
          >
            <div className="space-y-3 p-3">
              {doc.blocks
                .filter((b) => b.visible)
                .map((blk) => {
                  const isSel = selectedBlockId === blk.id;
                  const blockBg = blk.style?.backgroundColor || colors.surface;
                  const blockText = blk.style?.textColor || colors.textPrimary;
                  const pad = blk.style?.paddingY === "lg" ? "24px" : blk.style?.paddingY === "sm" ? "10px" : "16px";
                  const radius = blk.style?.borderRadius || shape.borderRadius;
                  const align = blk.style?.textAlign || "start";
                  const btnRadius = shape.buttonStyle === "pill" ? "9999px" : radius;

                  return (
                    <div
                      key={blk.id}
                      onClick={() => setSelectedBlockId(blk.id)}
                      className={`cursor-pointer border transition-all ${
                        isSel ? "ring-2 ring-blue-500" : "border-black/10 hover:ring-1 hover:ring-blue-400/50"
                      }`}
                      style={{
                        backgroundColor: blockBg,
                        color: blockText,
                        padding: `${pad} 14px`,
                        borderRadius: radius,
                        textAlign: align,
                        boxShadow:
                          shape.cardShadow === "elevated"
                            ? "0 10px 25px -5px rgba(0,0,0,0.15)"
                            : shape.cardShadow === "soft"
                            ? "0 2px 10px rgba(0,0,0,0.05)"
                            : "none",
                      }}
                    >
                      {blk.type === "HeroBanner" && (
                        <div className="space-y-2 text-center">
                          {Boolean(blk.content.badge) && (
                            <span
                              className="inline-block rounded-full px-3 py-0.5 text-[11px] font-bold text-white"
                              style={{ backgroundColor: colors.accentBadge }}
                            >
                              {String(blk.content.badge)}
                            </span>
                          )}
                          <h2 className="text-lg font-extrabold">{String(blk.content.title ?? productName)}</h2>
                          <p className="text-xs" style={{ color: colors.textSecondary }}>
                            {String(blk.content.subtitle ?? "")}
                          </p>
                          <div
                            className="mt-2 inline-block px-5 py-2 text-xs font-bold"
                            style={{
                              backgroundColor: colors.primaryButton,
                              color: colors.primaryButtonText,
                              borderRadius: btnRadius,
                            }}
                          >
                            {String(blk.content.ctaText ?? "")}
                          </div>
                        </div>
                      )}

                      {blk.type === "ImageStack" && (
                        <div className="space-y-1">
                          {images.length > 0 ? (
                            images.slice(0, 2).map((img, i) => (
                              <img key={i} src={img.url} alt="" className="w-full rounded object-cover" />
                            ))
                          ) : (
                            <div className="py-6 text-center text-xs opacity-60">{t("builder.block_ImageStack")}</div>
                          )}
                        </div>
                      )}

                      {blk.type === "CodOrderForm" && (
                        <div className="space-y-2">
                          <div className="text-sm font-bold">{String(blk.content.title ?? productName)}</div>
                          <div className="text-xs font-semibold" style={{ color: colors.accentBadge }}>
                            {productName} — {productPrice} DZD
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <div className="h-8 rounded border border-current/20 opacity-60" />
                            <div className="h-8 rounded border border-current/20 opacity-60" />
                          </div>
                          <div
                            className="flex h-9 items-center justify-center text-xs font-bold"
                            style={{
                              backgroundColor: colors.primaryButton,
                              color: colors.primaryButtonText,
                              borderRadius: btnRadius,
                            }}
                          >
                            {String(blk.content.ctaText ?? "")}
                          </div>
                        </div>
                      )}

                      {blk.type !== "HeroBanner" && blk.type !== "ImageStack" && blk.type !== "CodOrderForm" &&
                        blk.type !== "masked_wordmark" && (
                        <div className="space-y-2">
                          {selectedImage(blk.content) && (
                            <img src={selectedImage(blk.content)} alt="" className="h-28 w-full object-cover" />
                          )}
                          <div className="text-xs font-bold uppercase opacity-70">{t(`builder.block_${blk.type}`)}</div>
                          <div className="text-sm font-semibold">
                            {String(blk.content.title ?? blk.content.eyebrow ?? "")}
                          </div>
                          {localizedCopy(blk.content) && (
                            <p className="text-xs" style={{ color: colors.textSecondary }}>{localizedCopy(blk.content)}</p>
                          )}
                        </div>
                      )}

                      {blk.type === "masked_wordmark" && (
                        <div className="space-y-2 text-center">
                          <div className="text-2xl font-black tracking-[0.18em]">{String(blk.content.wordmark ?? "")}</div>
                          <p className="text-xs" style={{ color: colors.textSecondary }}>{localizedCopy(blk.content)}</p>
                        </div>
                      )}

                    </div>
                  );
                })}
            </div>
          </div>
        </div>

        {/* Right Panel: Inspector (Content, Design & Lookbook Tabs) */}
        <div className="space-y-4 rounded-xl border border-border bg-card p-3 lg:col-span-4">
          <div className="grid grid-cols-3 gap-1 rounded-lg bg-muted p-1">
            <button
              type="button"
              onClick={() => setInspectorTab("content")}
              className={`rounded-md py-1.5 text-xs font-semibold ${
                inspectorTab === "content" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
              }`}
            >
              {t("builder.tab_content")}
            </button>
            <button
              type="button"
              onClick={() => setInspectorTab("design")}
              className={`rounded-md py-1.5 text-xs font-semibold ${
                inspectorTab === "design" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
              }`}
            >
              {t("builder.tab_design")}
            </button>
            <button
              type="button"
              onClick={() => setInspectorTab("lookbook")}
              className={`rounded-md py-1.5 text-xs font-semibold ${
                inspectorTab === "lookbook" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
              }`}
            >
              {t("builder.tab_lookbook")}
            </button>
          </div>

          {inspectorTab === "content" ? (
            selectedBlock ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xs font-bold text-foreground">{t(`builder.block_${selectedBlock.type}`)}</div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setSaveTargetBlock(selectedBlock)}
                  >
                    <BookmarkPlus size={13} className="me-1" />
                    {t("builder.save_section_btn")}
                  </Button>
                </div>
                {"title" in selectedBlock.content && (
                  <Field label={t("builder.field_title")}>
                    <Input
                      value={String(selectedBlock.content.title ?? "")}
                      onChange={(e) =>
                        updateBlock(selectedBlock.id, {
                          content: { ...selectedBlock.content, title: e.currentTarget.value },
                        })
                      }
                    />
                  </Field>
                )}
                {"subtitle" in selectedBlock.content && (
                  <Field label={t("builder.field_subtitle")}>
                    <Input
                      value={String(selectedBlock.content.subtitle ?? "")}
                      onChange={(e) =>
                        updateBlock(selectedBlock.id, {
                          content: { ...selectedBlock.content, subtitle: e.currentTarget.value },
                        })
                      }
                    />
                  </Field>
                )}
                {"badge" in selectedBlock.content && (
                  <Field label={t("builder.field_badge")}>
                    <Input
                      value={String(selectedBlock.content.badge ?? "")}
                      onChange={(e) =>
                        updateBlock(selectedBlock.id, {
                          content: { ...selectedBlock.content, badge: e.currentTarget.value },
                        })
                      }
                    />
                  </Field>
                )}
                {"ctaText" in selectedBlock.content && (
                  <Field label={t("builder.field_cta")}>
                    <Input
                      value={String(selectedBlock.content.ctaText ?? "")}
                      onChange={(e) =>
                        updateBlock(selectedBlock.id, {
                          content: { ...selectedBlock.content, ctaText: e.currentTarget.value },
                        })
                      }
                    />
                  </Field>
                )}
                {"videoUrl" in selectedBlock.content && (
                  <Field label={t("builder.field_video_url")}>
                    <Input
                      value={String(selectedBlock.content.videoUrl ?? "")}
                      onChange={(e) =>
                        updateBlock(selectedBlock.id, {
                          content: { ...selectedBlock.content, videoUrl: e.currentTarget.value },
                        })
                      }
                      dir="ltr"
                    />
                  </Field>
                )}
                {"productImageUrl" in selectedBlock.content && (
                  <Field label={t("builder.field_product_photo")}>
                    <Select
                      value={String(selectedBlock.content.productImageUrl ?? "")}
                      onChange={(e) =>
                        updateBlock(selectedBlock.id, {
                          content: { ...selectedBlock.content, productImageUrl: e.currentTarget.value },
                        })
                      }
                    >
                      <option value="">{t("builder.field_photo_auto")}</option>
                      {images.map((image) => (
                        <option key={image.url} value={image.url}>{image.altText || image.url}</option>
                      ))}
                    </Select>
                  </Field>
                )}
                {"overlayImageUrl" in selectedBlock.content && (
                  <Field label={t("builder.field_overlay_photo")}>
                    <Select
                      value={String(selectedBlock.content.overlayImageUrl ?? "")}
                      onChange={(e) =>
                        updateBlock(selectedBlock.id, {
                          content: { ...selectedBlock.content, overlayImageUrl: e.currentTarget.value },
                        })
                      }
                    >
                      <option value="">{t("builder.field_overlay_auto")}</option>
                      {images.map((image) => (
                        <option key={image.url} value={image.url}>{image.altText || image.url}</option>
                      ))}
                    </Select>
                  </Field>
                )}

                {/* Per-block Style Overrides */}
                <div className="space-y-2 border-t border-border pt-3">
                  <div className="text-xs font-semibold text-muted-foreground">{t("builder.block_style_title")}</div>
                  <div className="grid grid-cols-2 gap-2">
                    <Field label={t("builder.color_bg")}>
                      <Input
                        type="color"
                        value={selectedBlock.style?.backgroundColor || colors.surface}
                        onChange={(e) =>
                          updateBlock(selectedBlock.id, {
                            style: { ...selectedBlock.style, backgroundColor: e.currentTarget.value },
                          })
                        }
                      />
                    </Field>
                    <Field label={t("builder.color_text")}>
                      <Input
                        type="color"
                        value={selectedBlock.style?.textColor || colors.textPrimary}
                        onChange={(e) =>
                          updateBlock(selectedBlock.id, {
                            style: { ...selectedBlock.style, textColor: e.currentTarget.value },
                          })
                        }
                      />
                    </Field>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <Field label={t("builder.padding_y")}>
                      <Select
                        value={selectedBlock.style?.paddingY ?? "md"}
                        onChange={(e) =>
                          updateBlock(selectedBlock.id, {
                            style: { ...selectedBlock.style, paddingY: e.target.value as "sm" | "md" | "lg" },
                          })
                        }
                      >
                        <option value="sm">SM</option>
                        <option value="md">MD</option>
                        <option value="lg">LG</option>
                      </Select>
                    </Field>
                    <Field label={t("builder.text_align")}>
                      <Select
                        value={selectedBlock.style?.textAlign ?? "start"}
                        onChange={(e) =>
                          updateBlock(selectedBlock.id, {
                            style: { ...selectedBlock.style, textAlign: e.target.value as "start" | "center" | "end" },
                          })
                        }
                      >
                        <option value="start">Start</option>
                        <option value="center">Center</option>
                        <option value="end">End</option>
                      </Select>
                    </Field>
                  </div>
                </div>
              </div>
            ) : (
              <div className="py-8 text-center text-xs text-muted-foreground">{t("builder.select_block_hint")}</div>
            )
          ) : inspectorTab === "lookbook" ? (
            doc.templateId === "velvetica-dark-lookbook" || doc.templateId === "velvetica_dark_lookbook" ? (
              <VelveticaLookbookEditor
                value={doc.velveticaLookbook}
                onChange={(velveticaLookbook) => commit({ ...doc, velveticaLookbook })}
              />
            ) : (
              <SoleneLookbookEditor
                value={doc.soleneLookbook}
                onChange={(soleneLookbook) => commit({ ...doc, soleneLookbook })}
              />
            )
          ) : (
            <div className="space-y-3">
              <div className="text-xs font-bold text-foreground">{t("builder.page_design_title")}</div>

              <div className="space-y-2 rounded-lg border border-border bg-muted/30 p-2.5">
                <label className="flex items-center justify-between text-xs">
                  <span>{t("builder.show_store_header")}</span>
                  <input
                    type="checkbox"
                    checked={doc.showStoreHeader !== false}
                    onChange={(e) => commit({ ...doc, showStoreHeader: e.currentTarget.checked })}
                  />
                </label>
                <label className="flex items-center justify-between text-xs">
                  <span>{t("builder.show_more_products")}</span>
                  <input
                    type="checkbox"
                    checked={doc.showMoreProducts !== false}
                    onChange={(e) => commit({ ...doc, showMoreProducts: e.currentTarget.checked })}
                  />
                </label>
              </div>

              {doc.templateId === "express-mobile" && (
                <div className="space-y-2 rounded-lg border border-primary/20 bg-primary/5 p-2.5">
                  <div className="text-xs font-bold text-foreground">{t("builder.express_options_title")}</div>
                  <Field label={t("builder.express_offer_pill")}>
                    <Input
                      value={doc.expressOptions?.offerPillText ?? ""}
                      onChange={(e) =>
                        commit({
                          ...doc,
                          expressOptions: { ...doc.expressOptions, offerPillText: e.currentTarget.value },
                        })
                      }
                    />
                  </Field>
                  <Field label={t("builder.field_cta")}>
                    <Input
                      value={doc.expressOptions?.ctaText ?? ""}
                      onChange={(e) =>
                        commit({
                          ...doc,
                          expressOptions: { ...doc.expressOptions, ctaText: e.currentTarget.value },
                        })
                      }
                    />
                  </Field>
                  <label className="flex items-center justify-between text-xs">
                    <span>{t("builder.express_sticky_header")}</span>
                    <input
                      type="checkbox"
                      checked={doc.expressOptions?.showStickyMiniHeader !== false}
                      onChange={(e) =>
                        commit({
                          ...doc,
                          expressOptions: { ...doc.expressOptions, showStickyMiniHeader: e.currentTarget.checked },
                        })
                      }
                    />
                  </label>
                  <label className="flex items-center justify-between text-xs">
                    <span>{t("builder.express_order_summary")}</span>
                    <input
                      type="checkbox"
                      checked={doc.expressOptions?.showOrderSummary !== false}
                      onChange={(e) =>
                        commit({
                          ...doc,
                          expressOptions: { ...doc.expressOptions, showOrderSummary: e.currentTarget.checked },
                        })
                      }
                    />
                  </label>
                  <label className="flex items-center justify-between text-xs">
                    <span>{t("builder.express_floating_whatsapp")}</span>
                    <input
                      type="checkbox"
                      checked={doc.expressOptions?.showFloatingWhatsapp !== false}
                      onChange={(e) =>
                        commit({
                          ...doc,
                          expressOptions: { ...doc.expressOptions, showFloatingWhatsapp: e.currentTarget.checked },
                        })
                      }
                    />
                  </label>
                </div>
              )}

              <div className="space-y-2 rounded-lg border border-border bg-muted/20 p-3">
                <p className="text-[11px] font-bold text-foreground">{t("builder.archetype_title")}</p>
                <div className="grid grid-cols-3 gap-1.5">
                  {DESIGN_ARCHETYPES.map((arch) => {
                    const active = (doc.pageDesign.archetype ?? "shopify") === arch;
                    return (
                      <button
                        key={arch}
                        type="button"
                        onClick={() =>
                          commit({
                            ...doc,
                            pageDesign: { ...ARCHETYPE_PRESETS[arch].pageDesign },
                          })
                        }
                        className={`rounded-lg border px-2 py-1.5 text-[11px] font-semibold transition-colors ${
                          active
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border bg-card text-foreground hover:border-primary/40"
                        }`}
                      >
                        {t(`builder.archetype_${arch}`)}
                      </button>
                    );
                  })}
                </div>
                <div className="space-y-1.5 pt-1 text-xs">
                  <label className="flex items-center justify-between gap-2">
                    <span>{t("builder.conversion_scarcity")}</span>
                    <input
                      type="checkbox"
                      checked={doc.conversionOptions?.showScarcityMeter !== false}
                      onChange={(e) =>
                        commit({
                          ...doc,
                          conversionOptions: {
                            ...doc.conversionOptions,
                            showScarcityMeter: e.currentTarget.checked,
                          },
                        })
                      }
                    />
                  </label>
                  <label className="flex items-center justify-between gap-2">
                    <span>{t("builder.conversion_histogram")}</span>
                    <input
                      type="checkbox"
                      checked={doc.conversionOptions?.showRatingHistogram !== false}
                      onChange={(e) =>
                        commit({
                          ...doc,
                          conversionOptions: {
                            ...doc.conversionOptions,
                            showRatingHistogram: e.currentTarget.checked,
                          },
                        })
                      }
                    />
                  </label>
                </div>

                {(() => {
                  const bundles: QuantityBundlesConfig = doc.quantityBundles ?? {
                    enabled: doc.conversionOptions?.showBundleTiers === true,
                    tiers: [],
                  };
                  const updateBundles = (next: QuantityBundlesConfig) => {
                    commit({
                      ...doc,
                      quantityBundles: next,
                      conversionOptions: {
                        ...doc.conversionOptions,
                        showBundleTiers: next.enabled,
                      },
                    });
                  };
                  const updateTier = (idx: number, patch: Partial<QuantityBundleTier>) => {
                    const nextTiers = bundles.tiers.map((tier, i) =>
                      i === idx ? { ...tier, ...patch } : tier,
                    );
                    updateBundles({ ...bundles, tiers: nextTiers });
                  };
                  const removeTier = (idx: number) => {
                    updateBundles({
                      ...bundles,
                      tiers: bundles.tiers.filter((_, i) => i !== idx),
                    });
                  };
                  const addTier = () => {
                    const maxQty = bundles.tiers.reduce((m, item) => Math.max(m, item.qty), 0);
                    updateBundles({
                      ...bundles,
                      tiers: [
                        ...bundles.tiers,
                        {
                          qty: maxQty + 1,
                          discountType: "percent",
                          discountValue: 10,
                          freeShipping: false,
                        },
                      ],
                    });
                  };
                  return (
                    <div className="space-y-2 border-t border-border pt-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold text-foreground">
                          {t("builder.bundles_title")}
                        </span>
                        <label className="flex cursor-pointer items-center gap-1.5 text-xs">
                          <span>{t("builder.bundles_toggle")}</span>
                          <input
                            type="checkbox"
                            checked={bundles.enabled}
                            onChange={(e) => {
                              const enabled = e.currentTarget.checked;
                              updateBundles({
                                enabled,
                                tiers:
                                  enabled && bundles.tiers.length === 0
                                    ? DEFAULT_QUANTITY_BUNDLE_TIERS.map((item) => ({ ...item }))
                                    : bundles.tiers,
                              });
                            }}
                          />
                        </label>
                      </div>
                      {bundles.enabled && (
                        <div className="space-y-2">
                          {bundles.tiers.map((tier, idx) => (
                            <div
                              key={idx}
                              className="space-y-1.5 rounded-md border border-border bg-card p-2 text-xs"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[11px] font-semibold text-muted-foreground">
                                  #{idx + 1}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => removeTier(idx)}
                                  title={t("builder.bundles_remove_tier")}
                                  aria-label={t("builder.bundles_remove_tier")}
                                  className="rounded p-1 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                              <div className="grid grid-cols-2 gap-1.5">
                                <Field label={t("builder.bundles_qty")}>
                                  <Input
                                    type="number"
                                    min={1}
                                    value={tier.qty}
                                    onChange={(e) => {
                                      const parsed = Number.parseInt(e.currentTarget.value, 10);
                                      updateTier(idx, {
                                        qty: Number.isFinite(parsed) && parsed >= 1 ? parsed : 1,
                                      });
                                    }}
                                  />
                                </Field>
                                <div className="flex items-end pb-1.5">
                                  <label className="flex cursor-pointer items-center gap-1.5 text-[11px] font-medium">
                                    <input
                                      type="checkbox"
                                      checked={Boolean(tier.freeShipping)}
                                      onChange={(e) =>
                                        updateTier(idx, { freeShipping: e.currentTarget.checked })
                                      }
                                    />
                                    <span>{t("builder.bundles_free_shipping")}</span>
                                  </label>
                                </div>
                              </div>
                              <div className="grid grid-cols-2 gap-1.5">
                                <Field label={t("builder.bundles_discount_type")}>
                                  <Select
                                    value={tier.discountType ?? "percent"}
                                    onChange={(e) =>
                                      updateTier(idx, {
                                        discountType: e.target.value as QuantityBundleDiscountType,
                                      })
                                    }
                                  >
                                    {QUANTITY_BUNDLE_DISCOUNT_TYPES.map((dt) => (
                                      <option key={dt} value={dt}>
                                        {t(`builder.bundles_type_${dt}`)}
                                      </option>
                                    ))}
                                  </Select>
                                </Field>
                                <Field label={t("builder.bundles_discount_value")}>
                                  <Input
                                    type="number"
                                    min={0}
                                    max={tier.discountType === "percent" ? 100 : undefined}
                                    value={tier.discountValue ?? 0}
                                    onChange={(e) => {
                                      const parsed = Number.parseFloat(e.currentTarget.value);
                                      updateTier(idx, {
                                        discountValue:
                                          Number.isFinite(parsed) && parsed >= 0 ? parsed : 0,
                                      });
                                    }}
                                  />
                                </Field>
                              </div>
                              <div className="grid grid-cols-2 gap-1.5">
                                <Field label={t("builder.bundles_label")}>
                                  <Input
                                    value={tier.label ?? ""}
                                    placeholder={t("builder.bundles_label_placeholder")}
                                    onChange={(e) =>
                                      updateTier(idx, { label: e.currentTarget.value })
                                    }
                                  />
                                </Field>
                                <Field label={t("builder.bundles_badge")}>
                                  <Input
                                    value={tier.badge ?? ""}
                                    placeholder={t("builder.bundles_badge_placeholder")}
                                    onChange={(e) =>
                                      updateTier(idx, { badge: e.currentTarget.value })
                                    }
                                  />
                                </Field>
                              </div>
                            </div>
                          ))}
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="w-full"
                            onClick={addTier}
                          >
                            <Plus className="mr-1 h-3.5 w-3.5" />
                            {t("builder.bundles_add_tier")}
                          </Button>
                        </div>
                      )}
                    </div>
                  );
                })()}
                {(() => {
                  const scarcity: ScarcityOfferConfig = doc.scarcityOffer ?? {
                    enabled: false,
                    stockLeft: 7,
                    countdownMinutes: 15,
                    label: "",
                  };
                  const updateScarcity = (patch: Partial<ScarcityOfferConfig>) => {
                    commit({
                      ...doc,
                      scarcityOffer: {
                        ...scarcity,
                        ...patch,
                      },
                    });
                  };
                  return (
                    <div className="space-y-2 border-t border-border pt-2">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[11px] font-bold text-foreground">
                          {t("builder.scarcity_offer_title")}
                        </p>
                        <label className="flex cursor-pointer items-center gap-1.5 text-xs">
                          <input
                            type="checkbox"
                            checked={scarcity.enabled === true}
                            onChange={(e) =>
                              updateScarcity({ enabled: e.currentTarget.checked })
                            }
                          />
                          <span>{t("builder.scarcity_offer_enable")}</span>
                        </label>
                      </div>
                      {scarcity.enabled && (
                        <div className="space-y-1.5 rounded-md border border-border bg-card p-2 text-xs">
                          <div className="grid grid-cols-2 gap-1.5">
                            <Field label={t("builder.scarcity_offer_stock_left")}>
                              <Input
                                type="number"
                                min={0}
                                max={10000}
                                value={scarcity.stockLeft ?? ""}
                                onChange={(e) => {
                                  const raw = e.currentTarget.value.trim();
                                  const parsed = raw === "" ? undefined : Number.parseInt(raw, 10);
                                  updateScarcity({
                                    stockLeft:
                                      parsed !== undefined && Number.isFinite(parsed) && parsed >= 0
                                        ? parsed
                                        : undefined,
                                  });
                                }}
                              />
                            </Field>
                            <Field label={t("builder.scarcity_offer_countdown_minutes")}>
                              <Input
                                type="number"
                                min={0}
                                max={10080}
                                value={scarcity.countdownMinutes ?? ""}
                                onChange={(e) => {
                                  const raw = e.currentTarget.value.trim();
                                  const parsed = raw === "" ? undefined : Number.parseInt(raw, 10);
                                  updateScarcity({
                                    countdownMinutes:
                                      parsed !== undefined && Number.isFinite(parsed) && parsed >= 0
                                        ? parsed
                                        : undefined,
                                  });
                                }}
                              />
                            </Field>
                          </div>
                          <Field label={t("builder.scarcity_offer_label")}>
                            <Input
                              type="text"
                              maxLength={200}
                              placeholder={t("builder.scarcity_offer_label_placeholder")}
                              value={scarcity.label ?? ""}
                              onChange={(e) =>
                                updateScarcity({ label: e.currentTarget.value })
                              }
                            />
                          </Field>
                        </div>
                      )}
                    </div>
                  );
                })()}
                <div className="space-y-1.5 border-t border-border pt-2">
                  <p className="text-[11px] font-bold text-foreground">{t("builder.showcase_style_title")}</p>
                  <div className="grid grid-cols-1 gap-1.5">
                    {(["grid", "clothing_rail", "cinematic_aura", "lookbook_hotspots", "diagonal_staircase"] as const).map((styleKey) => {
                      const active = (doc.conversionOptions?.productShowcaseStyle ?? "grid") === styleKey;
                      return (
                        <button
                          key={styleKey}
                          type="button"
                          onClick={() =>
                            commit({
                              ...doc,
                              conversionOptions: {
                                ...doc.conversionOptions,
                                productShowcaseStyle: styleKey,
                              },
                            })
                          }
                          className={`flex items-center justify-between rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition-colors ${
                            active
                              ? "border-primary bg-primary text-primary-foreground"
                              : "border-border bg-card text-foreground hover:border-primary/40"
                          }`}
                        >
                          <span>
                            {t(
                              styleKey === "grid"
                                ? "builder.showcase_grid"
                                : styleKey === "clothing_rail"
                                  ? "builder.showcase_rail"
                                  : styleKey === "cinematic_aura"
                                    ? "builder.showcase_aura"
                                    : styleKey === "lookbook_hotspots"
                                      ? "builder.showcase_lookbook"
                                      : "builder.showcase_diagonal",
                            )}
                          </span>
                          {styleKey === "clothing_rail" && (
                            <span className="rounded-full bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-bold">
                              {t("builder.showcase_rail_badge")}
                            </span>
                          )}
                          {styleKey === "cinematic_aura" && (
                            <span className="rounded-full bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-bold">
                              {t("builder.showcase_aura_badge")}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <Field label={t("builder.font_ar")}>
                <Select
                  value={fontFamilyAr}
                  onChange={(e) => updateDesign({ fontFamilyAr: e.target.value as ArabicFontFamily })}
                >
                  {ARABIC_FONTS.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </Select>
              </Field>

              <Field label={t("builder.font_latin")}>
                <Select
                  value={fontFamilyLatin}
                  onChange={(e) => updateDesign({ fontFamilyLatin: e.target.value as LatinFontFamily })}
                >
                  {LATIN_FONTS.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </Select>
              </Field>

              <div className="grid grid-cols-2 gap-2">
                <Field label={t("builder.font_size")}>
                  <Select
                    value={baseFontSize}
                    onChange={(e) => updateDesign({ baseFontSize: e.target.value as BaseFontSize })}
                  >
                    {BASE_FONT_SIZES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label={t("builder.border_radius")}>
                  <Select
                    value={shape.borderRadius}
                    onChange={(e) =>
                      updateDesign({ shape: { ...shape, borderRadius: e.target.value as BuilderBorderRadius } })
                    }
                  >
                    {BORDER_RADII.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </Select>
                </Field>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <Field label={t("builder.button_style")}>
                  <Select
                    value={shape.buttonStyle}
                    onChange={(e) =>
                      updateDesign({ shape: { ...shape, buttonStyle: e.target.value as BuilderButtonStyle } })
                    }
                  >
                    {BUTTON_STYLES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label={t("builder.button_anim")}>
                  <Select
                    value={shape.buttonAnimation}
                    onChange={(e) =>
                      updateDesign({ shape: { ...shape, buttonAnimation: e.target.value as BuilderButtonAnimation } })
                    }
                  >
                    {BUTTON_ANIMATIONS.map((a) => (
                      <option key={a} value={a}>
                        {a}
                      </option>
                    ))}
                  </Select>
                </Field>
              </div>

              <Field label={t("builder.card_shadow")}>
                <Select
                  value={shape.cardShadow}
                  onChange={(e) =>
                    updateDesign({ shape: { ...shape, cardShadow: e.target.value as BuilderCardShadow } })
                  }
                >
                  {CARD_SHADOWS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </Select>
              </Field>

              <div className="grid grid-cols-2 gap-2 border-t border-border pt-2">
                <Field label={t("builder.color_page_bg")}>
                  <Input
                    type="color"
                    value={colors.background}
                    onChange={(e) => updateDesign({ colors: { ...colors, background: e.currentTarget.value } })}
                  />
                </Field>
                <Field label={t("builder.color_surface")}>
                  <Input
                    type="color"
                    value={colors.surface}
                    onChange={(e) => updateDesign({ colors: { ...colors, surface: e.currentTarget.value } })}
                  />
                </Field>
                <Field label={t("builder.color_btn")}>
                  <Input
                    type="color"
                    value={colors.primaryButton}
                    onChange={(e) => updateDesign({ colors: { ...colors, primaryButton: e.currentTarget.value } })}
                  />
                </Field>
                <Field label={t("builder.color_accent")}>
                  <Input
                    type="color"
                    value={colors.accentBadge}
                    onChange={(e) => updateDesign({ colors: { ...colors, accentBadge: e.currentTarget.value } })}
                  />
                </Field>
              </div>
            </div>
          )}
        </div>
      </div>

      <TemplateGalleryModal
        open={templatesOpen}
        onClose={() => setTemplatesOpen(false)}
        selectedId={doc.templateId}
        onSelect={(nextDoc) => {
          commit(nextDoc);
          setSelectedBlockId(nextDoc.blocks[0]?.id ?? null);
        }}
      />

      <SaveSectionModal
        open={saveTargetBlock !== null}
        block={saveTargetBlock}
        onClose={() => setSaveTargetBlock(null)}
        onSaved={(section) => {
          setSavedSections((prev) => [section, ...prev]);
          setLibraryTab("saved");
        }}
      />
    </div>
  );
}
