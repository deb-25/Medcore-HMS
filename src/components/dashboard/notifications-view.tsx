"use client";

import { AlertTriangle, Bell, CheckCheck, CheckCircle2, Info, Trash2, XOctagon } from "lucide-react";

import DashboardHeader from "@/components/dashboard/dashboard-header";
import { useToast } from "@/components/ui/toast";
import { Button, EmptyState, Panel } from "@/components/ui/ui";
import { formatDateTime, timeAgo } from "@/lib/format";
import { db, useCollection } from "@/lib/store";

const ICONS = { info: Info, success: CheckCircle2, warning: AlertTriangle, alert: XOctagon } as const;
const COLORS = {
  info: "bg-blue-50 text-blue-600",
  success: "bg-emerald-50 text-emerald-600",
  warning: "bg-amber-50 text-amber-600",
  alert: "bg-rose-50 text-rose-600",
} as const;

export default function NotificationsView() {
  const rows = useCollection("notifications");
  const toast = useToast();
  const sorted = [...rows].sort((a, b) => String(b.time).localeCompare(String(a.time)));
  const unread = rows.filter((n) => !n.read).length;

  return (
    <>
      <DashboardHeader
        title="Notifications"
        description={unread ? `You have ${unread} unread notification${unread > 1 ? "s" : ""}.` : "You're all caught up."}
        section="Notifications"
        actions={
          <>
            <Button
              variant="secondary"
              disabled={unread === 0}
              onClick={() => {
                rows.filter((n) => !n.read).forEach((n) => db.update("notifications", n.id, { read: true }));
                toast("All notifications marked as read");
              }}
            >
              <CheckCheck size={16} /> Mark all read
            </Button>
            <Button
              variant="secondary"
              disabled={rows.length === 0}
              onClick={() => {
                rows.forEach((n) => db.remove("notifications", n.id));
                toast("Notifications cleared", "info");
              }}
            >
              <Trash2 size={16} /> Clear all
            </Button>
          </>
        }
      />

      <Panel flush className="overflow-hidden">
        {sorted.length === 0 ? (
          <EmptyState icon={Bell} title="No notifications" description="Important updates will appear here." />
        ) : (
          <ul className="divide-y divide-slate-100">
            {sorted.map((n) => {
              const type = (String(n.type) in ICONS ? String(n.type) : "info") as keyof typeof ICONS;
              const Icon = ICONS[type];
              return (
                <li key={n.id} className={`flex items-start gap-4 px-5 py-4 transition ${n.read ? "" : "bg-cyan-50/40"}`}>
                  <span className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${COLORS[type]}`}>
                    <Icon size={19} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-slate-800">
                      {String(n.title)}
                      {!n.read && <span className="ml-2 inline-block h-2 w-2 rounded-full bg-cyan-500 align-middle" aria-label="Unread" />}
                    </p>
                    <p className="mt-0.5 text-sm text-slate-500">{String(n.message)}</p>
                    <p className="mt-1.5 text-[11px] text-slate-400" title={formatDateTime(n.time)}>{timeAgo(n.time)}</p>
                  </div>
                  <div className="flex shrink-0 gap-1">
                    {!n.read && (
                      <Button size="sm" variant="ghost" onClick={() => db.update("notifications", n.id, { read: true })}>
                        Mark read
                      </Button>
                    )}
                    <button type="button" aria-label="Delete notification" onClick={() => db.remove("notifications", n.id)} className="rounded-lg p-2 text-slate-300 transition hover:bg-rose-50 hover:text-rose-600">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Panel>
    </>
  );
}
