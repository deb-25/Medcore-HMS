"use client";

import { Suspense, use } from "react";
import Link from "next/link";
import { Lock, SearchX } from "lucide-react";

import DashboardLayout from "@/components/dashboard/dashboard-layout";
import ResourcePage from "@/components/dashboard/resource-page";
import SettingsView from "@/components/dashboard/settings-view";
import NotificationsView from "@/components/dashboard/notifications-view";
import AnalyticsView from "@/components/dashboard/analytics-view";
import { EmptyState, Panel } from "@/components/ui/ui";
import { useAuth } from "@/context/auth-context";
import { canOpenModule } from "@/constants/navigation";
import { MODULES, resolveSlug } from "@/config/modules";

function ModuleContent({ slug }: { slug: string }) {
  const { user } = useAuth();
  if (!user) return null;

  const back = (
    <Link href="/dashboard" className="rounded-xl bg-cyan-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-cyan-700">
      Back to dashboard
    </Link>
  );

  if (!canOpenModule(user.role, slug)) {
    return (
      <Panel>
        <EmptyState icon={Lock} title="You don't have access to this page" description="Your role does not include this module." action={back} />
      </Panel>
    );
  }

  if (slug === "settings") return <SettingsView />;
  if (slug === "notifications") return <NotificationsView />;
  if (slug === "analytics") return <AnalyticsView mode="full" />;
  if (slug === "reports" && user.role !== "patient") return <AnalyticsView mode="finance" />;

  const def = MODULES[resolveSlug(user.role, slug)];
  if (!def) {
    return (
      <Panel>
        <EmptyState icon={SearchX} title="Page not found" description="This page does not exist." action={back} />
      </Panel>
    );
  }

  return <ResourcePage key={slug} def={def} />;
}

export default function ModulePage({ params }: { params: Promise<{ module: string }> }) {
  const { module: slug } = use(params);

  return (
    <DashboardLayout>
      <Suspense fallback={<p className="text-sm text-slate-500">Loading…</p>}>
        <ModuleContent slug={slug} />
      </Suspense>
    </DashboardLayout>
  );
}
