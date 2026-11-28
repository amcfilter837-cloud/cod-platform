import { useState } from "react";
import {
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Copy,
  Eye,
  EyeOff,
  GripVertical,
  Layers,
  LayoutGrid,
  Plus,
  Sliders,
  Trash2,
  X,
  FileText,
  HelpCircle,
  Sparkles,
  ShoppingBag,
  Image as ImageIcon,
  MessageSquare,
  Clock,
  Compass,
} from "lucide-react";
import { Badge, Button, Input } from "@/components/ui";
import { useT } from "@/i18n/react";

export interface StudioSectionInstance {
  id: string;
  type: string;
  hidden?: boolean;
  props?: Record<string, any>;
  slots?: Record<string, any[]>;
  [key: string]: any;
}

export interface StudioSectionsTreeProps {
  activeTab: "sections" | "settings";
  onTabChange: (tab: "sections" | "settings") => void;
  headerSections?: StudioSectionInstance[];
  sections: StudioSectionInstance[];
  footerSections?: StudioSectionInstance[];
  selectedSectionId: string | null;
  onSelectSection: (id: string | null) => void;
  onReorderSections: (newSections: StudioSectionInstance[]) => void;
  onToggleSectionVisibility: (id: string) => void;
  onDuplicateSection: (id: string) => void;
  onRemoveSection: (id: string) => void;
  onAddSection: (type: string) => void;
  onAddBlock?: (sectionId: string, listKey: string) => void;
  onRemoveBlock?: (sectionId: string, listKey: string, blockIndex: number) => void;
  manifestComponents?: Record<string, any>;
}

// Icon mapper for catalog and section list
function getSectionIcon(type: string) {
  if (type.includes("hero") || type.includes("banner")) return ImageIcon;
  if (type.includes("product") || type.includes("best-sellers") || type.includes("catalog")) return ShoppingBag;
  if (type.includes("faq")) return HelpCircle;
  if (type.includes("review") || type.includes("testimonial")) return MessageSquare;
  if (type.includes("countdown") || type.includes("timer")) return Clock;
  if (type.includes("category")) return LayoutGrid;
  if (type.includes("whatsapp") || type.includes("cta")) return Sparkles;
  if (type.includes("text")) return FileText;
  return Compass;
}

export function StudioSectionsTree({
  activeTab,
  onTabChange,
  headerSections = [],
  sections,
  footerSections = [],
  selectedSectionId,
  onSelectSection,
  onReorderSections,
  onToggleSectionVisibility,
  onDuplicateSection,
  onRemoveSection,
  onAddSection,
  onAddBlock,
  onRemoveBlock,
  manifestComponents = {},
}: StudioSectionsTreeProps) {
  const t = useT("themes");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [catalogSearch, setCatalogSearch] = useState("");
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const [expandedBlocks, setExpandedBlocks] = useState<Record<string, boolean>>({});

  const toggleExpand = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setExpandedBlocks((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const moveSection = (index: number, direction: "up" | "down") => {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= sections.length) return;
    const next = [...sections];
    const [moved] = next.splice(index, 1);
    next.splice(targetIndex, 0, moved);
    onReorderSections(next);
  };

  const availableComponentTypes = Object.entries(manifestComponents).filter(
    ([type, spec]: [string, any]) => {
      if (!catalogSearch.trim()) return true;
      const q = catalogSearch.toLowerCase();
      const label = typeof spec.label === "object" ? Object.values(spec.label).join(" ") : spec.label || "";
      return type.toLowerCase().includes(q) || String(label).toLowerCase().includes(q);
    },
  );

  // Helper to detect nested repeatable blocks inside a section
  function getNestedBlocks(section: StudioSectionInstance): { listKey: string; items: any[] } | null {
    const spec = manifestComponents[section.type];
    const listField = spec?.fields?.find((f: any) => f.kind === "list");
    if (listField && Array.isArray(section.props?.[listField.key])) {
      return { listKey: listField.key, items: section.props[listField.key] };
    }
    // Check known common list keys in props
    for (const key of ["questions", "slides", "items", "features", "testimonials", "tabs"]) {
      if (Array.isArray(section.props?.[key])) {
        return { listKey: key, items: section.props[key] };
      }
    }
    // Check slots
    if (section.slots) {
      for (const [slotKey, slotItems] of Object.entries(section.slots)) {
        if (Array.isArray(slotItems) && slotItems.length > 0) {
          return { listKey: `slot:${slotKey}`, items: slotItems };
        }
      }
    }
    return null;
  }

  return (
    <div className="flex h-full w-80 shrink-0 flex-col border-e border-border bg-card text-card-foreground">
      {/* Top Tabs */}
      <div className="grid grid-cols-2 border-b border-border p-1.5 text-xs font-semibold">
        <button
          type="button"
          onClick={() => onTabChange("sections")}
          className={`flex items-center justify-center gap-1.5 rounded-md py-1.5 transition-colors ${
            activeTab === "sections"
              ? "bg-primary text-primary-foreground shadow-xs"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <Layers className="size-3.5" />
          <span>{t("studio.sections_tab")}</span>
        </button>
        <button
          type="button"
          onClick={() => onTabChange("settings")}
          className={`flex items-center justify-center gap-1.5 rounded-md py-1.5 transition-colors ${
            activeTab === "settings"
              ? "bg-primary text-primary-foreground shadow-xs"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <Sliders className="size-3.5" />
          <span>{t("studio.settings_tab")}</span>
        </button>
      </div>

      {/* Sections Tree List */}
      <div className="flex-1 space-y-4 overflow-y-auto p-3">
        {/* Header Area */}
        {headerSections.length > 0 && (
          <div className="space-y-1">
            <div className="flex items-center justify-between px-2 py-1 text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
              <span>{t("studio.header_area")}</span>
            </div>
            {headerSections.map((sec) => {
              const Icon = getSectionIcon(sec.type);
              const isSelected = selectedSectionId === sec.id;
              return (
                <div
                  key={sec.id}
                  onClick={() => onSelectSection(sec.id)}
                  className={`flex cursor-pointer items-center justify-between rounded-lg border p-2 text-xs transition-colors ${
                    isSelected
                      ? "border-primary bg-primary/5 text-foreground shadow-2xs"
                      : "border-border bg-background hover:bg-muted/50 text-foreground"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Icon className="size-3.5 text-muted-foreground" />
                    <span className="font-medium capitalize">{sec.type.replace(/-/g, " ")}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Template Sections Area (Reorderable via Drag-and-Drop) */}
        <div className="space-y-1">
          <div className="flex items-center justify-between px-2 py-1 text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
            <span>{t("studio.template_area")}</span>
            <span className="font-mono text-[10px] text-muted-foreground">({sections.length})</span>
          </div>

          <div className="space-y-1.5">
            {sections.map((sec, idx) => {
              const Icon = getSectionIcon(sec.type);
              const isSelected = selectedSectionId === sec.id;
              const isHidden = sec.hidden === true;
              const isDragging = draggedIndex === idx;
              const isDragOver = dragOverIndex === idx;
              const nested = getNestedBlocks(sec);
              const isExpanded = !!expandedBlocks[sec.id];

              return (
                <div
                  key={sec.id}
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData("text/plain", String(idx));
                    e.dataTransfer.effectAllowed = "move";
                    setDraggedIndex(idx);
                  }}
                  onDragOver={(e) => {
                    e.preventDefault();
                    e.dataTransfer.dropEffect = "move";
                    if (dragOverIndex !== idx) setDragOverIndex(idx);
                  }}
                  onDragLeave={() => {
                    if (dragOverIndex === idx) setDragOverIndex(null);
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    if (draggedIndex !== null && draggedIndex !== idx) {
                      const next = [...sections];
                      const [moved] = next.splice(draggedIndex, 1);
                      next.splice(idx, 0, moved);
                      onReorderSections(next);
                    }
                    setDraggedIndex(null);
                    setDragOverIndex(null);
                  }}
                  onDragEnd={() => {
                    setDraggedIndex(null);
                    setDragOverIndex(null);
                  }}
                  className={`group rounded-lg border transition-all ${
                    isSelected
                      ? "border-primary bg-primary/5 text-foreground shadow-2xs"
                      : "border-border bg-background hover:bg-muted/50 text-foreground"
                  } ${isHidden ? "opacity-50" : ""} ${isDragging ? "opacity-40 scale-95" : ""} ${
                    isDragOver ? "border-t-2 border-t-primary" : ""
                  }`}
                >
                  <div
                    onClick={() => onSelectSection(sec.id)}
                    className="flex cursor-pointer items-center justify-between p-2 text-xs"
                  >
                    <div className="flex min-w-0 items-center gap-1.5">
                      {/* Drag Handle */}
                      <span
                        className="cursor-grab active:cursor-grabbing text-muted-foreground hover:text-foreground"
                        title={t("studio.drag_reorder")}
                      >
                        <GripVertical className="size-3.5" />
                      </span>

                      {/* Expand nested blocks toggle */}
                      {nested && nested.items.length > 0 ? (
                        <button
                          type="button"
                          onClick={(e) => toggleExpand(sec.id, e)}
                          className="rounded p-0.5 text-muted-foreground hover:text-foreground"
                        >
                          {isExpanded ? (
                            <ChevronDown className="size-3.5" />
                          ) : (
                            <ChevronRight className="size-3.5 rtl:rotate-180" />
                          )}
                        </button>
                      ) : null}

                      <Icon className="size-3.5 shrink-0 text-muted-foreground" />
                      <span className="truncate font-medium capitalize">
                        {sec.props?.heading || sec.props?.title || sec.type.replace(/-/g, " ")}
                      </span>
                    </div>

                    {/* Action buttons */}
                    <div className="flex items-center gap-0.5 opacity-90 transition-opacity">
                      {/* Up/Down buttons for accessible reordering */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          moveSection(idx, "up");
                        }}
                        disabled={idx === 0}
                        className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-20"
                        title={t("studio.move_up")}
                      >
                        <ChevronUp className="size-3" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          moveSection(idx, "down");
                        }}
                        disabled={idx === sections.length - 1}
                        className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-20"
                        title={t("studio.move_down")}
                      >
                        <ChevronDown className="size-3" />
                      </button>

                      {/* Visibility toggle */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleSectionVisibility(sec.id);
                        }}
                        className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                        title={isHidden ? t("studio.show_section") : t("studio.hide_section")}
                      >
                        {isHidden ? <EyeOff className="size-3" /> : <Eye className="size-3" />}
                      </button>

                      {/* Duplicate */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDuplicateSection(sec.id);
                        }}
                        className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                        title={t("studio.duplicate_section")}
                      >
                        <Copy className="size-3" />
                      </button>

                      {/* Delete */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onRemoveSection(sec.id);
                        }}
                        className="rounded p-1 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                        title={t("studio.remove_section")}
                      >
                        <Trash2 className="size-3" />
                      </button>
                    </div>
                  </div>

                  {/* Nested Repeatable Blocks / Items Dropdown */}
                  {nested && isExpanded && (
                    <div className="border-t border-border/60 bg-muted/30 px-3 py-2 text-[11px] space-y-1.5">
                      <div className="flex items-center justify-between text-muted-foreground font-semibold">
                        <span>{t("studio.items_count")} ({nested.items.length})</span>
                        {onAddBlock && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onAddBlock(sec.id, nested.listKey);
                            }}
                            className="flex items-center gap-1 text-primary hover:underline text-[10px] font-medium"
                          >
                            <Plus className="size-3" />
                            <span>{t("studio.add_item")}</span>
                          </button>
                        )}
                      </div>
                      <div className="space-y-1">
                        {nested.items.map((item: any, itemIdx: number) => {
                          const itemLabel =
                            item.props?.question ||
                            item.props?.title ||
                            item.props?.label ||
                            item.props?.heading ||
                            item.type ||
                            `#${itemIdx + 1}`;
                          const displayLabel = typeof itemLabel === "object" ? Object.values(itemLabel)[0] : itemLabel;

                          return (
                            <div
                              key={item.id || itemIdx}
                              onClick={() => onSelectSection(sec.id)}
                              className="flex items-center justify-between rounded bg-background px-2 py-1 border border-border/50 text-foreground"
                            >
                              <span className="truncate max-w-[170px]">{String(displayLabel)}</span>
                              {onRemoveBlock && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onRemoveBlock(sec.id, nested.listKey, itemIdx);
                                  }}
                                  className="text-muted-foreground hover:text-destructive"
                                  title={t("studio.delete_item")}
                                >
                                  <Trash2 className="size-3" />
                                </button>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Add Section Button */}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setIsAddModalOpen(true)}
            className="w-full gap-1.5 mt-2 text-xs border-dashed font-medium hover:border-primary hover:text-primary"
          >
            <Plus className="size-3.5" />
            <span>{t("studio.add_section")}</span>
          </Button>
        </div>

        {/* Footer Area */}
        {footerSections.length > 0 && (
          <div className="space-y-1 pt-2">
            <div className="flex items-center justify-between px-2 py-1 text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
              <span>{t("studio.footer_area")}</span>
            </div>
            {footerSections.map((sec) => {
              const Icon = getSectionIcon(sec.type);
              const isSelected = selectedSectionId === sec.id;
              return (
                <div
                  key={sec.id}
                  onClick={() => onSelectSection(sec.id)}
                  className={`flex cursor-pointer items-center justify-between rounded-lg border p-2 text-xs transition-colors ${
                    isSelected
                      ? "border-primary bg-primary/5 text-foreground shadow-2xs"
                      : "border-border bg-background hover:bg-muted/50 text-foreground"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Icon className="size-3.5 text-muted-foreground" />
                    <span className="font-medium capitalize">{sec.type.replace(/-/g, " ")}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* "+ Add Section" Catalog Dialog */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="flex max-h-[85vh] w-full max-w-lg flex-col rounded-xl border border-border bg-card p-4 shadow-xl text-card-foreground">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div className="flex items-center gap-2">
                <Plus className="size-4 text-primary" />
                <h3 className="font-semibold text-sm">{t("studio.add_section")}</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="rounded-lg p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="py-3">
              <Input
                type="search"
                placeholder={t("studio.search_sections")}
                value={catalogSearch}
                onChange={(e) => setCatalogSearch(e.target.value)}
                className="h-9 text-xs"
                autoFocus
              />
            </div>

            <div className="flex-1 space-y-2 overflow-y-auto pr-1 text-xs">
              {availableComponentTypes.length === 0 ? (
                <p className="py-8 text-center text-muted-foreground">{t("studio.no_matching_sections")}</p>
              ) : (
                availableComponentTypes.map(([type, spec]: [string, any]) => {
                  const Icon = getSectionIcon(type);
                  const label =
                    typeof spec.label === "object"
                      ? spec.label.ar || spec.label.fr || spec.label.en
                      : spec.label || type;

                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() => {
                        onAddSection(type);
                        setIsAddModalOpen(false);
                      }}
                      className="flex w-full items-center justify-between rounded-lg border border-border bg-background p-3 text-start transition-all hover:border-primary hover:bg-primary/5 group"
                    >
                      <div className="flex items-center gap-3">
                        <div className="grid size-8 place-items-center rounded-lg bg-muted text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary">
                          <Icon className="size-4" />
                        </div>
                        <div>
                          <div className="font-semibold text-foreground text-xs">{label}</div>
                          <div className="font-mono text-[10px] text-muted-foreground">{type}</div>
                        </div>
                      </div>
                      <Badge tone="neutral" className="text-[10px]">
                        + Add
                      </Badge>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
