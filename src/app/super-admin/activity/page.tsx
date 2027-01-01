"use client";

import { useMemo, useState } from "react";
import { ScrollText } from "lucide-react";

import DashboardLayout from "@/components/dashboard/dashboard-layout";
import DashboardHeader from "@/components/dashboard/dashboard-header";
import { EmptyState, Panel, inputClass } from "@/components/ui/ui";
import { formatDateTime } from "@/lib/format";
import { useCollection } from "@/lib/store";

function Content() {
  const activity = useCollection("activity");
  const [query, setQuery] = useState("");

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...activity]
      .sort((a, b) => String(b.time).localeCompare(String(a.time)))
      .filter((a) => !q || `${a.actor} ${a.action} ${a.detail}`.toLowerCase().includes(q))
      .slice(0, 100);
  }, [activity, query]);

  return (
    <>
      <DashboardHeader title="Activity Logs" description="An audit trail of sign-ins, approvals and record changes (latest 100)." section="Activity" />
      <Panel flush className="overflow-hidden">
        <div className="border-b border-slate-100 p-4">
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search activity…" aria-label="Search activity" className={`${inputClass} max-w-xs`} />
        </div>
        {rows.length === 0 ? (
          <EmptyState icon={ScrollText} title="No activity found" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-150 text-left">
              <thead className="bg-slate-50 text-[11px] uppercase tracking-wide text-slate-400">
                <tr>
                  <th className="px-5 py-3 font-semibold">When</th>
                  <th className="px-5 py-3 font-semibold">Actor</th>
                  <th className="px-5 py-3 font-semibold">Action</th>
                  <th className="px-5 py-3 font-semibold">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm text-slate-600">
                {rows.map((a) => (
                  <tr key={a.id} className="hover:bg-slate-50/70">
                    <td className="whitespace-nowrap px-5 py-3.5 text-xs text-slate-400">{formatDateTime(a.time)}</td>
                    <td className="whitespace-nowrap px-5 py-3.5 font-semibold text-slate-800">{String(a.actor)}</td>
                    <td className="px-5 py-3.5">{String(a.action)}</td>
                    <td className="px-5 py-3.5 text-slate-500">{String(a.detail ?? "")}</td>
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

export default function ActivityPage() {
  return (
    <DashboardLayout>
      <Content />
    </DashboardLayout>
  );
}
