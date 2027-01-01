"use client";

import { useState, type FormEvent } from "react";
import { KeyRound, RotateCcw, UserRound } from "lucide-react";

import DashboardHeader from "@/components/dashboard/dashboard-header";
import { useToast } from "@/components/ui/toast";
import { Badge, Button, Panel, inputClass } from "@/components/ui/ui";
import Modal from "@/components/ui/modal";
import { useAuth } from "@/context/auth-context";
import { roleLabels } from "@/constants/navigation";
import { db, logActivity } from "@/lib/store";

export default function SettingsView() {
  const { user, updateProfile, changePassword } = useAuth();
  const toast = useToast();

  const [fullName, setFullName] = useState(user?.fullName ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [pwError, setPwError] = useState("");
  const [resetOpen, setResetOpen] = useState(false);

  if (!user) return null;
  const canReset = user.role === "hospital_admin" || user.role === "super_admin";

  function saveProfile(event: FormEvent) {
    event.preventDefault();
    if (!fullName.trim()) {
      toast("Your name cannot be empty", "error");
      return;
    }
    updateProfile({ fullName, phone });
    toast("Profile updated");
  }

  async function savePassword(event: FormEvent) {
    event.preventDefault();
    setPwError("");
    if (next.length < 8 || !/[A-Z]/.test(next) || !/[a-z]/.test(next) || !/\d/.test(next)) {
      setPwError("Use at least 8 characters with upper and lower case letters and a number.");
      return;
    }
    if (next !== confirm) {
      setPwError("The new passwords do not match.");
      return;
    }
    const ok = await changePassword(current, next);
    if (!ok) {
      setPwError("Your current password is incorrect.");
      return;
    }
    setCurrent(""); setNext(""); setConfirm("");
    toast("Password changed");
  }

  return (
    <>
      <DashboardHeader title="Settings" description="Manage your profile, password and workspace data." section="Settings" />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Panel title="Profile" description="Your personal details" icon={UserRound}>
          <form onSubmit={saveProfile} className="space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <Badge tone="cyan">{roleLabels[user.role]}</Badge>
              <span>{user.email}</span>
              {user.hospitalName && <span>· {user.hospitalName}</span>}
              {user.hospitalCode && <span>· Code {user.hospitalCode}</span>}
            </div>
            <div>
              <label htmlFor="s-name" className="mb-1.5 block text-xs font-semibold text-slate-600">Full name</label>
              <input id="s-name" value={fullName} onChange={(e) => setFullName(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label htmlFor="s-phone" className="mb-1.5 block text-xs font-semibold text-slate-600">Phone</label>
              <input id="s-phone" value={phone} onChange={(e) => setPhone(e.target.value)} className={inputClass} />
            </div>
            <Button type="submit">Save profile</Button>
          </form>
        </Panel>

        <Panel title="Change password" description="Choose a strong, unique password" icon={KeyRound}>
          <form onSubmit={savePassword} className="space-y-4">
            <div>
              <label htmlFor="p-cur" className="mb-1.5 block text-xs font-semibold text-slate-600">Current password</label>
              <input id="p-cur" type="password" autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label htmlFor="p-new" className="mb-1.5 block text-xs font-semibold text-slate-600">New password</label>
              <input id="p-new" type="password" autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label htmlFor="p-conf" className="mb-1.5 block text-xs font-semibold text-slate-600">Confirm new password</label>
              <input id="p-conf" type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} className={inputClass} />
            </div>
            {pwError && <p role="alert" className="rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">{pwError}</p>}
            <Button type="submit">Update password</Button>
          </form>
        </Panel>

        {canReset && (
          <Panel className="xl:col-span-2" title="Demo data" description="Restore the sample hospital data (patients, appointments, billing…)" icon={RotateCcw}>
            <p className="mb-4 text-sm text-slate-500">
              All hospital records live in this browser. Resetting restores the original sample data; user accounts are not affected.
            </p>
            <Button variant="danger" onClick={() => setResetOpen(true)}>
              <RotateCcw size={16} /> Reset demo data
            </Button>
          </Panel>
        )}
      </div>

      <Modal
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        title="Reset demo data?"
        description="Any records you added or changed will be replaced."
        footer={
          <>
            <Button variant="secondary" onClick={() => setResetOpen(false)}>Cancel</Button>
            <Button
              variant="danger"
              onClick={() => {
                db.resetAll();
                logActivity(user.fullName, "Demo data reset", "Sample hospital data restored");
                setResetOpen(false);
                toast("Demo data restored");
              }}
            >
              Yes, reset
            </Button>
          </>
        }
      >
        <p className="text-sm text-slate-600">This restores patients, appointments, billing, pharmacy and every other module to the original sample data.</p>
      </Modal>
    </>
  );
}
