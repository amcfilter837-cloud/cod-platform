import { useT } from "@/i18n/react";

export function DemoEphemeralBadge({
  demoMode,
  isDemoSeed,
}: {
  demoMode: boolean;
  isDemoSeed?: number | boolean | null;
}) {
  const t = useT("common");
  if (!demoMode || isDemoSeed === 1 || isDemoSeed === true) return null;
  return (
    <span className="inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-800">
      {t("demo_ephemeral_badge")}
    </span>
  );
}
