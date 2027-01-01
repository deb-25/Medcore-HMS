import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

/* ---------- Status badge ---------- */

const TONES: Record<string, string> = {
  green: "bg-emerald-50 text-emerald-700 ring-emerald-600/15",
  amber: "bg-amber-50 text-amber-700 ring-amber-600/15",
  rose: "bg-rose-50 text-rose-700 ring-rose-600/15",
  blue: "bg-blue-50 text-blue-700 ring-blue-600/15",
  cyan: "bg-cyan-50 text-cyan-700 ring-cyan-600/15",
  violet: "bg-violet-50 text-violet-700 ring-violet-600/15",
  slate: "bg-slate-100 text-slate-600 ring-slate-500/15",
};

const STATUS_TONE: Record<string, keyof typeof TONES> = {
  // success
  Paid: "green", Completed: "green", Active: "green", Available: "green",
  Dispensed: "green", Given: "green", Settled: "green", Approved: "green",
  active: "green", OK: "green", success: "green", Routine: "slate",
  // pending / attention
  Pending: "amber", Scheduled: "amber", Ordered: "amber", Low: "amber",
  Cleaning: "amber", "Partially Paid": "amber", "Under Review": "amber",
  "On Leave": "amber", Submitted: "amber", pending: "amber", warning: "amber",
  // problems
  Overdue: "rose", Cancelled: "rose", Rejected: "rose", Missed: "rose",
  Critical: "rose", "Out of Stock": "rose", Maintenance: "rose", STAT: "rose",
  suspended: "rose", rejected: "rose", alert: "rose",
  // in-flight
  "In Progress": "blue", Confirmed: "cyan", Occupied: "blue", Urgent: "amber",
  "Sample Collected": "blue", Admitted: "violet", Outpatient: "cyan",
  Discharged: "slate", info: "blue", Emergency: "rose",
};

export function Badge({
  children,
  tone,
}: {
  children: ReactNode;
  tone?: keyof typeof TONES;
}) {
  const label = typeof children === "string" ? children : "";
  const resolved = tone ?? STATUS_TONE[label] ?? "slate";
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset ${TONES[resolved]}`}
    >
      {children}
    </span>
  );
}

/* ---------- Panel ---------- */

export function Panel({
  title,
  description,
  action,
  icon: Icon,
  children,
  className = "",
  flush = false,
}: {
  title?: string;
  description?: string;
  action?: ReactNode;
  icon?: LucideIcon;
  children: ReactNode;
  className?: string;
  flush?: boolean;
}) {
  return (
    <section
      className={`rounded-2xl border border-slate-200 bg-white shadow-sm ${className}`}
    >
      {(title || action) && (
        <div className="flex items-start justify-between gap-3 px-5 pt-5 pb-4">
          <div className="flex items-start gap-3">
            {Icon && (
              <span className="mt-0.5 flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-50 text-cyan-700">
                <Icon size={18} />
              </span>
            )}
            <div>
              <h2 className="font-bold text-slate-900">{title}</h2>
              {description && (
                <p className="mt-0.5 text-xs text-slate-500">{description}</p>
              )}
            </div>
          </div>
          {action}
        </div>
      )}
      <div className={flush ? "" : "px-5 pb-5"}>{children}</div>
    </section>
  );
}

/* ---------- Stat card ---------- */

export function StatCard({
  title,
  value,
  hint,
  icon: Icon,
  tone = "cyan",
}: {
  title: string;
  value: string | number;
  hint?: string;
  icon: LucideIcon;
  tone?: "cyan" | "emerald" | "violet" | "amber" | "rose" | "blue";
}) {
  const tones = {
    cyan: "bg-cyan-50 text-cyan-700",
    emerald: "bg-emerald-50 text-emerald-700",
    violet: "bg-violet-50 text-violet-700",
    amber: "bg-amber-50 text-amber-700",
    rose: "bg-rose-50 text-rose-700",
    blue: "bg-blue-50 text-blue-700",
  };
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <p className="mt-2 truncate text-2xl font-bold text-slate-900">
            {value}
          </p>
        </div>
        <span
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${tones[tone]}`}
        >
          <Icon size={21} />
        </span>
      </div>
      {hint && <p className="mt-4 text-xs text-slate-500">{hint}</p>}
    </div>
  );
}

/* ---------- Empty state ---------- */

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center px-6 py-14 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
        <Icon size={26} />
      </span>
      <h3 className="mt-4 font-semibold text-slate-800">{title}</h3>
      {description && (
        <p className="mt-1 max-w-sm text-sm text-slate-500">{description}</p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

/* ---------- Buttons ---------- */

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "danger" | "ghost";
  size?: "sm" | "md";
};

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  type = "button",
  ...props
}: ButtonProps) {
  const variants = {
    primary: "bg-cyan-600 text-white hover:bg-cyan-700 shadow-sm",
    secondary:
      "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50",
    danger: "bg-rose-600 text-white hover:bg-rose-700 shadow-sm",
    ghost: "text-slate-600 hover:bg-slate-100",
  };
  const sizes = {
    sm: "px-3 py-1.5 text-xs",
    md: "px-4 py-2.5 text-sm",
  };
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    />
  );
}

export const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-cyan-500 focus:ring-4 focus:ring-cyan-500/10";
