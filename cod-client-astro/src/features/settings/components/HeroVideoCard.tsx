import { useEffect, useState } from "react";
import { Loader2, Trash2, Upload, Video } from "lucide-react";
import { Alert, Button, Card, Input } from "@/components/ui";
import { useT } from "@/i18n/react";
import {
  clearHeroVideoSettings,
  DEFAULT_HERO_VIDEO_CONFIG,
  getHeroVideoSettings,
  saveHeroVideoSettings,
  uploadHeroMediaAsset,
  type HeroVideoConfig,
} from "@/features/settings/hero-video-api";

export function HeroVideoCard() {
  const t = useT("settings");
  const [config, setConfig] = useState<HeroVideoConfig>({ ...DEFAULT_HERO_VIDEO_CONFIG });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [uploadingPoster, setUploadingPoster] = useState(false);
  const [status, setStatus] = useState<"idle" | "saved" | "cleared">("idle");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getHeroVideoSettings()
      .then((data) => {
        if (active) setConfig(data);
      })
      .catch(() => {
        // Keep safe default off state if server is unreachable.
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleSave() {
    setSaving(true);
    setError(null);
    setStatus("idle");
    try {
      const next = await saveHeroVideoSettings(config);
      setConfig(next);
      setStatus("saved");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : t("hero_video.error_save"));
    } finally {
      setSaving(false);
    }
  }

  async function handleClear() {
    setSaving(true);
    setError(null);
    setStatus("idle");
    try {
      const cleared = await clearHeroVideoSettings();
      setConfig(cleared);
      setStatus("cleared");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : t("hero_video.error_save"));
    } finally {
      setSaving(false);
    }
  }

  async function handleUpload(file: File | undefined, kind: "video" | "poster") {
    if (!file) return;
    setError(null);
    setStatus("idle");
    if (kind === "video") setUploadingVideo(true);
    else setUploadingPoster(true);
    try {
      const uploaded = await uploadHeroMediaAsset(file, kind);
      setConfig((prev) =>
        kind === "video"
          ? { ...prev, heroVideoUrl: uploaded.url, heroVideoEnabled: true }
          : { ...prev, heroVideoPosterUrl: uploaded.url },
      );
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : t("hero_video.error_upload"));
    } finally {
      if (kind === "video") setUploadingVideo(false);
      else setUploadingPoster(false);
    }
  }

  return (
    <Card className="p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h2 className="flex items-center gap-2 text-base font-semibold text-foreground">
            <Video size={18} aria-hidden="true" />
            {t("hero_video.title")}
          </h2>
          <p className="text-xs text-muted-foreground">{t("hero_video.description")}</p>
        </div>

        <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 text-xs font-medium text-foreground">
          <input
            type="checkbox"
            checked={Boolean(config.heroVideoEnabled)}
            onChange={(e) =>
              setConfig((prev) => ({ ...prev, heroVideoEnabled: e.target.checked }))
            }
            className="h-4 w-4 accent-primary"
          />
          {t("hero_video.enabled_label")}
        </label>
      </div>

      {loading ? (
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Loader2 size={14} className="animate-spin" />
          <span>{t("hero_video.loading")}</span>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="block text-xs font-medium text-foreground">
              {t("hero_video.video_url_label")}
            </label>
            <div className="flex flex-wrap gap-2">
              <Input
                dir="ltr"
                value={config.heroVideoUrl ?? ""}
                onChange={(e) =>
                  setConfig((prev) => ({ ...prev, heroVideoUrl: e.target.value }))
                }
                placeholder={t("hero_video.video_url_placeholder")}
                className="min-w-0 flex-1"
              />
              <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-md border border-border px-4 text-xs font-medium text-foreground hover:bg-muted">
                {uploadingVideo ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <Upload size={14} aria-hidden="true" />
                )}
                <span>{t("hero_video.upload_video_btn")}</span>
                <input
                  type="file"
                  accept="video/mp4,video/webm"
                  className="sr-only"
                  onChange={(e) => void handleUpload(e.target.files?.[0], "video")}
                />
              </label>
            </div>
            <p className="text-[11px] text-muted-foreground">{t("hero_video.video_hint")}</p>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-medium text-foreground">
              {t("hero_video.poster_url_label")}
            </label>
            <div className="flex flex-wrap gap-2">
              <Input
                dir="ltr"
                value={config.heroVideoPosterUrl ?? ""}
                onChange={(e) =>
                  setConfig((prev) => ({ ...prev, heroVideoPosterUrl: e.target.value }))
                }
                placeholder={t("hero_video.poster_url_placeholder")}
                className="min-w-0 flex-1"
              />
              <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-md border border-border px-4 text-xs font-medium text-foreground hover:bg-muted">
                {uploadingPoster ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <Upload size={14} aria-hidden="true" />
                )}
                <span>{t("hero_video.upload_poster_btn")}</span>
                <input
                  type="file"
                  accept="image/webp,image/jpeg,image/png,image/avif"
                  className="sr-only"
                  onChange={(e) => void handleUpload(e.target.files?.[0], "poster")}
                />
              </label>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 text-xs font-medium text-foreground">
              <input
                type="checkbox"
                checked={config.heroVideoMuted !== false}
                onChange={(e) =>
                  setConfig((prev) => ({ ...prev, heroVideoMuted: e.target.checked }))
                }
                className="h-4 w-4 accent-primary"
              />
              {t("hero_video.muted_label")}
            </label>
            <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 text-xs font-medium text-foreground">
              <input
                type="checkbox"
                checked={config.heroVideoLoop !== false}
                onChange={(e) =>
                  setConfig((prev) => ({ ...prev, heroVideoLoop: e.target.checked }))
                }
                className="h-4 w-4 accent-primary"
              />
              {t("hero_video.loop_label")}
            </label>
          </div>

          {config.heroVideoUrl && (
            <div className="overflow-hidden rounded-lg border border-border bg-black">
              <video
                src={config.heroVideoUrl}
                poster={config.heroVideoPosterUrl || undefined}
                muted
                loop={config.heroVideoLoop !== false}
                playsInline
                controls
                className="max-h-60 w-full object-cover"
              />
            </div>
          )}

          {error && (
            <Alert tone="critical" role="alert">
              {error}
            </Alert>
          )}
          {status === "saved" && (
            <Alert tone="success" role="status">
              {t("hero_video.saved_msg")}
            </Alert>
          )}
          {status === "cleared" && (
            <Alert tone="info" role="status">
              {t("hero_video.cleared_msg")}
            </Alert>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <Button
              type="button"
              onClick={() => void handleSave()}
              disabled={saving || uploadingVideo || uploadingPoster}
              className="min-h-11"
            >
              {saving && <Loader2 size={14} className="animate-spin" />}
              {t("hero_video.save_btn")}
            </Button>
            {(config.heroVideoUrl || config.heroVideoPosterUrl) && (
              <Button
                type="button"
                variant="outline"
                onClick={() => void handleClear()}
                disabled={saving}
                className="min-h-11"
              >
                <Trash2 size={14} aria-hidden="true" />
                {t("hero_video.clear_btn")}
              </Button>
            )}
          </div>
        </div>
      )}
    </Card>
  );
}
