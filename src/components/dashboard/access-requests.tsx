"use client";

import { Check, Copy, UserCheck, X } from "lucide-react";

import { useAuth } from "@/context/auth-context";
import { roleLabels } from "@/constants/navigation";
import { Badge, Button, Panel } from "@/components/ui/ui";
import { useToast } from "@/components/ui/toast";
import { formatDate } from "@/lib/format";

/** Lets a Hospital Admin approve staff who registered with their hospital code. */
export default function AccessRequests() {
  const { user, accounts, canManageAccount, setAccountStatus } = useAuth();
  const toast = useToast();

  const pending = accounts.filter(
    (account) => account.status === "pending" && canManageAccount(account)
  );

  async function copyCode() {
    if (!user?.hospitalCode) return;
    try {
      await navigator.clipboard.writeText(user.hospitalCode);
      toast("Hospital code copied");
    } catch {
      toast("Copy is not available in this browser", "error");
    }
  }

  return (
    <Panel
      className="mb-6"
      icon={UserCheck}
      title="Staff access requests"
      description="Staff register with your hospital code and wait for your approval."
      action={
        user?.hospitalCode ? (
          <button
            type="button"
            onClick={copyCode}
            className="flex items-center gap-2 rounded-lg border border-dashed border-cyan-300 bg-cyan-50 px-3 py-2 text-xs font-semibold text-cyan-800 transition hover:bg-cyan-100"
            title="Copy hospital code"
          >
            Hospital code: {user.hospitalCode} <Copy size={13} />
          </button>
        ) : null
      }
    >
      {pending.length === 0 ? (
        <p className="rounded-xl bg-slate-50 px-4 py-6 text-center text-sm text-slate-500">
          No pending requests. New staff sign-ups for your hospital will appear here.
        </p>
      ) : (
        <ul className="divide-y divide-slate-100">
          {pending.map((account) => (
            <li
              key={account.id}
              className="flex flex-wrap items-center justify-between gap-3 py-3"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-800">
                  {account.fullName}
                </p>
                <p className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <Badge tone="cyan">{roleLabels[account.role]}</Badge>
                  {account.email} · requested {formatDate(account.createdAt)}
                </p>
              </div>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  onClick={() => {
                    setAccountStatus(account.id, "active");
                    toast(`${account.fullName} approved`);
                  }}
                >
                  <Check size={14} /> Approve
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    setAccountStatus(account.id, "rejected");
                    toast(`${account.fullName} rejected`, "info");
                  }}
                >
                  <X size={14} /> Reject
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
