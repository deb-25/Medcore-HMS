"use client";

import { useMemo, useState } from "react";
import { Check, Trash2, Users, X } from "lucide-react";

import DashboardLayout from "@/components/dashboard/dashboard-layout";
import DashboardHeader from "@/components/dashboard/dashboard-header";
import Modal from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";
import { Badge, Button, EmptyState, Panel, inputClass } from "@/components/ui/ui";
import { useAuth, type AccountStatus, type UserAccount } from "@/context/auth-context";
import { roleLabels } from "@/constants/navigation";
import { formatDate } from "@/lib/format";

const FILTERS: ("all" | AccountStatus)[] = ["all", "pending", "active", "suspended", "rejected"];

function Content() {
  const { accounts, user, setAccountStatus, deleteAccount, canManageAccount } = useAuth();
  const toast = useToast();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("all");
  const [toDelete, setToDelete] = useState<UserAccount | null>(null);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return accounts
      .filter((a) => filter === "all" || a.status === filter)
      .filter((a) => !q || `${a.fullName} ${a.email} ${a.hospitalName ?? ""} ${roleLabels[a.role]}`.toLowerCase().includes(q))
      .sort((a, b) => String(b.createdAt ?? "").localeCompare(String(a.createdAt ?? "")));
  }, [accounts, query, filter]);

  const change = (a: UserAccount, status: AccountStatus, message: string) => {
    if (setAccountStatus(a.id, status)) toast(message);
  };

  return (
    <>
      <DashboardHeader title="Users & Approvals" description="Review access requests and manage every account on the platform." section="Users" />

      <Panel flush className="overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 lg:flex-row lg:items-center lg:justify-between">
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by name, email or hospital…" aria-label="Search users" className={`${inputClass} lg:max-w-xs`} />
          <div className="flex flex-wrap gap-2">
            {FILTERS.map((f) => (
              <button key={f} type="button" onClick={() => setFilter(f)} className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize transition ${filter === f ? "bg-cyan-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>
                {f}
                <span className={`ml-1.5 ${filter === f ? "text-cyan-100" : "text-slate-400"}`}>
                  {f === "all" ? accounts.length : accounts.filter((a) => a.status === f).length}
                </span>
              </button>
            ))}
          </div>
        </div>

        {rows.length === 0 ? (
          <EmptyState icon={Users} title="No users match" description="Try a different search or filter." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-180 text-left">
              <thead className="bg-slate-50 text-[11px] uppercase tracking-wide text-slate-400">
                <tr>
                  <th className="px-5 py-3 font-semibold">User</th>
                  <th className="px-5 py-3 font-semibold">Role</th>
                  <th className="px-5 py-3 font-semibold">Hospital</th>
                  <th className="px-5 py-3 font-semibold">Joined</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm text-slate-600">
                {rows.map((a) => {
                  const manage = canManageAccount(a);
                  return (
                    <tr key={a.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-slate-800">{a.fullName}{a.id === user?.id && <span className="ml-2 text-xs font-normal text-slate-400">(you)</span>}</p>
                        <p className="text-xs text-slate-400">{a.email}</p>
                      </td>
                      <td className="px-5 py-3.5"><Badge tone="cyan">{roleLabels[a.role]}</Badge></td>
                      <td className="px-5 py-3.5">{a.hospitalName ?? a.hospitalCode ?? "—"}</td>
                      <td className="whitespace-nowrap px-5 py-3.5">{formatDate(a.createdAt)}</td>
                      <td className="px-5 py-3.5"><Badge>{a.status}</Badge></td>
                      <td className="px-5 py-3.5">
                        <div className="flex justify-end gap-2">
                          {manage && a.status === "pending" && (
                            <>
                              <Button size="sm" onClick={() => change(a, "active", `${a.fullName} approved`)}><Check size={14} /> Approve</Button>
                              <Button size="sm" variant="secondary" onClick={() => change(a, "rejected", "Request rejected")}><X size={14} /></Button>
                            </>
                          )}
                          {manage && a.status === "active" && (
                            <Button size="sm" variant="secondary" onClick={() => change(a, "suspended", `${a.fullName} suspended`)}>Suspend</Button>
                          )}
                          {manage && (a.status === "suspended" || a.status === "rejected") && (
                            <Button size="sm" variant="secondary" onClick={() => change(a, "active", `${a.fullName} reactivated`)}>Reactivate</Button>
                          )}
                          {manage && (
                            <button type="button" aria-label={`Delete ${a.fullName}`} onClick={() => setToDelete(a)} className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600">
                              <Trash2 size={16} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      <Modal
        open={toDelete !== null}
        onClose={() => setToDelete(null)}
        title="Delete this account?"
        description="The user will no longer be able to sign in."
        footer={
          <>
            <Button variant="secondary" onClick={() => setToDelete(null)}>Cancel</Button>
            <Button variant="danger" onClick={() => { if (toDelete && deleteAccount(toDelete.id)) toast("Account deleted", "info"); setToDelete(null); }}>
              <Trash2 size={16} /> Delete
            </Button>
          </>
        }
      >
        <p className="text-sm text-slate-600">
          <strong className="text-slate-900">{toDelete?.fullName}</strong> ({toDelete?.email}) will be permanently removed.
        </p>
      </Modal>
    </>
  );
}

export default function SuperAdminUsersPage() {
  return (
    <DashboardLayout>
      <Content />
    </DashboardLayout>
  );
}
