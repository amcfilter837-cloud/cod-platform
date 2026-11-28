import { useEffect, useState } from "react";
import { BookmarkPlus, Loader2, X } from "lucide-react";
import { Button, Field, Input, Select } from "@/components/ui";
import { useT } from "@/i18n/react";
import {
  SAVED_SECTION_CATEGORIES,
  type BuilderBlock,
  type SavedLandingSection,
  type SavedSectionCategory,
} from "../../../../../cod-shared/landing-pages/builder";
import { createSavedLandingSection } from "../api";
import { notify } from "@/lib/notify";

function defaultCategoryForBlock(type: BuilderBlock["type"]): SavedSectionCategory {
  if (type === "TrustBadges") return "trust";
  if (type === "ReviewsVoiceNotes") return "reviews";
  if (type === "OfferTiers" || type === "CountdownTimer") return "offers";
  if (type === "FaqAccordion") return "faq";
  if (type === "HeroBanner") return "hero";
  return "custom";
}

export function SaveSectionModal({
  open,
  block,
  onClose,
  onSaved,
}: {
  open: boolean;
  block: BuilderBlock | null;
  onClose: () => void;
  onSaved: (section: SavedLandingSection) => void;
}) {
  const t = useT("landing-pages");
  const common = useT("common");
  const [name, setName] = useState("");
  const [category, setCategory] = useState<SavedSectionCategory>("custom");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open && block) {
      const titleGuess =
        typeof block.content.title === "string" && block.content.title.trim()
          ? block.content.title.trim()
          : t(`builder.block_${block.type}`);
      setName(titleGuess.slice(0, 80));
      setCategory(defaultCategoryForBlock(block.type));
    }
  }, [open, block, t]);

  if (!open || !block) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!block || !name.trim() || saving) return;
    setSaving(true);
    try {
      const created = await createSavedLandingSection({
        name: name.trim(),
        category,
        blockType: block.type,
        content: block.content,
        style: block.style as Record<string, unknown> | undefined,
      });
      notify.success(t("builder.save_section_success"));
      onSaved(created);
      onClose();
    } catch {
      notify.error(t("error_generic"));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-2xl border border-border bg-card shadow-2xl">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div className="flex items-center gap-2">
            <BookmarkPlus size={18} className="text-primary" />
            <h2 className="text-sm font-bold text-foreground">
              {t("builder.save_section_title")}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted"
            aria-label={common("cancel")}
          >
            <X size={16} />
          </button>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4 p-5">
          <p className="text-xs text-muted-foreground">
            {t("builder.save_section_desc")}
          </p>

          <Field label={t("builder.save_section_name")}>
            <Input
              value={name}
              onChange={(e) => setName(e.currentTarget.value)}
              placeholder={t("builder.save_section_name_placeholder")}
              required
            />
          </Field>

          <Field label={t("builder.save_section_category")}>
            <Select
              value={category}
              onChange={(e) => setCategory(e.currentTarget.value as SavedSectionCategory)}
            >
              {SAVED_SECTION_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {t(`builder.category_${cat}`)}
                </option>
              ))}
            </Select>
          </Field>

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button type="button" variant="outline" size="sm" onClick={onClose}>
              {common("cancel")}
            </Button>
            <Button type="submit" size="sm" disabled={saving || !name.trim()}>
              {saving ? <Loader2 size={14} className="me-1.5 animate-spin" /> : null}
              {t("builder.save_section_submit")}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
