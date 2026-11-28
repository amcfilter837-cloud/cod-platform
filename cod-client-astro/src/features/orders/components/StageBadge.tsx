import { AlertTriangle } from "lucide-react";
import { useT } from "@/i18n/react";
import { stageClass } from "@/features/orders/model";
import type { OrderStage } from "@/features/orders/types";

const STAGE_DOT: Record<OrderStage, string> = {
  new: "bg-amber-500",
  confirmed: "bg-indigo-500",
  unreachable: "bg-amber-600",
  preparing: "bg-orange-500",
  ready_to_ship: "bg-sky-500",
  handoff_pending: "bg-purple-500",
  in_transit: "bg-sky-500",
  out_for_delivery: "bg-teal-500",
  delivered: "bg-emerald-500",
  returning: "bg-rose-500",
  returned: "bg-rose-500",
  delivery_cancelled: "bg-zinc-400",
  cancelled: "bg-zinc-400",
};

/** Where an order stands, as the merchant sees it — with a mark when its delivery needs them. */
export function StageBadge({ stage, needsAttention = false }: { stage: OrderStage; needsAttention?: boolean }) {
  const t = useT("orders");
  return (
    <span
      className={`inline-flex h-5.5 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 text-[11px] font-semibold tracking-tight transition-colors ${stageClass(stage)}`}
    >
      {needsAttention ? (
        <AlertTriangle size={12} aria-label={t("attention.label")} className="shrink-0 text-amber-600 dark:text-amber-400" />
      ) : (
        <span className={`size-1.5 shrink-0 rounded-full ${STAGE_DOT[stage] ?? "bg-current"}`} aria-hidden="true" />
      )}
      <span>{t(`stage.${stage}`)}</span>
    </span>
  );
}
