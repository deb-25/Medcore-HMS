"use client";

import { useMemo, useState } from "react";
import { Building2, Check, Copy, X } from "lucide-react";

import DashboardLayout from "@/components/dashboard/dashboard-layout";
import DashboardHeader from "@/components/dashboard/dashboard-header";
import { useToast } from "@/components/ui/toast";
import { Badge, Button, EmptyState, Panel, inputClass } from "@/components/ui/ui";
import { useAuth } from "@/context/auth-context";
import { formatDate } from "@/lib/format";

function Content() {
  const { accounts, setAccountStatus } = useAuth();
  const toast = useToast();
  const [query, setQuery] = useState("");

  const hospitals = useMemo(() => {
    const q = query.trim().toLowerCase();
    return accounts
      .filter((a) => a.role === "hospital_admin")
      .map((admin) => {
        const staff = accounts.filter(
          (a) =>
            a.id !== admin.id &&
            a.role !== "patient" &&
            a.role !== "super_admin" &&
            ((a.hospitalCode && a.hospitalCode === admin.hospitalCode) ||
              (a.hospitalName && a.hospitalName === admin.hospitalName))
        );
        return { admin, staff };
      })
      .filter(({ admin }) => !q || `${admin.hospitalName} ${admin.fullName} ${admin.hospitalCode}`.toLowerCase().includes(q));
  }, [accounts, query]);

  async function copy(code?: string) {
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code);
      toast("Hospital code copied");
    } catch {
      toast("Copy is not available in this browser", "error");
    }
  }

  return (
    <>
      <DashboardHeader title="Hospitals" description="Every hospital onboarded to the platform, with its administrator and staff." section="Hospitals" />

      <Panel flush className="overflow-hidden">
        <div className="border-b border-slate-100 p-4">
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search hospitals…" aria-label="Search hospitals" className={`${inputClass} max-w-xs`} />
        </div>

        {hospitals.length === 0 ? (
          <EmptyState icon={Building2} title="No hospitals found" description="Hospitals appear here once a Hospital Admin registers." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-170 text-left">
              <thead className="bg-slate-50 text-[11px] uppercase tracking-wide text-slate-400">
                <tr>
                  <th className="px-5 py-3 font-semibold">Hospital</th>
                  <th className="px-5 py-3 font-semibold">Code</th>
                  <th className="px-5 py-3 font-semibold">Administrator</th>
                  <th className="px-5 py-3 font-semibold">Staff</th>
                  <th className="px-5 py-3 font-semibold">Registered</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm text-slate-600">
                {hospitals.map(({ admin, staff }) => (
                  <tr key={admin.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5 font-semibold text-slate-800">{admin.hospitalName ?? "—"}</td>
                    <td className="px-5 py-3.5">
                      {admin.hospitalCode ? (
                        <button type="button" onClick={() => copy(admin.hospitalCode)} className="inline-flex items-center gap-1.5 rounded-md bg-slate-100 px-2 py-1 font-mono text-xs text-slate-700 hover:bg-slate-200" title="Copy code">
                          {admin.hospitalCode} <Copy size={12} />
                        </button>
                      ) : (
                        <span className="text-xs text-slate-400">Assigned on approval</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <p>{admin.fullName}</p>
                      <p className="text-xs text-slate-400">{admin.email}</p>
                    </td>
                    <td className="px-5 py-3.5">{staff.length} <span className="text-xs text-slate-400">({staff.filter((s) => s.status === "pending").length} pending)</span></td>
                    <td className="whitespace-nowrap px-5 py-3.5">{formatDate(admin.createdAt)}</td>
                    <td className="px-5 py-3.5"><Badge>{admin.status}</Badge></td>
                    <td className="px-5 py-3.5">
                      <div className="flex justify-end gap-2">
                        {admin.status === "pending" && (
                          <>
                            <Button size="sm" onClick={() => { setAccountStatus(admin.id, "active"); toast("Hospital approved"); }}><Check size={14} /> Approve</Button>
                            <Button size="sm" variant="secondary" onClick={() => { setAccountStatus(admin.id, "rejected"); toast("Hospital rejected", "info"); }}><X size={14} /></Button>
                          </>
                        )}
                        {admin.status === "active" && (
                          <Button size="sm" variant="secondary" onClick={() => { setAccountStatus(admin.id, "suspended"); toast("Hospital suspended", "info"); }}>Suspend</Button>
                        )}
                        {(admin.status === "suspended" || admin.status === "rejected") && (
                          <Button size="sm" variant="secondary" onClick={() => { setAccountStatus(admin.id, "active"); toast("Hospital reactivated"); }}>Reactivate</Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </>
  );
}

export default function SuperAdminHospitalsPage() {
  return (
    <DashboardLayout>
      <Content />
    </DashboardLayout>
  );
}
