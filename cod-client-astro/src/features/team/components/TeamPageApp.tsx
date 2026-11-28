import { RequireAuth } from "@/features/auth/components/RequireAuth";
import { DashboardPage } from "@/components/layout/page";
import { TeamList } from "@/features/team/components/TeamList";
import { StaffAuditLogCard } from "@/features/team/components/StaffAuditLogCard";

function Gated() {
  return (
    <DashboardPage>
      <div className="space-y-6">
        <TeamList />
        <StaffAuditLogCard />
      </div>
    </DashboardPage>
  );
}

export default function TeamPageApp() {
  return (
    <RequireAuth>
      <Gated />
    </RequireAuth>
  );
}
