"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { HeartPulse, LogOut, X } from "lucide-react";

import type { Role } from "@/constants/navigation";
import { navigationByRole, roleLabels } from "@/constants/navigation";
import { initialsOf } from "@/lib/format";

interface SidebarProps {
  role: Role;
  fullName: string;
  hospitalName?: string;
  open: boolean;
  onClose: () => void;
  onLogout: () => void;
}

export default function Sidebar({
  role,
  fullName,
  hospitalName,
  open,
  onClose,
  onLogout,
}: SidebarProps) {
  const pathname = usePathname();
  const items = navigationByRole[role];

  const isActive = (href: string) => {
    if (href === "/dashboard" || href === "/super-admin/dashboard") {
      return pathname === href;
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const content = (
    <div className="flex h-full flex-col">
      <div className="flex h-19 shrink-0 items-center justify-between border-b border-slate-100 px-5">
        <Link
          href={role === "super_admin" ? "/super-admin/dashboard" : "/dashboard"}
          className="flex items-center gap-3"
          onClick={onClose}
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-600 text-white shadow-sm">
            <HeartPulse size={22} />
          </span>
          <span className="text-lg font-extrabold tracking-tight text-slate-900">
            MedCore<span className="text-cyan-600"> HMS</span>
          </span>
        </Link>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close navigation menu"
          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
        >
          <X size={20} />
        </button>
      </div>

      <div className="px-5 pt-5 pb-2">
        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">
          {roleLabels[role]} workspace
        </p>
        {hospitalName && (
          <p className="mt-1 truncate text-xs font-medium text-slate-600">
            {hospitalName}
          </p>
        )}
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-4" aria-label="Main navigation">
        {items.map((item) => {
          const active = isActive(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href + item.label}
              href={item.href}
              onClick={onClose}
              aria-current={active ? "page" : undefined}
              className={`group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                active
                  ? "bg-cyan-50 text-cyan-800 shadow-[inset_3px_0_0_0_#0891b2]"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <Icon
                size={19}
                className={active ? "text-cyan-700" : "text-slate-400 group-hover:text-slate-600"}
              />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-slate-100 p-3">
        <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-cyan-100 text-sm font-bold text-cyan-800">
            {initialsOf(fullName)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-slate-800">{fullName}</p>
            <p className="text-xs text-slate-500">{roleLabels[role]}</p>
          </div>
          <button
            type="button"
            onClick={onLogout}
            title="Sign out"
            aria-label="Sign out"
            className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
          >
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop */}
      <aside className="sticky top-0 hidden h-screen w-65 shrink-0 border-r border-slate-200 bg-white lg:block">
        {content}
      </aside>

      {/* Mobile drawer */}
      <div
        className={`fixed inset-0 z-50 lg:hidden ${open ? "" : "pointer-events-none"}`}
        aria-hidden={!open}
      >
        <div
          className={`absolute inset-0 bg-slate-900/50 transition-opacity ${open ? "opacity-100" : "opacity-0"}`}
          onClick={onClose}
        />
        <aside
          className={`absolute inset-y-0 left-0 w-[17rem] max-w-[85vw] bg-white shadow-2xl transition-transform duration-300 ${
            open ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          {content}
        </aside>
      </div>
    </>
  );
}
