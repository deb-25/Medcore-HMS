
import type { ReactNode } from "react";
import DashboardLayout from "@/components/dashboard/dashboard-layout";

interface SuperAdminDashboardLayoutProps {
  children: ReactNode;
}

export default function SuperAdminDashboardLayout({
  children,
}: SuperAdminDashboardLayoutProps) {
  return (
    <DashboardLayout>
      {children}
    </DashboardLayout>
  );
}
