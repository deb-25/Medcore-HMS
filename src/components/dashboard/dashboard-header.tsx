import type { ReactNode } from "react";

interface DashboardHeaderProps {
  title: string;
  description: string;
  section?: string;
  actions?: ReactNode;
}

export default function DashboardHeader({
  title,
  description,
  section = "Dashboard",
  actions,
}: DashboardHeaderProps) {
  return (
    <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        <div className="mb-2 flex items-center gap-2 text-xs font-medium text-slate-400">
          <span>MedCore</span>
          <span>/</span>
          <span className="text-cyan-700">{section}</span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          {title}
        </h1>
        <p className="mt-1.5 text-sm text-slate-500">{description}</p>
      </div>
      {actions ? (
        <div className="flex flex-wrap items-center gap-3">{actions}</div>
      ) : (
        <p className="text-xs font-medium text-slate-500">
          <span className="mr-2 inline-block h-2 w-2 rounded-full bg-emerald-500" />
          Demo data
        </p>
      )}
    </div>
  );
}
