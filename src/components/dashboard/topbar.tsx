"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bell, Menu, Search, LogOut, Settings } from "lucide-react";

import type { Role } from "@/constants/navigation";
import { canOpenModule, roleLabels } from "@/constants/navigation";
import { initialsOf } from "@/lib/format";
import { useCollection } from "@/lib/store";

interface TopbarProps {
  fullName: string;
  role: Role;
  onMenuClick: () => void;
  onLogout: () => void;
}

export default function Topbar({ fullName, role, onMenuClick, onLogout }: TopbarProps) {
  const router = useRouter();
  const notifications = useCollection("notifications");
  const unread = notifications.filter((n) => !n.read).length;
  const searchRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  const isSuper = role === "super_admin";
  const canSearch = canOpenModule(role, "patients");
  const notificationsHref = isSuper
    ? "/super-admin/activity"
    : canOpenModule(role, "notifications")
      ? "/dashboard/notifications"
      : null;
  const settingsHref = isSuper ? "/super-admin/settings" : "/dashboard/settings";

  // "/" focuses the search box
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing =
        target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName);
      if (event.key === "/" && !typing) {
        event.preventDefault();
        searchRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const close = () => setMenuOpen(false);
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, [menuOpen]);

  function handleSearch(event: FormEvent) {
    event.preventDefault();
    const q = query.trim();
    if (!q || !canSearch) return;
    router.push(`/dashboard/patients?q=${encodeURIComponent(q)}`);
  }

  return (
    <header className="sticky top-0 z-30 flex h-19 items-center justify-between gap-3 border-b border-slate-200 bg-white/90 px-4 backdrop-blur sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu size={22} />
        </button>

        {canSearch ? (
          <form
            onSubmit={handleSearch}
            className="hidden items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 transition focus-within:border-cyan-500 focus-within:bg-white md:flex"
            role="search"
          >
            <Search size={17} className="text-slate-400" />
            <input
              ref={searchRef}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              type="search"
              placeholder="Search patients…"
              aria-label="Search patients"
              className="w-56 bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
            />
            <kbd className="rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] text-slate-400">
              /
            </kbd>
          </form>
        ) : (
          <p className="truncate text-sm font-semibold text-slate-700">
            {roleLabels[role]} workspace
          </p>
        )}
      </div>

      <div className="flex items-center gap-1.5 sm:gap-3">
        {notificationsHref && (
          <Link
            href={notificationsHref}
            aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`}
            className="relative rounded-xl p-2.5 text-slate-500 transition hover:bg-slate-100"
          >
            <Bell size={20} />
            {unread > 0 && !isSuper && (
              <span className="absolute right-1 top-1 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                {unread}
              </span>
            )}
          </Link>
        )}

        <div className="hidden h-8 w-px bg-slate-200 sm:block" />

        <div className="relative">
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              setMenuOpen((open) => !open);
            }}
            className="flex items-center gap-3 rounded-xl p-1.5 transition hover:bg-slate-50"
            aria-haspopup="menu"
            aria-expanded={menuOpen}
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-cyan-100 text-sm font-bold text-cyan-800">
              {initialsOf(fullName)}
            </span>
            <span className="hidden text-left sm:block">
              <span className="block max-w-36 truncate text-sm font-semibold text-slate-800">
                {fullName}
              </span>
              <span className="block text-xs text-slate-500">{roleLabels[role]}</span>
            </span>
          </button>

          {menuOpen && (
            <div
              role="menu"
              className="absolute right-0 mt-2 w-52 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-xl"
            >
              <Link
                href={settingsHref}
                role="menuitem"
                className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50"
              >
                <Settings size={16} /> Settings
              </Link>
              <button
                type="button"
                role="menuitem"
                onClick={onLogout}
                className="flex w-full items-center gap-2.5 px-4 py-2.5 text-sm text-rose-600 hover:bg-rose-50"
              >
                <LogOut size={16} /> Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
