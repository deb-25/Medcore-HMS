"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import {
  ArrowDown, ArrowUp, ChevronLeft, ChevronRight, Download, Pencil, Plus,
  Search, Trash2, SearchX,
} from "lucide-react";

import DashboardHeader from "@/components/dashboard/dashboard-header";
import AccessRequests from "@/components/dashboard/access-requests";
import Modal from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";
import { Badge, Button, EmptyState, Panel, StatCard, inputClass } from "@/components/ui/ui";
import { useAuth } from "@/context/auth-context";
import {
  permsFor, type ColumnDef, type FieldDef, type ModuleDef, type QuickAction,
} from "@/config/modules";
import { formatDate, formatMoney, todayString } from "@/lib/format";
import { db, logActivity, pushNotification, useCollection, type Row } from "@/lib/store";

const PAGE_SIZE = 10;

const hideClass = { md: "hidden md:table-cell", lg: "hidden lg:table-cell" } as const;

function cellValue(row: Row, col: ColumnDef) {
  return col.computed ? col.computed(row) : row[col.key];
}

function optionsFor(field: FieldDef, current: string): string[] {
  let list = field.options ?? [];
  if (field.optionsFrom) {
    const { collection, key, where } = field.optionsFrom;
    list = Array.from(
      new Set(
        db
          .all(collection)
          .filter((row) => !where || where(row))
          .map((row) => String(row[key] ?? ""))
          .filter(Boolean)
      )
    ).sort();
  }
  return current && !list.includes(current) ? [current, ...list] : list;
}

function renderCell(row: Row, col: ColumnDef) {
  const value = cellValue(row, col);
  const empty = value === undefined || value === null || value === "";
  if (empty) return <span className="text-slate-300">—</span>;

  switch (col.kind) {
    case "badge":
      return <Badge>{String(value)}</Badge>;
    case "money":
      return formatMoney(value);
    case "date":
      return formatDate(value);
    case "bold":
      return <span className="font-semibold text-slate-800">{String(value)}</span>;
    default:
      return String(value);
  }
}

function toCsv(rows: Row[], columns: ColumnDef[]) {
  const escape = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const header = columns.map((c) => escape(c.label)).join(",");
  const lines = rows.map((r) => columns.map((c) => escape(cellValue(r, c))).join(","));
  return [header, ...lines].join("\n");
}

export default function ResourcePage({ def }: { def: ModuleDef }) {
  const { user } = useAuth();
  const toast = useToast();
  const searchParams = useSearchParams();
  const allRows = useCollection(def.collection);

  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const [filter, setFilter] = useState("All");
  const [sort, setSort] = useState(def.sort ?? null);
  const [page, setPage] = useState(1);

  const [editing, setEditing] = useState<Row | "new" | null>(null);
  const [values, setValues] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState<Row | null>(null);

  useEffect(() => {
    setQuery(searchParams.get("q") ?? "");
    setPage(1);
  }, [searchParams]);

  const role = user?.role ?? "patient";
  const viewer = useMemo(() => ({ role, name: user?.fullName ?? "" }), [role, user?.fullName]);
  const perms = permsFor(def, role);
  const canCreate = perms.includes("create") && def.fields.length > 0;
  const canEdit = perms.includes("edit") && def.fields.length > 0;
  const canDelete = perms.includes("delete");
  const canAct = perms.includes("actions");

  const statusOf = def.statusOf;
  const actions = (def.actions ?? []).filter(
    (a) => canAct && (!a.roles || a.roles.includes(role))
  );

  /* --- derive rows --- */
  const scoped = useMemo(() => {
    const me = viewer.name.trim().toLowerCase();
    return allRows.filter((row) => {
      if (def.where && !def.where(row, viewer)) return false;
      if (def.patientField && role === "patient") {
        return String(row[def.patientField] ?? "").trim().toLowerCase() === me;
      }
      return true;
    });
  }, [allRows, def, viewer, role]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let rows = scoped;
    if (q) {
      rows = rows.filter((row) =>
        def.searchKeys.some((key) => String(row[key] ?? "").toLowerCase().includes(q))
      );
    }
    if (filter !== "All" && statusOf) {
      rows = rows.filter((row) => statusOf(row) === filter);
    }
    if (sort) {
      const col = def.columns.find((c) => c.key === sort.key);
      const get = (r: Row) => (col ? cellValue(r, col) : r[sort.key]);
      rows = [...rows].sort((a, b) => {
        const av = get(a) ?? "";
        const bv = get(b) ?? "";
        const cmp =
          typeof av === "number" && typeof bv === "number"
            ? av - bv
            : String(av).localeCompare(String(bv), undefined, { numeric: true });
        return sort.dir === "asc" ? cmp : -cmp;
      });
    }
    return rows;
  }, [scoped, query, filter, sort, def, statusOf]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const visible = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const stats = def.stats?.(scoped);

  /* --- form handling --- */
  const formFields = def.fields.filter((f) => !f.hideFor?.includes(role));

  function openCreate() {
    const initial: Record<string, string> = {};
    for (const f of def.fields) {
      if (f.defaultValue !== undefined) initial[f.key] = String(f.defaultValue);
    }
    Object.entries(def.createDefaults?.(viewer) ?? {}).forEach(([k, v]) => {
      initial[k] = String(v ?? "");
    });
    setValues(initial);
    setError("");
    setEditing("new");
  }

  function openEdit(row: Row) {
    const initial: Record<string, string> = {};
    for (const f of def.fields) initial[f.key] = String(row[f.key] ?? "");
    setValues(initial);
    setError("");
    setEditing(row);
  }

  function summaryOf(data: Record<string, unknown>) {
    return String(data[def.searchKeys[0]] ?? data[def.searchKeys[1]] ?? "");
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    for (const field of formFields) {
      const raw = (values[field.key] ?? "").trim();
      if (field.required && !raw) {
        setError(`${field.label} is required.`);
        return;
      }
      if (field.type === "number" && raw && !Number.isFinite(Number(raw))) {
        setError(`${field.label} must be a number.`);
        return;
      }
      if (field.type === "number" && raw && Number(raw) < 0) {
        setError(`${field.label} cannot be negative.`);
        return;
      }
      if (field.type === "email" && raw && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw)) {
        setError("Please enter a valid email address.");
        return;
      }
    }

    const data: Record<string, string | number> = {};
    for (const [key, raw] of Object.entries(values)) {
      const field = def.fields.find((f) => f.key === key);
      if (!field || field.hideFor?.includes(role)) {
        if (def.createDefaults?.(viewer)[key] !== undefined) data[key] = raw;
        continue;
      }
      data[key] = field.type === "number" && raw.trim() !== "" ? Number(raw) : raw.trim();
    }

    if (editing === "new") {
      db.insert(def.collection, { ...(def.createDefaults?.(viewer) ?? {}), ...data } as Omit<Row, "id">);
      logActivity(viewer.name, `${def.singular} created`, summaryOf(data));
      if (def.collection === "appointments" && role === "patient") {
        pushNotification("New appointment request", `${viewer.name} requested an appointment with ${data.doctor}.`, "info");
      }
      toast(`${def.singular} added successfully`);
    } else if (editing) {
      db.update(def.collection, editing.id, data);
      logActivity(viewer.name, `${def.singular} updated`, summaryOf(data));
      toast(`${def.singular} updated`);
    }
    setEditing(null);
  }

  function confirmDelete() {
    if (!deleting) return;
    db.remove(def.collection, deleting.id);
    logActivity(viewer.name, `${def.singular} deleted`, summaryOf(deleting));
    toast(`${def.singular} deleted`, "info");
    setDeleting(null);
  }

  function runAction(action: QuickAction, row: Row) {
    db.update(def.collection, row.id, action.patch(row));
    action.after?.(row);
    logActivity(viewer.name, `${def.singular}: ${action.label}`, summaryOf(row));
    toast(action.message);
  }

  function exportCsv() {
    const blob = new Blob([toCsv(filtered, def.columns)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `medcore-${def.collection}-${todayString()}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast(`Exported ${filtered.length} rows`);
  }

  function toggleSort(key: string) {
    setSort((current) =>
      current?.key === key
        ? { key, dir: current.dir === "asc" ? "desc" : "asc" }
        : { key, dir: "asc" }
    );
  }

  /* --- status pills --- */
  const pills = def.statusOptions && statusOf ? ["All", ...def.statusOptions] : [];
  const counts = useMemo(() => {
    const map: Record<string, number> = { All: scoped.length };
    if (statusOf) scoped.forEach((r) => (map[statusOf(r)] = (map[statusOf(r)] ?? 0) + 1));
    return map;
  }, [scoped, statusOf]);

  const showActions = actions.length > 0 || canEdit || canDelete;

  return (
    <>
      <DashboardHeader
        title={def.title}
        description={def.description}
        section={def.title}
        actions={
          <>
            <Button variant="secondary" onClick={exportCsv} disabled={filtered.length === 0}>
              <Download size={16} /> Export
            </Button>
            {canCreate && (
              <Button onClick={openCreate}>
                <Plus size={16} /> {role === "patient" && def.collection === "appointments" ? "Book appointment" : `Add ${def.singular.toLowerCase()}`}
              </Button>
            )}
          </>
        }
      />

      {def.accessRequests && role === "hospital_admin" && <AccessRequests />}

      {stats && (
        <div className="mb-6 grid grid-cols-2 gap-4 xl:grid-cols-4">
          {stats.map((stat) => (
            <StatCard key={stat.title} {...stat} />
          ))}
        </div>
      )}

      <Panel flush className="overflow-hidden">
        {/* toolbar */}
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-xs">
            <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => { setQuery(e.target.value); setPage(1); }}
              placeholder={`Search ${def.title.toLowerCase()}…`}
              aria-label={`Search ${def.title}`}
              className={`${inputClass} pl-10`}
            />
          </div>

          {pills.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {pills.map((pill) => (
                <button
                  key={pill}
                  type="button"
                  onClick={() => { setFilter(pill); setPage(1); }}
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                    filter === pill
                      ? "bg-cyan-600 text-white shadow-sm"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {pill}
                  <span className={`ml-1.5 ${filter === pill ? "text-cyan-100" : "text-slate-400"}`}>
                    {counts[pill] ?? 0}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* table */}
        {filtered.length === 0 ? (
          <EmptyState
            icon={scoped.length === 0 ? def.icon : SearchX}
            title={scoped.length === 0 ? `No ${def.title.toLowerCase()} yet` : "No matching results"}
            description={
              scoped.length === 0
                ? def.emptyHint ?? (canCreate ? `Get started by adding your first ${def.singular.toLowerCase()}.` : "Nothing to show here right now.")
                : "Try a different search term or clear the filters."
            }
            action={
              scoped.length === 0 && canCreate ? (
                <Button onClick={openCreate}><Plus size={16} /> Add {def.singular.toLowerCase()}</Button>
              ) : scoped.length > 0 ? (
                <Button variant="secondary" onClick={() => { setQuery(""); setFilter("All"); }}>Clear filters</Button>
              ) : undefined
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 text-[11px] uppercase tracking-wide text-slate-400">
                <tr>
                  {def.columns.map((col) => (
                    <th
                      key={col.key}
                      scope="col"
                      className={`px-5 py-3 font-semibold ${col.hideBelow ? hideClass[col.hideBelow] : ""}`}
                      aria-sort={sort?.key === col.key ? (sort.dir === "asc" ? "ascending" : "descending") : "none"}
                    >
                      <button type="button" onClick={() => toggleSort(col.key)} className="inline-flex items-center gap-1 uppercase tracking-wide hover:text-slate-700">
                        {col.label}
                        {sort?.key === col.key && (sort.dir === "asc" ? <ArrowUp size={12} /> : <ArrowDown size={12} />)}
                      </button>
                    </th>
                  ))}
                  {showActions && <th className="px-5 py-3 text-right font-semibold">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visible.map((row) => {
                  const rowActions = actions.filter((a) => a.when(row));
                  return (
                    <tr key={row.id} className="text-sm text-slate-600 transition hover:bg-slate-50/70">
                      {def.columns.map((col) => (
                        <td
                          key={col.key}
                          className={`whitespace-nowrap px-5 py-3.5 ${col.kind === "number" ? "tabular-nums" : ""} ${col.hideBelow ? hideClass[col.hideBelow] : ""}`}
                        >
                          {renderCell(row, col)}
                        </td>
                      ))}
                      {showActions && (
                        <td className="whitespace-nowrap px-5 py-3.5">
                          <div className="flex items-center justify-end gap-1.5">
                            {rowActions.map((action) => (
                              <Button
                                key={action.label}
                                size="sm"
                                variant={action.tone === "danger" ? "secondary" : "primary"}
                                className={action.tone === "danger" ? "!text-rose-600 hover:!bg-rose-50" : ""}
                                onClick={() => runAction(action, row)}
                              >
                                {action.label}
                              </Button>
                            ))}
                            {canEdit && (
                              <button type="button" onClick={() => openEdit(row)} aria-label="Edit" title="Edit" className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700">
                                <Pencil size={16} />
                              </button>
                            )}
                            {canDelete && (
                              <button type="button" onClick={() => setDeleting(row)} aria-label="Delete" title="Delete" className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600">
                                <Trash2 size={16} />
                              </button>
                            )}
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* footer */}
        {filtered.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-3 text-xs text-slate-500">
            <span>
              Showing {(currentPage - 1) * PAGE_SIZE + 1}–{Math.min(currentPage * PAGE_SIZE, filtered.length)} of {filtered.length}
            </span>
            <div className="flex items-center gap-2">
              <Button size="sm" variant="secondary" disabled={currentPage <= 1} onClick={() => setPage(currentPage - 1)} aria-label="Previous page">
                <ChevronLeft size={15} />
              </Button>
              <span className="font-medium text-slate-600">Page {currentPage} of {pageCount}</span>
              <Button size="sm" variant="secondary" disabled={currentPage >= pageCount} onClick={() => setPage(currentPage + 1)} aria-label="Next page">
                <ChevronRight size={15} />
              </Button>
            </div>
          </div>
        )}
      </Panel>

      {/* create / edit modal */}
      <Modal
        open={editing !== null}
        onClose={() => setEditing(null)}
        title={editing === "new" ? `Add ${def.singular.toLowerCase()}` : `Edit ${def.singular.toLowerCase()}`}
        description={editing === "new" ? "Fill in the details below." : "Update the details and save."}
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditing(null)}>Cancel</Button>
            <Button type="submit" form="resource-form">
              {editing === "new" ? "Add" : "Save changes"}
            </Button>
          </>
        }
      >
        <form id="resource-form" onSubmit={handleSubmit} noValidate className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {formFields.map((field) => {
            const value = values[field.key] ?? "";
            const id = `field-${field.key}`;
            return (
              <div key={field.key} className={field.full || field.type === "textarea" ? "sm:col-span-2" : ""}>
                <label htmlFor={id} className="mb-1.5 block text-xs font-semibold text-slate-600">
                  {field.label}
                  {field.required && <span className="text-rose-500"> *</span>}
                </label>
                {field.type === "select" ? (
                  <select
                    id={id}
                    value={value}
                    onChange={(e) => setValues({ ...values, [field.key]: e.target.value })}
                    className={inputClass}
                  >
                    <option value="">{field.required ? "Select…" : "— None —"}</option>
                    {optionsFor(field, value).map((option) => (
                      <option key={option} value={option}>{option}</option>
                    ))}
                  </select>
                ) : field.type === "textarea" ? (
                  <textarea
                    id={id}
                    rows={3}
                    value={value}
                    placeholder={field.placeholder}
                    onChange={(e) => setValues({ ...values, [field.key]: e.target.value })}
                    className={inputClass}
                  />
                ) : (
                  <input
                    id={id}
                    type={field.type ?? "text"}
                    step={field.type === "number" ? "any" : undefined}
                    value={value}
                    placeholder={field.placeholder}
                    onChange={(e) => setValues({ ...values, [field.key]: e.target.value })}
                    className={inputClass}
                  />
                )}
              </div>
            );
          })}
          {error && (
            <p role="alert" className="rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 sm:col-span-2">
              {error}
            </p>
          )}
        </form>
      </Modal>

      {/* delete confirmation */}
      <Modal
        open={deleting !== null}
        onClose={() => setDeleting(null)}
        title={`Delete ${def.singular.toLowerCase()}?`}
        description="This action cannot be undone."
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleting(null)}>Keep it</Button>
            <Button variant="danger" onClick={confirmDelete}><Trash2 size={16} /> Delete</Button>
          </>
        }
      >
        <p className="text-sm text-slate-600">
          You are about to permanently remove{" "}
          <strong className="text-slate-900">
            {deleting ? String(deleting[def.searchKeys[0]] ?? deleting.code ?? "this entry") : ""}
          </strong>.
        </p>
      </Modal>
    </>
  );
}
