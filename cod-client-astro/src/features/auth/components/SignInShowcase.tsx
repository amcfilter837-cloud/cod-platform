import { CheckCircle2, Layers, ShieldCheck, Truck } from "lucide-react";
import { useT } from "@/i18n/react";

export function SignInShowcase() {
  const t = useT("auth");

  const highlights = [
    { icon: Truck, text: t("showcase_highlight_1") },
    { icon: Layers, text: t("showcase_highlight_2") },
    { icon: ShieldCheck, text: t("showcase_highlight_3") },
  ];

  return (
    <div className="relative z-10 flex h-full flex-col justify-between p-10 text-white">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <img src="/icons/icon.svg" alt="Partix" className="size-9 rounded-xl shadow-md" />
          <span className="text-xl font-bold tracking-tight">Partix</span>
        </div>
        <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium text-blue-100 backdrop-blur-sm">
          {t("showcase_badge")}
        </span>
      </div>

      <div className="my-auto space-y-6 py-8">
        <div>
          <h2 className="text-3xl font-bold leading-tight text-white">
            {t("showcase_headline")}
          </h2>
          <p className="mt-3 text-sm leading-6 text-blue-100/85">
            {t("showcase_subtitle")}
          </p>
        </div>

        <div className="space-y-3 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md">
          {highlights.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.text} className="flex items-center gap-3 text-xs font-medium text-white/95">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-white/15">
                  <Icon size={14} aria-hidden="true" />
                </span>
                <span>{item.text}</span>
                <CheckCircle2 size={14} className="ms-auto shrink-0 text-emerald-300" aria-hidden="true" />
              </div>
            );
          })}
        </div>
      </div>

      <p className="text-xs text-blue-100/60">© 2026 Partix</p>
    </div>
  );
}
