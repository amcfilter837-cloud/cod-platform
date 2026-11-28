import { useEffect, useState } from "react";
import { CalendarDays, Coins, Crown, Shield, User as UserIcon } from "lucide-react";
import { useIdentity } from "@/features/auth/components/RequireAuth";
import { useLocale, useT } from "@/i18n/react";
import { Alert, Button, Card, Field, Input, PageHeader, StatStrip } from "@/components/ui";
import { getTeamMember, updateTeamMember } from "@/features/team/api";
import { formatTeamDate, teamScopeCount } from "@/features/team/model";
import type { TeamMember } from "@/features/team/types";
import {
  RoleBadge,
  StatusBadge,
} from "@/features/team/components/TeamMemberBadges";
import { TeamActivitySection } from "@/features/team/components/TeamActivitySection";

function Loading() {
  return (
    <div role="status" aria-busy="true" className="space-y-4">
      <div className="h-20 shimmer rounded-xl" />
      <div className="h-64 shimmer rounded-xl" />
    </div>
  );
}

export function TeamMemberDetail({ memberId }: { memberId: string }) {
  const t = useT("team");
  const common = useT("common");
  const auth = useT("auth");
  const locale = useLocale();
  const identity = useIdentity();
  const [member, setMember] = useState<TeamMember | null>(null);
  const [loadError, setLoadError] = useState<unknown>(null);
  const [confirmedCommission, setConfirmedCommission] = useState<number>(0);
  const [deliveredCommission, setDeliveredCommission] = useState<number>(0);
  const [savingCommissions, setSavingCommissions] = useState(false);
  const [commissionSaved, setCommissionSaved] = useState(false);

  async function load() {
    setLoadError(null);
    try {
      const data = await getTeamMember(memberId);
      setMember(data);
      setConfirmedCommission(data.commissionPerConfirmed ?? 0);
      setDeliveredCommission(data.commissionPerDelivered ?? 0);
    } catch (cause) {
      setLoadError(cause);
    }
  }

  async function handleSaveCommissions() {
    setSavingCommissions(true);
    try {
      const updated = await updateTeamMember(memberId, {
        commissionPerConfirmed: Number(confirmedCommission),
        commissionPerDelivered: Number(deliveredCommission),
      });
      setMember(updated);
      setCommissionSaved(true);
      setTimeout(() => setCommissionSaved(false), 3000);
    } catch {
      // ignore
    } finally {
      setSavingCommissions(false);
    }
  }

  useEffect(() => {
    if (identity?.role === "admin") void load();
  }, [identity?.role, memberId]);

  if (identity?.role !== "admin")
    return (
      <Alert role="alert" tone="critical">
        {auth("no_access")}
      </Alert>
    );
  if (loadError)
    return (
      <Alert role="alert" tone="critical">
        <div className="flex-1">
          <p className="font-semibold">{t("error_load")}</p>
          <button
            type="button"
            onClick={() => void load()}
            className="mt-3 text-xs font-semibold underline underline-offset-4"
          >
            {common("retry")}
          </button>
        </div>
      </Alert>
    );
  if (member === null) return <Loading />;

  return (
    <div className="space-y-5">
      <PageHeader
        title={member.name}
        subtitle={<span dir="ltr">{member.email}</span>}
        backHref="/team"
        backLabel={t("header.title")}
        media={
          <span className="grid size-12 place-items-center rounded-full bg-muted text-muted-foreground">
            {member.role === "admin" ? <Crown size={20} aria-hidden="true" /> : <UserIcon size={20} aria-hidden="true" />}
          </span>
        }
        badges={
          <>
            <RoleBadge role={member.role} />
            <StatusBadge status={member.status} />
          </>
        }
      />
      <StatStrip
        items={[
          { label: t("joined"), value: formatTeamDate(member.createdAt, locale), icon: CalendarDays },
          { label: t("table.permissions"), value: teamScopeCount(member), icon: Shield },
        ]}
      />

      <Card className="p-5 space-y-4">
        <div className="flex items-center gap-3">
          <span className="grid size-9 place-items-center rounded-lg bg-primary/10 text-primary">
            <Coins size={18} aria-hidden="true" />
          </span>
          <div>
            <h3 className="font-semibold text-base">{t("commissions.title")}</h3>
            <p className="text-xs text-muted-foreground">{t("commissions.description")}</p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label={t("commissions.per_confirmed")}>
            <Input
              type="number"
              min={0}
              value={confirmedCommission}
              onChange={(e) => setConfirmedCommission(Number(e.target.value))}
            />
          </Field>
          <Field label={t("commissions.per_delivered")}>
            <Input
              type="number"
              min={0}
              value={deliveredCommission}
              onChange={(e) => setDeliveredCommission(Number(e.target.value))}
            />
          </Field>
        </div>
        <div className="flex items-center justify-between pt-2">
          {commissionSaved && (
            <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
              {t("commissions.saved")}
            </span>
          )}
          <div className="ms-auto">
            <Button
              variant="primary"
              size="sm"
              disabled={savingCommissions}
              onClick={() => void handleSaveCommissions()}
            >
              {savingCommissions ? common("saving") : t("commissions.save")}
            </Button>
          </div>
        </div>
      </Card>

      <TeamActivitySection memberId={memberId} />
    </div>
  );
}
