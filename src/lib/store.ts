"use client";

import { useSyncExternalStore } from "react";
import { seedFor } from "@/lib/seed";

export type Row = {
  id: string;
  code?: string;
  [key: string]: string | number | boolean | undefined;
};

export const COLLECTIONS = [
  "patients", "staff", "departments", "appointments", "beds", "medicines",
  "labOrders", "invoices", "claims", "prescriptions", "records", "vitals",
  "medNotes", "schedules", "notifications", "activity",
] as const;

export type CollectionName = (typeof COLLECTIONS)[number];

const PREFIX = "medcore_data_v2:";

/** Auto-generated human-readable codes (MC-1013, INV-2016 …) */
const CODES: Partial<Record<CollectionName, { prefix: string; base: number }>> = {
  patients: { prefix: "MC-", base: 1000 },
  invoices: { prefix: "INV-", base: 2000 },
  appointments: { prefix: "APT-", base: 3000 },
  prescriptions: { prefix: "RX-", base: 4000 },
  labOrders: { prefix: "LAB-", base: 5000 },
  records: { prefix: "REC-", base: 6000 },
  claims: { prefix: "CLM-", base: 7000 },
};

const EMPTY: Row[] = [];
const cache = new Map<CollectionName, Row[]>();
const listeners = new Set<() => void>();
let storageHooked = false;

function emit() {
  listeners.forEach((listener) => listener());
}

function read(name: CollectionName): Row[] {
  const cached = cache.get(name);
  if (cached) return cached;

  let rows: Row[];
  try {
    const raw = localStorage.getItem(PREFIX + name);
    if (raw) {
      rows = JSON.parse(raw) as Row[];
    } else {
      rows = seedFor(name);
      localStorage.setItem(PREFIX + name, JSON.stringify(rows));
    }
  } catch {
    rows = seedFor(name);
  }
  cache.set(name, rows);
  return rows;
}

function commit(name: CollectionName, rows: Row[]) {
  cache.set(name, rows);
  try {
    localStorage.setItem(PREFIX + name, JSON.stringify(rows));
  } catch {
    /* storage full or unavailable — keep in-memory state */
  }
  emit();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!storageHooked && typeof window !== "undefined") {
    storageHooked = true;
    window.addEventListener("storage", (event) => {
      if (event.key?.startsWith(PREFIX)) {
        cache.delete(event.key.slice(PREFIX.length) as CollectionName);
        emit();
      }
    });
  }
  return () => {
    listeners.delete(listener);
  };
}

/** Reactive hook returning all rows of a collection. */
export function useCollection(name: CollectionName): Row[] {
  return useSyncExternalStore(
    subscribe,
    () => read(name),
    () => EMPTY,
  );
}

function nextCode(name: CollectionName, rows: Row[]): string | undefined {
  const config = CODES[name];
  if (!config) return undefined;
  const max = rows.reduce((highest, row) => {
    const n = Number(String(row.code ?? "").replace(/\D/g, ""));
    return Number.isFinite(n) && n > highest ? n : highest;
  }, config.base);
  return `${config.prefix}${max + 1}`;
}

export const db = {
  all: read,

  insert(name: CollectionName, data: Omit<Row, "id">): Row {
    const rows = read(name);
    const row: Row = {
      ...data,
      id: `${name.slice(0, 3)}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
    };
    const code = nextCode(name, rows);
    if (code && !row.code) row.code = code;
    commit(name, [row, ...rows]);
    return row;
  },

  update(name: CollectionName, id: string, patch: Partial<Row>) {
    commit(
      name,
      read(name).map((row) => (row.id === id ? { ...row, ...patch, id } : row)),
    );
  },

  remove(name: CollectionName, id: string) {
    commit(name, read(name).filter((row) => row.id !== id));
  },

  /** Restore every collection to the original demo data. */
  resetAll() {
    COLLECTIONS.forEach((name) => {
      commit(name, seedFor(name));
    });
  },
};

/** Append an entry to the audit log (capped at 200 entries). */
export function logActivity(actor: string, action: string, detail = "") {
  const rows = read("activity");
  const entry: Row = {
    id: `act_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`,
    actor,
    action,
    detail,
    time: new Date().toISOString(),
  };
  commit("activity", [entry, ...rows].slice(0, 200));
}

export function pushNotification(
  title: string,
  message: string,
  type: "info" | "success" | "warning" | "alert" = "info",
) {
  db.insert("notifications", {
    title,
    message,
    type,
    time: new Date().toISOString(),
    read: false,
  });
}
