"use client";

import { useEffect, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";

import { useAuth } from "@/context/auth-context";
import Sidebar from "@/components/dashboard/sidebar";
import Topbar from "@/components/dashboard/topbar";
import { ToastProvider } from "@/components/ui/toast";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, loading, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isSuperAdminRoute = pathname.startsWith("/super-admin");
  const loginPath = isSuperAdminRoute ? "/super-admin/login" : "/login";

  // Close the mobile drawer whenever the route changes
  useEffect(() => {
    setSidebarOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (loading) return;

    if (!user) {
      router.replace(loginPath);
    } else if (isSuperAdminRoute && user.role !== "super_admin") {
      router.replace("/dashboard");
    } else if (!isSuperAdminRoute && user.role === "super_admin") {
      router.replace("/super-admin/dashboard");
    }
  }, [user, loading, router, isSuperAdminRoute, loginPath]);

  function handleLogout() {
    logout();
    router.replace(loginPath);
  }

  const blocked =
    loading ||
    !user ||
    (isSuperAdminRoute && user.role !== "super_admin") ||
    (!isSuperAdminRoute && user.role === "super_admin");

  if (blocked || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-cyan-100 border-t-cyan-600" />
          <p className="mt-4 text-sm font-medium text-slate-500">
            Loading your MedCore workspace…
          </p>
        </div>
      </div>
    );
  }

  return (
    <ToastProvider>
      <div className="flex min-h-screen w-full bg-slate-50 text-slate-800">
        <Sidebar
          role={user.role}
          fullName={user.fullName}
          hospitalName={user.hospitalName}
          open={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          onLogout={handleLogout}
        />

        <div className="flex min-h-screen min-w-0 flex-1 flex-col">
          <Topbar
            fullName={user.fullName}
            role={user.role}
            onMenuClick={() => setSidebarOpen(true)}
            onLogout={handleLogout}
          />

          <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">{children}</main>

          <footer className="border-t border-slate-200 bg-white px-6 py-4 text-center text-xs text-slate-400">
            © {new Date().getFullYear()} MedCore HMS · Demo environment — data is stored in this browser only.
          </footer>
        </div>
      </div>
    </ToastProvider>
  );
}
