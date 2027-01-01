"use client";

import Link from "next/link";
import {
  Activity, AlertTriangle, ArrowUpRight, Bed, CalendarDays, CheckCircle2,
  Clock3, FileText, FlaskConical, IndianRupee, Pill, Receipt, ShieldCheck,
  Stethoscope, UserCheck, Users, Wallet, ClipboardList, PackageX, HeartPulse,
  type LucideIcon,
} from "lucide-react";

import DashboardHeader from "@/components/dashboard/dashboard-header";
import { AreaChart, BarChart, ProgressBar } from "@/components/ui/charts";
import { Badge, EmptyState, Panel, StatCard } from "@/components/ui/ui";
import { useAuth, type UserAccount } from "@/context/auth-context";
import { roleLabels, type Role } from "@/constants/navigation";
import { stockLevel, vitalsFlag } from "@/config/modules";
import { appointmentsPerDay, fmtTime, monthlyRevenue, wardOccupancy } from "@/lib/analytics";
import { formatCompactMoney, formatDate, formatMoney, timeAgo, todayString } from "@/lib/format";
import { useCollection, type Row } from "@/lib/store";

const num = (v: unknown) => Number(v) || 0;

/* ---------- small building blocks ---------- */

function ViewAll({ href, label = "View all" }: { href: string; label?: string }) {
  return (
    <Link href={href} className="flex items-center gap-1 text-xs font-semibold text-cyan-700 hover:text-cyan-900">
      {label} <ArrowUpRight size={14} />
    </Link>
  );
}

type Item = { title: string; subtitle?: string; badge?: string; meta?: string };

function ListPanel({
  title, description, href, items, icon, empty = "Nothing to show right now.", className,
}: {
  title: string; description?: string; href?: string; items: Item[];
  icon?: LucideIcon; empty?: string; className?: string;
}) {
  return (
    <Panel title={title} description={description} icon={icon} className={className} action={href ? <ViewAll href={href} /> : undefined}>
      {items.length === 0 ? (
        <p className="rounded-xl bg-slate-50 px-4 py-6 text-center text-sm text-slate-500">{empty}</p>
      ) : (
        <ul className="divide-y divide-slate-100">
          {items.map((item, i) => (
            <li key={`${item.title}-${i}`} className="flex items-center justify-between gap-3 py-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-800">{item.title}</p>
                {item.subtitle && <p className="mt-0.5 truncate text-xs text-slate-500">{item.subtitle}</p>}
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1">
                {item.badge && <Badge>{item.badge}</Badge>}
                {item.meta && <span className="text-[11px] text-slate-400">{item.meta}</span>}
              </div>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}

function AppointmentsTable({ rows, href }: { rows: Row[]; href: string }) {
  const today = todayString();
  const list = rows
    .filter((r) => r.date === today)
    .sort((a, b) => String(a.time).localeCompare(String(b.time)))
    .slice(0, 6);

  return (
    <Panel flush title="Today's appointments" description="Scheduled patient visits for today" className="overflow-hidden xl:col-span-2" action={<ViewAll href={href} />}>
      {list.length === 0 ? (
        <EmptyState icon={CalendarDays} title="No appointments today" description="Scheduled visits for today will show up here." />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-150 text-left">
            <thead className="bg-slate-50 text-[11px] uppercase tracking-wide text-slate-400">
              <tr>
                <th className="px-5 py-3 font-semibold">Time</th>
                <th className="px-5 py-3 font-semibold">Patient</th>
                <th className="px-5 py-3 font-semibold">Doctor</th>
                <th className="px-5 py-3 font-semibold">Department</th>
                <th className="px-5 py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {list.map((a) => (
                <tr key={a.id} className="text-xs text-slate-600 transition hover:bg-slate-50">
                  <td className="whitespace-nowrap px-5 py-3.5 font-medium text-slate-700">{fmtTime(a.time)}</td>
                  <td className="whitespace-nowrap px-5 py-3.5 font-semibold text-slate-800">{String(a.patient)}</td>
                  <td className="whitespace-nowrap px-5 py-3.5">{String(a.doctor)}</td>
                  <td className="whitespace-nowrap px-5 py-3.5">{String(a.department ?? "")}</td>
                  <td className="px-5 py-3.5"><Badge>{String(a.status)}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Panel>
  );
}

function WardPanel({ beds, href }: { beds: Row[]; href: string }) {
  const wards = wardOccupancy(beds);
  return (
    <Panel title="Ward occupancy" description="Current bed utilisation" action={<ViewAll href={href} />}>
      <div className="space-y-5">
        {wards.map((w) => (
          <div key={w.name}>
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-700">{w.name}</span>
              <span className="text-xs text-slate-500">{w.occupied} / {w.total}</span>
            </div>
            <ProgressBar value={w.percent} />
            <p className="mt-1 text-right text-[10px] text-slate-400">{w.percent}% occupied</p>
          </div>
        ))}
      </div>
    </Panel>
  );
}

function ActivityPanel({ rows }: { rows: Row[] }) {
  return (
    <Panel title="Recent activity" description="Latest updates across the hospital" icon={Activity}>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {rows.slice(0, 6).map((a) => (
          <div key={a.id} className="flex items-start gap-3 rounded-xl bg-slate-50 p-4">
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-cyan-100 text-cyan-700">
              <Clock3 size={17} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-slate-800">{String(a.action)}</p>
              <p className="mt-0.5 truncate text-xs text-slate-500">{String(a.actor)}{a.detail ? ` · ${String(a.detail)}` : ""}</p>
              <p className="mt-1.5 text-[10px] text-slate-400">{timeAgo(a.time)}</p>
            </div>
          </div>
        ))}
      </div>
    </Panel>
  );
}

const grid = "mb-6 grid grid-cols-1 gap-6 xl:grid-cols-3";
const statGrid = "mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4";

/* ---------- role views ---------- */

function useData() {
  return {
    patients: useCollection("patients"),
    staff: useCollection("staff"),
    appointments: useCollection("appointments"),
    beds: useCollection("beds"),
    medicines: useCollection("medicines"),
    labOrders: useCollection("labOrders"),
    invoices: useCollection("invoices"),
    claims: useCollection("claims"),
    prescriptions: useCollection("prescriptions"),
    records: useCollection("records"),
    vitals: useCollection("vitals"),
    medNotes: useCollection("medNotes"),
    schedules: useCollection("schedules"),
    activity: useCollection("activity"),
  };
}
type Data = ReturnType<typeof useData>;

function AdminView({ d, pendingRequests }: { d: Data; pendingRequests: number }) {
  const today = todayString();
  const todayCount = d.appointments.filter((a) => a.date === today && a.status !== "Cancelled").length;
  const month = today.slice(0, 7);
  const revenue = d.invoices.filter((i) => i.status === "Paid" && String(i.date).startsWith(month)).reduce((s, i) => s + num(i.amount), 0);
  const occupied = d.beds.filter((b) => b.status === "Occupied").length;
  const doctors = d.staff.filter((s) => s.role === "Doctor" && s.status === "Active").length;
  const low = d.medicines.filter((m) => stockLevel(m) !== "OK");
  const week = appointmentsPerDay(d.appointments);

  return (
    <>
      <DashboardHeader title="Hospital Overview" description="Here's what's happening across your hospital today." />

      {pendingRequests > 0 && (
        <Link href="/dashboard/staff" className="mb-6 flex items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-900 transition hover:bg-amber-100">
          <span className="flex items-center gap-3">
            <UserCheck size={20} />
            <span><strong>{pendingRequests} staff access request{pendingRequests > 1 ? "s" : ""}</strong> waiting for your approval.</span>
          </span>
          <ArrowUpRight size={18} />
        </Link>
      )}

      <div className={statGrid}>
        <StatCard title="Appointments today" value={todayCount} hint={`${d.patients.length} registered patients`} icon={Users} tone="cyan" />
        <StatCard title="Revenue this month" value={formatCompactMoney(revenue)} hint="From paid invoices" icon={IndianRupee} tone="emerald" />
        <StatCard title="Occupied beds" value={`${occupied} / ${d.beds.length}`} hint={`${d.beds.length ? Math.round((occupied / d.beds.length) * 100) : 0}% current occupancy`} icon={Bed} tone="violet" />
        <StatCard title="Active doctors" value={doctors} hint={`${d.staff.length} team members in total`} icon={Stethoscope} tone="amber" />
      </div>

      <div className={grid}>
        <Panel className="xl:col-span-2" title="Appointment overview" description="Appointment volume over the last seven days" action={<span className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600">Last 7 days</span>}>
          <BarChart data={week} />
          <p className="mt-4 flex justify-between text-xs">
            <span className="text-slate-500">Total this week</span>
            <span className="font-bold text-slate-800">{week.reduce((s, w) => s + w.value, 0)}</span>
          </p>
        </Panel>
        <WardPanel beds={d.beds} href="/dashboard/beds" />
      </div>

      <div className={grid}>
        <AppointmentsTable rows={d.appointments} href="/dashboard/appointments" />
        <ListPanel
          title="Pharmacy alerts" description="Medicines requiring attention" icon={AlertTriangle} href="/dashboard/pharmacy"
          empty="All stock levels are healthy."
          items={low.slice(0, 5).map((m) => ({ title: String(m.name), subtitle: `${m.stock} units left`, badge: stockLevel(m) }))}
        />
      </div>

      <ActivityPanel rows={d.activity} />
    </>
  );
}

function DoctorView({ d, name }: { d: Data; name: string }) {
  const today = todayString();
  const todays = d.appointments.filter((a) => a.date === today && a.status !== "Cancelled");
  const queue = todays.filter((a) => ["Confirmed", "In Progress"].includes(String(a.status)));
  const labsReady = d.labOrders.filter((l) => l.status === "Completed").slice(0, 5);
  const activeRx = d.prescriptions.filter((p) => p.status === "Active");

  return (
    <>
      <DashboardHeader title={`Good day, ${name.split(" ").slice(-1)[0]}`} description="Your consultations, results and patients at a glance." />
      <div className={statGrid}>
        <StatCard title="Appointments today" value={todays.length} icon={CalendarDays} tone="cyan" hint={`${queue.length} waiting or in consultation`} />
        <StatCard title="Pending confirmation" value={d.appointments.filter((a) => a.status === "Pending").length} icon={Clock3} tone="amber" />
        <StatCard title="Lab results ready" value={d.labOrders.filter((l) => l.status === "Completed").length} icon={FlaskConical} tone="emerald" />
        <StatCard title="Active prescriptions" value={activeRx.length} icon={ClipboardList} tone="violet" />
      </div>
      <div className={grid}>
        <AppointmentsTable rows={d.appointments} href="/dashboard/appointments" />
        <ListPanel title="Recent lab results" icon={FlaskConical} href="/dashboard/laboratory"
          items={labsReady.map((l) => ({ title: String(l.patient), subtitle: String(l.test), badge: String(l.priority), meta: formatDate(l.orderedOn) }))} />
      </div>
      <div className={grid}>
        <ListPanel className="xl:col-span-2" title="Recent medical records" icon={FileText} href="/dashboard/medical-records"
          items={d.records.slice(0, 5).map((r) => ({ title: `${r.patient} — ${r.diagnosis}`, subtitle: String(r.treatment ?? ""), badge: String(r.type), meta: formatDate(r.date) }))} />
        <ListPanel title="Weekly schedule" icon={ClipboardList} href="/dashboard/schedule"
          items={d.schedules.slice(0, 5).map((s) => ({ title: `${s.day} · ${fmtTime(s.start)}–${fmtTime(s.end)}`, subtitle: String(s.location), badge: String(s.type) }))} />
      </div>
    </>
  );
}

function NurseView({ d }: { d: Data }) {
  const occupied = d.beds.filter((b) => b.status === "Occupied").length;
  const review = d.vitals.filter((v) => vitalsFlag(v) === "Review");
  const due = d.medNotes.filter((m) => m.status === "Scheduled");

  return (
    <>
      <DashboardHeader title="Nursing Station" description="Ward status, vitals and medication rounds." />
      <div className={statGrid}>
        <StatCard title="Occupied beds" value={`${occupied} / ${d.beds.length}`} icon={Bed} tone="violet" />
        <StatCard title="Admitted patients" value={d.patients.filter((p) => p.status === "Admitted").length} icon={Users} tone="cyan" />
        <StatCard title="Vitals to review" value={review.length} icon={HeartPulse} tone="rose" hint="Abnormal readings flagged" />
        <StatCard title="Doses scheduled" value={due.length} icon={ClipboardList} tone="amber" />
      </div>
      <div className={grid}>
        <ListPanel className="xl:col-span-2" title="Vitals needing review" icon={Activity} href="/dashboard/vitals" empty="No abnormal readings. 🎉"
          items={review.slice(0, 6).map((v) => ({ title: String(v.patient), subtitle: `BP ${v.bp} · Pulse ${v.pulse} · SpO₂ ${v.spo2}% · ${v.temperature}°F`, badge: "Review", meta: formatDate(v.recordedOn) }))} />
        <WardPanel beds={d.beds} href="/dashboard/wards" />
      </div>
      <ListPanel title="Medication rounds" icon={ClipboardList} href="/dashboard/medications" empty="No doses scheduled."
        items={d.medNotes.slice(0, 6).map((m) => ({ title: `${m.patient} — ${m.medicine}`, subtitle: `${m.dose} · ${fmtTime(m.time)}`, badge: String(m.status) }))} />
    </>
  );
}

function ReceptionView({ d }: { d: Data }) {
  const today = todayString();
  const unpaid = d.invoices.filter((i) => i.status !== "Paid");
  return (
    <>
      <DashboardHeader title="Front Desk" description="Registrations, appointments and billing at the front desk." />
      <div className={statGrid}>
        <StatCard title="Appointments today" value={d.appointments.filter((a) => a.date === today).length} icon={CalendarDays} tone="cyan" />
        <StatCard title="Awaiting confirmation" value={d.appointments.filter((a) => a.status === "Pending").length} icon={Clock3} tone="amber" />
        <StatCard title="Registered patients" value={d.patients.length} icon={Users} tone="violet" />
        <StatCard title="Unpaid invoices" value={unpaid.length} icon={Receipt} tone="rose" />
      </div>
      <div className={grid}>
        <AppointmentsTable rows={d.appointments} href="/dashboard/appointments" />
        <ListPanel title="Doctors on duty" icon={Stethoscope} href="/dashboard/doctors"
          items={d.staff.filter((s) => s.role === "Doctor").slice(0, 5).map((s) => ({ title: String(s.name), subtitle: String(s.department), badge: String(s.status) }))} />
      </div>
      <ListPanel title="Invoices awaiting payment" icon={Receipt} href="/dashboard/billing" empty="Everything is paid up."
        items={unpaid.slice(0, 5).map((i) => ({ title: `${i.code} — ${i.patient}`, subtitle: String(i.description), badge: String(i.status), meta: formatMoney(i.amount) }))} />
    </>
  );
}

function LabView({ d }: { d: Data }) {
  const open = d.labOrders.filter((l) => l.status !== "Completed");
  const rank: Record<string, number> = { STAT: 0, Urgent: 1, Routine: 2 };
  const queue = [...open].sort((a, b) => (rank[String(a.priority)] ?? 3) - (rank[String(b.priority)] ?? 3));
  return (
    <>
      <DashboardHeader title="Laboratory" description="Test queue, sample tracking and reporting." />
      <div className={statGrid}>
        <StatCard title="Open orders" value={open.length} icon={FlaskConical} tone="cyan" />
        <StatCard title="Awaiting sample" value={d.labOrders.filter((l) => l.status === "Ordered").length} icon={Clock3} tone="amber" />
        <StatCard title="STAT / urgent" value={open.filter((l) => l.priority !== "Routine").length} icon={AlertTriangle} tone="rose" />
        <StatCard title="Completed" value={d.labOrders.filter((l) => l.status === "Completed").length} icon={CheckCircle2} tone="emerald" />
      </div>
      <div className={grid}>
        <ListPanel className="xl:col-span-2" title="Work queue" description="Sorted by priority" icon={FlaskConical} href="/dashboard/lab-orders" empty="The queue is clear."
          items={queue.slice(0, 7).map((l) => ({ title: `${l.test} — ${l.patient}`, subtitle: `${l.code} · ordered by ${l.orderedBy}`, badge: String(l.priority), meta: String(l.status) }))} />
        <ListPanel title="Latest results" icon={FileText} href="/dashboard/results"
          items={d.labOrders.filter((l) => l.status === "Completed").slice(0, 5).map((l) => ({ title: String(l.test), subtitle: String(l.patient), meta: formatDate(l.orderedOn) }))} />
      </div>
    </>
  );
}

function PharmacyView({ d }: { d: Data }) {
  const low = d.medicines.filter((m) => stockLevel(m) !== "OK");
  const toDispense = d.prescriptions.filter((p) => p.status === "Active");
  const value = d.medicines.reduce((s, m) => s + num(m.stock) * num(m.price), 0);
  return (
    <>
      <DashboardHeader title="Pharmacy" description="Prescriptions to dispense and inventory health." />
      <div className={statGrid}>
        <StatCard title="To dispense" value={toDispense.length} icon={ClipboardList} tone="cyan" />
        <StatCard title="Low stock items" value={low.length} icon={AlertTriangle} tone="amber" />
        <StatCard title="Out of stock" value={d.medicines.filter((m) => stockLevel(m) === "Out of Stock").length} icon={PackageX} tone="rose" />
        <StatCard title="Inventory value" value={formatCompactMoney(value)} icon={Pill} tone="emerald" />
      </div>
      <div className={grid}>
        <ListPanel className="xl:col-span-2" title="Prescriptions to dispense" icon={ClipboardList} href="/dashboard/prescriptions" empty="No active prescriptions."
          items={toDispense.slice(0, 6).map((p) => ({ title: `${p.medicine} — ${p.patient}`, subtitle: `${p.dosage} · ${p.duration}`, badge: String(p.status), meta: formatDate(p.date) }))} />
        <ListPanel title="Stock alerts" icon={AlertTriangle} href="/dashboard/stock-alerts" empty="All stock levels are healthy."
          items={low.slice(0, 6).map((m) => ({ title: String(m.name), subtitle: `${m.stock} units left`, badge: stockLevel(m) }))} />
      </div>
    </>
  );
}

function AccountantView({ d }: { d: Data }) {
  const billed = d.invoices.reduce((s, i) => s + num(i.amount), 0);
  const paid = d.invoices.filter((i) => i.status === "Paid").reduce((s, i) => s + num(i.amount), 0);
  const pendingClaims = d.claims.filter((c) => ["Submitted", "Under Review"].includes(String(c.status)));
  const dues = d.invoices.filter((i) => i.status !== "Paid");
  return (
    <>
      <DashboardHeader title="Finance Overview" description="Billing, collections and insurance claims." />
      <div className={statGrid}>
        <StatCard title="Total billed" value={formatCompactMoney(billed)} icon={Receipt} tone="cyan" />
        <StatCard title="Collected" value={formatCompactMoney(paid)} icon={IndianRupee} tone="emerald" hint={`${billed ? Math.round((paid / billed) * 100) : 0}% collection rate`} />
        <StatCard title="Outstanding" value={formatCompactMoney(billed - paid)} icon={Wallet} tone="amber" />
        <StatCard title="Claims pending" value={pendingClaims.length} icon={ShieldCheck} tone="violet" />
      </div>
      <div className={grid}>
        <Panel className="xl:col-span-2" title="Monthly collections" description="Paid invoices over the last six months" action={<ViewAll href="/dashboard/reports" label="Full reports" />}>
          <AreaChart data={monthlyRevenue(d.invoices)} format={formatMoney} />
        </Panel>
        <ListPanel title="Claims in progress" icon={ShieldCheck} href="/dashboard/insurance" empty="No pending claims."
          items={pendingClaims.slice(0, 5).map((c) => ({ title: `${c.code} — ${c.patient}`, subtitle: String(c.insurer), badge: String(c.status), meta: formatMoney(c.amount) }))} />
      </div>
      <ListPanel title="Outstanding invoices" icon={Receipt} href="/dashboard/invoices" empty="Everything is paid up."
        items={dues.slice(0, 6).map((i) => ({ title: `${i.code} — ${i.patient}`, subtitle: String(i.description), badge: String(i.status), meta: formatMoney(i.amount) }))} />
    </>
  );
}

function PatientView({ d, name }: { d: Data; name: string }) {
  const me = name.trim().toLowerCase();
  const mine = (rows: Row[]) => rows.filter((r) => String(r.patient ?? "").trim().toLowerCase() === me);
  const upcoming = mine(d.appointments).filter((a) => String(a.date) >= todayString() && a.status !== "Cancelled");
  const rx = mine(d.prescriptions);
  const bills = mine(d.invoices).filter((i) => i.status !== "Paid");
  const labs = mine(d.labOrders);

  return (
    <>
      <DashboardHeader title={`Welcome, ${name.split(" ")[0]}`} description="Your appointments, prescriptions and bills in one place."
        actions={
          <Link href="/dashboard/appointments" className="inline-flex items-center gap-2 rounded-xl bg-cyan-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-cyan-700">
            <CalendarDays size={16} /> Book appointment
          </Link>
        } />
      <div className={statGrid}>
        <StatCard title="Upcoming visits" value={upcoming.length} icon={CalendarDays} tone="cyan" />
        <StatCard title="Active prescriptions" value={rx.filter((p) => p.status === "Active").length} icon={Pill} tone="violet" />
        <StatCard title="Lab reports" value={labs.length} icon={FlaskConical} tone="emerald" />
        <StatCard title="Bills to pay" value={bills.length} icon={Wallet} tone="amber" hint={bills.length ? formatMoney(bills.reduce((s, b) => s + num(b.amount), 0)) + " due" : "You are all caught up"} />
      </div>
      <div className={grid}>
        <ListPanel className="xl:col-span-2" title="Upcoming appointments" icon={CalendarDays} href="/dashboard/appointments" empty="You have no upcoming appointments. Use “Book appointment” to schedule one."
          items={upcoming.slice(0, 5).map((a) => ({ title: `${a.doctor}`, subtitle: `${formatDate(a.date)} · ${fmtTime(a.time)} · ${a.department ?? ""}`, badge: String(a.status) }))} />
        <ListPanel title="Pending bills" icon={Wallet} href="/dashboard/payments" empty="No pending bills."
          items={bills.slice(0, 5).map((b) => ({ title: String(b.code), subtitle: String(b.description), badge: String(b.status), meta: formatMoney(b.amount) }))} />
      </div>
      <ListPanel title="My prescriptions" icon={Pill} href="/dashboard/prescriptions" empty="No prescriptions on file yet."
        items={rx.slice(0, 5).map((p) => ({ title: String(p.medicine), subtitle: `${p.dosage} · ${p.duration}`, badge: String(p.status), meta: formatDate(p.date) }))} />
    </>
  );
}

/* ---------- entry ---------- */

export default function RoleDashboard({ user }: { user: UserAccount }) {
  const d = useData();
  const { accounts, canManageAccount } = useAuth();
  const role: Role = user.role;

  switch (role) {
    case "hospital_admin": {
      const pending = accounts.filter((a) => a.status === "pending" && canManageAccount(a)).length;
      return <AdminView d={d} pendingRequests={pending} />;
    }
    case "doctor": return <DoctorView d={d} name={user.fullName} />;
    case "nurse": return <NurseView d={d} />;
    case "receptionist": return <ReceptionView d={d} />;
    case "lab_technician": return <LabView d={d} />;
    case "pharmacist": return <PharmacyView d={d} />;
    case "accountant": return <AccountantView d={d} />;
    case "patient": return <PatientView d={d} name={user.fullName} />;
    default:
      return <DashboardHeader title={roleLabels[role]} description="Welcome to MedCore." />;
  }
}
