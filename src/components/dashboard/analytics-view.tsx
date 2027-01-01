"use client";

import { Activity, Bed, IndianRupee, Receipt, Users, Wallet } from "lucide-react";

import DashboardHeader from "@/components/dashboard/dashboard-header";
import { AreaChart, BarChart, DonutChart } from "@/components/ui/charts";
import { Panel, StatCard } from "@/components/ui/ui";
import { appointmentsPerDay, countBy, monthlyRevenue } from "@/lib/analytics";
import { formatCompactMoney, formatMoney } from "@/lib/format";
import { useCollection } from "@/lib/store";

const num = (v: unknown) => Number(v) || 0;

export default function AnalyticsView({ mode }: { mode: "full" | "finance" }) {
  const patients = useCollection("patients");
  const appointments = useCollection("appointments");
  const invoices = useCollection("invoices");
  const beds = useCollection("beds");
  const claims = useCollection("claims");

  const billed = invoices.reduce((s, i) => s + num(i.amount), 0);
  const paid = invoices.filter((i) => i.status === "Paid").reduce((s, i) => s + num(i.amount), 0);
  const occupied = beds.filter((b) => b.status === "Occupied").length;
  const finance = mode === "finance";

  return (
    <>
      <DashboardHeader
        title={finance ? "Financial Reports" : "Analytics"}
        description={finance ? "Revenue, collections and claim performance." : "Operational insights across patients, appointments, revenue and beds."}
        section={finance ? "Reports" : "Analytics"}
      />

      <div className="mb-6 grid grid-cols-2 gap-4 xl:grid-cols-4">
        {finance ? (
          <>
            <StatCard title="Total billed" value={formatCompactMoney(billed)} icon={Receipt} tone="cyan" />
            <StatCard title="Collected" value={formatCompactMoney(paid)} icon={IndianRupee} tone="emerald" />
            <StatCard title="Outstanding" value={formatCompactMoney(billed - paid)} icon={Wallet} tone="amber" />
            <StatCard title="Claims value" value={formatCompactMoney(claims.reduce((s, c) => s + num(c.amount), 0))} icon={Activity} tone="violet" />
          </>
        ) : (
          <>
            <StatCard title="Patients" value={patients.length} icon={Users} tone="cyan" />
            <StatCard title="Appointments" value={appointments.length} icon={Activity} tone="violet" />
            <StatCard title="Revenue collected" value={formatCompactMoney(paid)} icon={IndianRupee} tone="emerald" />
            <StatCard title="Bed occupancy" value={`${beds.length ? Math.round((occupied / beds.length) * 100) : 0}%`} icon={Bed} tone="amber" />
          </>
        )}
      </div>

      <div className="mb-6 grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Panel title="Revenue trend" description="Collected revenue, last 6 months">
          <AreaChart data={monthlyRevenue(invoices)} format={formatMoney} />
        </Panel>
        <Panel title="Invoice status" description="Distribution of all invoices">
          <DonutChart data={countBy(invoices, "status")} centerLabel="Invoices" />
        </Panel>
      </div>

      {finance ? (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          <Panel title="Payment methods" description="How patients pay">
            <DonutChart data={countBy(invoices.filter((i) => i.method), "method")} centerLabel="Payments" />
          </Panel>
          <Panel title="Insurance claims" description="Claims by status">
            <DonutChart data={countBy(claims, "status")} centerLabel="Claims" />
          </Panel>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
          <Panel title="Appointments" description="Last 7 days">
            <BarChart data={appointmentsPerDay(appointments)} />
          </Panel>
          <Panel title="Patients by status">
            <DonutChart data={countBy(patients, "status")} centerLabel="Patients" />
          </Panel>
          <Panel title="Appointments by department">
            <DonutChart data={countBy(appointments, "department")} centerLabel="Visits" />
          </Panel>
        </div>
      )}
    </>
  );
}
