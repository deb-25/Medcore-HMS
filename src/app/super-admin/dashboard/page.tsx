"use client";

import Link from "next/link";
import { ArrowUpRight, Building2, Check, Clock3, ShieldCheck, Users, X } from "lucide-react";

import DashboardLayout from "@/components/dashboard/dashboard-layout";
import DashboardHeader from "@/components/dashboard/dashboard-header";
import { DonutChart } from "@/components/ui/charts";
import { useToast } from "@/components/ui/toast";
import { Badge, Button, Panel, StatCard } from "@/components/ui/ui";
import { useAuth } from "@/context/auth-context";
import { roleLabels } from "@/constants/navigation";
import { formatDate, timeAgo } from "@/lib/format";
import { useCollection } from "@/lib/store";

function Content() {
  const { accounts, setAccountStatus } = useAuth();
  const activity = useCollection("activity");
  const toast = useToast();

  const hospitals = accounts.filter((a) => a.role === "hospital_admin");
  const pendingHospitals = hospitals.filter((a) => a.status === "pending");
  const pendingAll = accounts.filter((a) => a.status === "pending");
  const byRole = Object.entries(
    accounts.filter((a) => a.role !== "super_admin").reduce<Record<string, number>>((m, a) => {
      m[roleLabels[a.role]] = (m[roleLabels[a.role]] ?? 0) + 1;
      return m;
    }, {})
  ).map(([label, value]) => ({ label, value }));

  return (
    <>
      <DashboardHeader title="Platform Overview" description="Monitor hospitals, users and onboarding requests across MedCore." section="Super Admin" />

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Hospitals" value={hospitals.filter((h) => h.status === "active").length} hint={`${hospitals.length} onboarding requests in total`} icon={Building2} tone="cyan" />
        <StatCard title="Total users" value={accounts.length} icon={Users} tone="violet" />
        <StatCard title="Pending approvals" value={pendingAll.length} icon={Clock3} tone="amber" hint={`${pendingHospitals.length} hospital onboarding`} />
        <StatCard title="Active accounts" value={accounts.filter((a) => a.status === "active").length} icon={ShieldCheck} tone="emerald" />
      </div>

      <div className="mb-6 grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Panel
          className="xl:col-span-2"
          title="Hospital onboarding requests"
          description="Approve hospitals so their administrators can access MedCore"
          icon={Building2}
          action={<Link href="/super-admin/users" className="flex items-center gap-1 text-xs font-semibold text-cyan-700">All users <ArrowUpRight size={14} /></Link>}
        >
          {pendingHospitals.length === 0 ? (
            <p className="rounded-xl bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">
              No pending hospital requests. New hospital admin sign-ups will appear here.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {pendingHospitals.map((h) => (
                <li key={h.id} className="flex flex-wrap items-center justify-between gap-3 py-3.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-800">{h.hospitalName}</p>
                    <p className="mt-0.5 truncate text-xs text-slate-500">{h.fullName} · {h.email} · {formatDate(h.createdAt)}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" onClick={() => { setAccountStatus(h.id, "active"); toast(`${h.hospitalName} approved`); }}><Check size={14} /> Approve</Button>
                    <Button size="sm" variant="secondary" onClick={() => { setAccountStatus(h.id, "rejected"); toast("Request rejected", "info"); }}><X size={14} /> Reject</Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Users by role" description="Excluding super admins">
          <DonutChart data={byRole} centerLabel="Users" />
        </Panel>
      </div>

      <Panel title="Recent platform activity" icon={Clock3} action={<Link href="/super-admin/activity" className="flex items-center gap-1 text-xs font-semibold text-cyan-700">View all <ArrowUpRight size={14} /></Link>}>
        <ul className="divide-y divide-slate-100">
          {activity.slice(0, 6).map((a) => (
            <li key={a.id} className="flex items-center justify-between gap-3 py-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-800">{String(a.action)}</p>
                <p className="truncate text-xs text-slate-500">{String(a.actor)}{a.detail ? ` · ${String(a.detail)}` : ""}</p>
              </div>
              <span className="shrink-0 text-[11px] text-slate-400">{timeAgo(a.time)}</span>
            </li>
          ))}
        </ul>
        {activity.length === 0 && <Badge>No activity yet</Badge>}
      </Panel>
    </>
  );
}

export default function SuperAdminDashboardPage() {
  return (
    <DashboardLayout>
      <Content />
    </DashboardLayout>
  );
}
