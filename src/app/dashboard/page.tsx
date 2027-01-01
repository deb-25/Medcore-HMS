"use client";

import DashboardLayout from "@/components/dashboard/dashboard-layout";
import RoleDashboard from "@/components/dashboard/role-dashboards";
import { useAuth } from "@/context/auth-context";

export default function DashboardPage() {
  const { user } = useAuth();

  return (
    <DashboardLayout>
      {user && <RoleDashboard user={user} />}
    </DashboardLayout>
  );
}
