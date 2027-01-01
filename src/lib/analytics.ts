import { dayOffset } from "@/lib/format";
import type { Row } from "@/lib/store";

const num = (v: unknown) => Number(v) || 0;

export function countBy(rows: Row[], key: string) {
  const map = new Map<string, number>();
  rows.forEach((row) => {
    const k = String(row[key] ?? "Unknown") || "Unknown";
    map.set(k, (map.get(k) ?? 0) + 1);
  });
  return Array.from(map, ([label, value]) => ({ label, value })).sort(
    (a, b) => b.value - a.value
  );
}

/** Appointments per day for the last N days (cancelled ones excluded). */
export function appointmentsPerDay(appointments: Row[], days = 7) {
  return Array.from({ length: days }, (_, i) => {
    const date = dayOffset(i - (days - 1));
    const d = new Date(`${date}T00:00:00`);
    return {
      label: d.toLocaleDateString("en-IN", { weekday: "short" }),
      value: appointments.filter((a) => a.date === date && a.status !== "Cancelled").length,
    };
  });
}

/** Collected revenue per month for the last N months. */
export function monthlyRevenue(invoices: Row[], months = 6) {
  const now = new Date();
  return Array.from({ length: months }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (months - 1 - i), 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    return {
      label: d.toLocaleDateString("en-IN", { month: "short" }),
      value: invoices
        .filter((inv) => inv.status === "Paid" && String(inv.date).startsWith(key))
        .reduce((sum, inv) => sum + num(inv.amount), 0),
    };
  });
}

/** Bed occupancy grouped by ward. */
export function wardOccupancy(beds: Row[]) {
  const wards = new Map<string, { total: number; occupied: number }>();
  beds.forEach((bed) => {
    const w = String(bed.ward);
    const entry = wards.get(w) ?? { total: 0, occupied: 0 };
    entry.total++;
    if (bed.status === "Occupied") entry.occupied++;
    wards.set(w, entry);
  });
  return Array.from(wards, ([name, v]) => ({
    name,
    ...v,
    percent: v.total ? Math.round((v.occupied / v.total) * 100) : 0,
  }));
}

export function fmtTime(time: unknown): string {
  const [h, m] = String(time ?? "").split(":").map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return String(time ?? "");
  const suffix = h >= 12 ? "PM" : "AM";
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${suffix}`;
}
