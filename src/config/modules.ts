import {
  Users, Stethoscope, Building2, CalendarDays, Bed, Pill, FlaskConical,
  Receipt, ShieldCheck, FileText, ClipboardList, Activity, Wallet,
  IndianRupee, CheckCircle2, Clock3, AlertTriangle, PackageX, HeartPulse,
  type LucideIcon,
} from "lucide-react";

import type { Role } from "@/constants/navigation";
import { db, type CollectionName, type Row } from "@/lib/store";
import { formatCompactMoney, todayString } from "@/lib/format";

export type FieldType =
  | "text" | "email" | "tel" | "number" | "date" | "time" | "select" | "textarea";

export interface FieldDef {
  key: string;
  label: string;
  type?: FieldType;
  options?: string[];
  /** Populate a select from another collection */
  optionsFrom?: { collection: CollectionName; key: string; where?: (row: Row) => boolean };
  required?: boolean;
  placeholder?: string;
  defaultValue?: string | number;
  full?: boolean;
  hideFor?: Role[];
}

export interface ColumnDef {
  key: string;
  label: string;
  kind?: "text" | "bold" | "badge" | "money" | "date" | "datetime" | "number" | "stock";
  /** Derived value (used instead of row[key]) */
  computed?: (row: Row) => string | number;
  hideBelow?: "md" | "lg";
}

export type Perm = "create" | "edit" | "delete" | "actions";

export interface QuickAction {
  label: string;
  when: (row: Row) => boolean;
  patch: (row: Row) => Partial<Row>;
  roles?: Role[];
  tone?: "primary" | "danger" | "neutral";
  message: string;
  after?: (row: Row) => void;
}

export interface StatDef {
  title: string;
  value: string | number;
  icon: LucideIcon;
  tone?: "cyan" | "emerald" | "violet" | "amber" | "rose" | "blue";
  hint?: string;
}

export interface Viewer {
  role: Role;
  name: string;
}

export interface ModuleDef {
  collection: CollectionName;
  title: string;
  singular: string;
  description: string;
  icon: LucideIcon;
  fields: FieldDef[];
  columns: ColumnDef[];
  searchKeys: string[];
  /** Field/derived value used for status pills + filter */
  statusOf?: (row: Row) => string;
  statusOptions?: string[];
  sort?: { key: string; dir: "asc" | "desc" };
  where?: (row: Row, viewer: Viewer) => boolean;
  patientField?: string;
  createDefaults?: (viewer: Viewer) => Partial<Row>;
  perms: Partial<Record<Role, Perm[]>>;
  actions?: QuickAction[];
  stats?: (rows: Row[]) => StatDef[];
  /** Renders the staff access-request panel above the table */
  accessRequests?: boolean;
  emptyHint?: string;
}

const ALL: Perm[] = ["create", "edit", "delete", "actions"];
const num = (v: unknown) => Number(v) || 0;

/* ---------- shared helpers ---------- */

export const stockLevel = (row: Row): string => {
  const stock = num(row.stock);
  const reorder = num(row.reorderLevel);
  if (stock <= 0) return "Out of Stock";
  if (stock <= reorder * 0.25) return "Critical";
  if (stock <= reorder) return "Low";
  return "OK";
};

export const vitalsFlag = (row: Row): string => {
  const systolic = parseInt(String(row.bp).split("/")[0], 10) || 0;
  const concerning =
    num(row.spo2) < 95 || num(row.pulse) > 100 || num(row.temperature) >= 100.4 || systolic >= 140;
  return concerning ? "Review" : "Normal";
};

const patientOptions = { collection: "patients" as const, key: "name" };
const doctorOptions = {
  collection: "staff" as const,
  key: "name",
  where: (r: Row) => r.role === "Doctor",
};

const PATIENT_FIELD: FieldDef = {
  key: "patient", label: "Patient", type: "select", required: true,
  optionsFrom: patientOptions, hideFor: ["patient"],
};

/* ---------- module definitions ---------- */

export const MODULES: Record<string, ModuleDef> = {
  patients: {
    collection: "patients",
    title: "Patients",
    singular: "Patient",
    description: "Register patients, track admissions and keep demographics up to date.",
    icon: Users,
    fields: [
      { key: "name", label: "Full name", required: true, full: true },
      { key: "age", label: "Age", type: "number", required: true },
      { key: "gender", label: "Gender", type: "select", options: ["Male", "Female", "Other"], required: true },
      { key: "phone", label: "Phone", type: "tel", required: true },
      { key: "bloodGroup", label: "Blood group", type: "select", options: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"] },
      { key: "city", label: "City / area" },
      { key: "status", label: "Status", type: "select", options: ["Outpatient", "Admitted", "Discharged"], defaultValue: "Outpatient" },
      { key: "condition", label: "Primary condition", full: true },
      { key: "lastVisit", label: "Last visit", type: "date" },
    ],
    columns: [
      { key: "code", label: "ID", kind: "bold" },
      { key: "name", label: "Patient", kind: "bold" },
      { key: "age", label: "Age", kind: "number", hideBelow: "md" },
      { key: "gender", label: "Gender", hideBelow: "lg" },
      { key: "phone", label: "Phone", hideBelow: "md" },
      { key: "bloodGroup", label: "Blood" },
      { key: "condition", label: "Condition", hideBelow: "lg" },
      { key: "status", label: "Status", kind: "badge" },
      { key: "lastVisit", label: "Last visit", kind: "date", hideBelow: "lg" },
    ],
    searchKeys: ["name", "code", "phone", "city", "condition"],
    statusOf: (r) => String(r.status),
    statusOptions: ["Outpatient", "Admitted", "Discharged"],
    sort: { key: "code", dir: "desc" },
    perms: {
      hospital_admin: ALL,
      receptionist: ["create", "edit"],
      doctor: ["create", "edit"],
      nurse: ["edit"],
    },
    stats: (rows) => [
      { title: "Total patients", value: rows.length, icon: Users, tone: "cyan" },
      { title: "Admitted", value: rows.filter((r) => r.status === "Admitted").length, icon: Bed, tone: "violet" },
      { title: "Outpatients", value: rows.filter((r) => r.status === "Outpatient").length, icon: Activity, tone: "blue" },
      { title: "Discharged", value: rows.filter((r) => r.status === "Discharged").length, icon: CheckCircle2, tone: "emerald" },
    ],
  },

  staff: {
    collection: "staff",
    title: "Doctors & Staff",
    singular: "Staff member",
    description: "Manage your clinical and administrative team, and approve access requests.",
    icon: Stethoscope,
    accessRequests: true,
    fields: [
      { key: "name", label: "Full name", required: true, full: true },
      { key: "role", label: "Role", type: "select", required: true, options: ["Doctor", "Nurse", "Receptionist", "Lab Technician", "Pharmacist", "Accountant"] },
      { key: "department", label: "Department", type: "select", optionsFrom: { collection: "departments", key: "name" } },
      { key: "title", label: "Designation" },
      { key: "phone", label: "Phone", type: "tel" },
      { key: "email", label: "Email", type: "email", full: true },
      { key: "status", label: "Status", type: "select", options: ["Active", "On Leave"], defaultValue: "Active" },
      { key: "joined", label: "Joined on", type: "date", defaultValue: todayString() },
    ],
    columns: [
      { key: "name", label: "Name", kind: "bold" },
      { key: "role", label: "Role" },
      { key: "department", label: "Department", hideBelow: "md" },
      { key: "title", label: "Designation", hideBelow: "lg" },
      { key: "phone", label: "Phone", hideBelow: "lg" },
      { key: "status", label: "Status", kind: "badge" },
      { key: "joined", label: "Joined", kind: "date", hideBelow: "lg" },
    ],
    searchKeys: ["name", "role", "department", "email"],
    statusOf: (r) => String(r.role),
    statusOptions: ["Doctor", "Nurse", "Receptionist", "Lab Technician", "Pharmacist", "Accountant"],
    sort: { key: "name", dir: "asc" },
    perms: { hospital_admin: ALL },
    stats: (rows) => [
      { title: "Team members", value: rows.length, icon: Users, tone: "cyan" },
      { title: "Doctors", value: rows.filter((r) => r.role === "Doctor").length, icon: Stethoscope, tone: "violet" },
      { title: "Nursing staff", value: rows.filter((r) => r.role === "Nurse").length, icon: HeartPulse, tone: "emerald" },
      { title: "On leave", value: rows.filter((r) => r.status === "On Leave").length, icon: Clock3, tone: "amber" },
    ],
  },

  doctors: {
    collection: "staff",
    title: "Doctors",
    singular: "Doctor",
    description: "Find the right doctor and check availability before booking.",
    icon: Stethoscope,
    fields: [],
    columns: [
      { key: "name", label: "Doctor", kind: "bold" },
      { key: "department", label: "Department" },
      { key: "title", label: "Speciality", hideBelow: "md" },
      { key: "phone", label: "Phone", hideBelow: "md" },
      { key: "status", label: "Availability", kind: "badge" },
    ],
    searchKeys: ["name", "department", "title"],
    where: (r) => r.role === "Doctor",
    sort: { key: "name", dir: "asc" },
    perms: {},
  },

  departments: {
    collection: "departments",
    title: "Departments",
    singular: "Department",
    description: "Organise clinical and support departments and their capacity.",
    icon: Building2,
    fields: [
      { key: "name", label: "Department name", required: true, full: true },
      { key: "head", label: "Head of department" },
      { key: "floor", label: "Floor / location" },
      { key: "beds", label: "Beds", type: "number", defaultValue: 0 },
      { key: "staffCount", label: "Staff count", type: "number", defaultValue: 0 },
      { key: "phone", label: "Extension / phone", type: "tel" },
      { key: "status", label: "Status", type: "select", options: ["Active", "Inactive"], defaultValue: "Active" },
    ],
    columns: [
      { key: "name", label: "Department", kind: "bold" },
      { key: "head", label: "Head", hideBelow: "md" },
      { key: "floor", label: "Location", hideBelow: "lg" },
      { key: "beds", label: "Beds", kind: "number" },
      { key: "staffCount", label: "Staff", kind: "number", hideBelow: "md" },
      { key: "phone", label: "Phone", hideBelow: "lg" },
      { key: "status", label: "Status", kind: "badge" },
    ],
    searchKeys: ["name", "head", "floor"],
    sort: { key: "name", dir: "asc" },
    perms: { hospital_admin: ALL },
  },

  appointments: {
    collection: "appointments",
    title: "Appointments",
    singular: "Appointment",
    description: "Schedule, confirm and track patient visits.",
    icon: CalendarDays,
    patientField: "patient",
    fields: [
      PATIENT_FIELD,
      { key: "doctor", label: "Doctor", type: "select", required: true, optionsFrom: doctorOptions },
      { key: "department", label: "Department", type: "select", optionsFrom: { collection: "departments", key: "name" } },
      { key: "date", label: "Date", type: "date", required: true, defaultValue: todayString() },
      { key: "time", label: "Time", type: "time", required: true, defaultValue: "10:00" },
      { key: "type", label: "Visit type", type: "select", options: ["Consultation", "Follow-up", "Checkup", "Emergency"], defaultValue: "Consultation" },
      { key: "status", label: "Status", type: "select", options: ["Pending", "Confirmed", "In Progress", "Completed", "Cancelled"], defaultValue: "Pending", hideFor: ["patient"] },
      { key: "notes", label: "Notes / reason for visit", type: "textarea", full: true },
    ],
    columns: [
      { key: "code", label: "ID", kind: "bold", hideBelow: "lg" },
      { key: "patient", label: "Patient", kind: "bold" },
      { key: "doctor", label: "Doctor", hideBelow: "md" },
      { key: "department", label: "Department", hideBelow: "lg" },
      { key: "date", label: "Date", kind: "date" },
      { key: "time", label: "Time" },
      { key: "type", label: "Type", hideBelow: "lg" },
      { key: "status", label: "Status", kind: "badge" },
    ],
    searchKeys: ["patient", "doctor", "department", "code"],
    statusOf: (r) => String(r.status),
    statusOptions: ["Pending", "Confirmed", "In Progress", "Completed", "Cancelled"],
    sort: { key: "date", dir: "desc" },
    createDefaults: (v) => (v.role === "patient" ? { patient: v.name, status: "Pending" } : {}),
    perms: {
      hospital_admin: ALL,
      receptionist: ["create", "edit", "actions"],
      doctor: ["create", "edit", "actions"],
      patient: ["create", "actions"],
    },
    actions: [
      { label: "Confirm", when: (r) => r.status === "Pending", patch: () => ({ status: "Confirmed" }), roles: ["hospital_admin", "receptionist", "doctor"], message: "Appointment confirmed" },
      { label: "Start", when: (r) => r.status === "Confirmed", patch: () => ({ status: "In Progress" }), roles: ["hospital_admin", "doctor"], message: "Consultation started" },
      { label: "Complete", when: (r) => r.status === "In Progress", patch: () => ({ status: "Completed" }), roles: ["hospital_admin", "doctor"], message: "Appointment completed" },
      { label: "Cancel", when: (r) => r.status === "Pending" || r.status === "Confirmed", patch: () => ({ status: "Cancelled" }), tone: "danger", message: "Appointment cancelled" },
    ],
    stats: (rows) => {
      const today = todayString();
      return [
        { title: "Today", value: rows.filter((r) => r.date === today).length, icon: CalendarDays, tone: "cyan" },
        { title: "Pending", value: rows.filter((r) => r.status === "Pending").length, icon: Clock3, tone: "amber" },
        { title: "Completed", value: rows.filter((r) => r.status === "Completed").length, icon: CheckCircle2, tone: "emerald" },
        { title: "Cancelled", value: rows.filter((r) => r.status === "Cancelled").length, icon: AlertTriangle, tone: "rose" },
      ];
    },
  },

  beds: {
    collection: "beds",
    title: "Beds & Wards",
    singular: "Bed",
    description: "Monitor bed availability and manage admissions across wards.",
    icon: Bed,
    fields: [
      { key: "bedNo", label: "Bed number", required: true },
      { key: "ward", label: "Ward", required: true },
      { key: "type", label: "Bed type", type: "select", options: ["General", "Semi-Private", "Private", "ICU"], defaultValue: "General" },
      { key: "status", label: "Status", type: "select", options: ["Available", "Occupied", "Cleaning", "Maintenance"], defaultValue: "Available" },
      { key: "patient", label: "Patient (if occupied)", type: "select", optionsFrom: patientOptions, full: true },
      { key: "since", label: "Admitted since", type: "date" },
      { key: "rate", label: "Daily rate (₹)", type: "number", defaultValue: 2200 },
    ],
    columns: [
      { key: "bedNo", label: "Bed", kind: "bold" },
      { key: "ward", label: "Ward" },
      { key: "type", label: "Type", hideBelow: "md" },
      { key: "status", label: "Status", kind: "badge" },
      { key: "patient", label: "Patient" },
      { key: "since", label: "Since", kind: "date", hideBelow: "lg" },
      { key: "rate", label: "Rate / day", kind: "money", hideBelow: "lg" },
    ],
    searchKeys: ["bedNo", "ward", "patient", "type"],
    statusOf: (r) => String(r.status),
    statusOptions: ["Available", "Occupied", "Cleaning", "Maintenance"],
    sort: { key: "bedNo", dir: "asc" },
    perms: { hospital_admin: ALL, nurse: ["edit", "actions"] },
    actions: [
      { label: "Discharge", when: (r) => r.status === "Occupied", patch: () => ({ status: "Cleaning", patient: "", since: "" }), roles: ["hospital_admin", "nurse"], message: "Patient discharged — bed set to cleaning" },
      { label: "Mark available", when: (r) => r.status === "Cleaning" || r.status === "Maintenance", patch: () => ({ status: "Available" }), roles: ["hospital_admin", "nurse"], message: "Bed is now available" },
    ],
    stats: (rows) => {
      const occupied = rows.filter((r) => r.status === "Occupied").length;
      return [
        { title: "Total beds", value: rows.length, icon: Bed, tone: "cyan" },
        { title: "Available", value: rows.filter((r) => r.status === "Available").length, icon: CheckCircle2, tone: "emerald" },
        { title: "Occupied", value: occupied, icon: Users, tone: "violet" },
        { title: "Occupancy", value: `${rows.length ? Math.round((occupied / rows.length) * 100) : 0}%`, icon: Activity, tone: "amber" },
      ];
    },
  },

  pharmacy: {
    collection: "medicines",
    title: "Pharmacy",
    singular: "Medicine",
    description: "Track medicine stock levels, pricing and expiry dates.",
    icon: Pill,
    fields: [
      { key: "name", label: "Medicine name", required: true, full: true },
      { key: "category", label: "Category" },
      { key: "supplier", label: "Supplier" },
      { key: "stock", label: "Stock (units)", type: "number", required: true, defaultValue: 0 },
      { key: "reorderLevel", label: "Reorder level", type: "number", required: true, defaultValue: 50 },
      { key: "price", label: "Unit price (₹)", type: "number", required: true },
      { key: "expiry", label: "Expiry date", type: "date" },
      { key: "batch", label: "Batch no." },
    ],
    columns: [
      { key: "name", label: "Medicine", kind: "bold" },
      { key: "category", label: "Category", hideBelow: "lg" },
      { key: "stock", label: "Stock", kind: "number" },
      { key: "level", label: "Level", kind: "badge", computed: stockLevel },
      { key: "reorderLevel", label: "Reorder at", kind: "number", hideBelow: "lg" },
      { key: "price", label: "Unit price", kind: "money", hideBelow: "md" },
      { key: "expiry", label: "Expiry", kind: "date", hideBelow: "lg" },
      { key: "supplier", label: "Supplier", hideBelow: "lg" },
    ],
    searchKeys: ["name", "category", "supplier", "batch"],
    statusOf: stockLevel,
    statusOptions: ["Out of Stock", "Critical", "Low", "OK"],
    sort: { key: "name", dir: "asc" },
    perms: { hospital_admin: ALL, pharmacist: ["create", "edit", "delete", "actions"] },
    actions: [
      { label: "Restock +100", when: () => true, patch: (r) => ({ stock: num(r.stock) + 100 }), roles: ["hospital_admin", "pharmacist"], message: "Added 100 units to stock" },
    ],
    stats: (rows) => [
      { title: "Medicines", value: rows.length, icon: Pill, tone: "cyan" },
      { title: "Low stock", value: rows.filter((r) => ["Low", "Critical"].includes(stockLevel(r))).length, icon: AlertTriangle, tone: "amber" },
      { title: "Out of stock", value: rows.filter((r) => stockLevel(r) === "Out of Stock").length, icon: PackageX, tone: "rose" },
      { title: "Inventory value", value: formatCompactMoney(rows.reduce((s, r) => s + num(r.stock) * num(r.price), 0)), icon: IndianRupee, tone: "emerald" },
    ],
  },

  laboratory: {
    collection: "labOrders",
    title: "Laboratory",
    singular: "Lab order",
    description: "Order diagnostic tests, follow their progress and review results.",
    icon: FlaskConical,
    patientField: "patient",
    fields: [
      PATIENT_FIELD,
      { key: "test", label: "Test / investigation", required: true, full: true },
      { key: "orderedBy", label: "Ordered by", type: "select", optionsFrom: doctorOptions },
      { key: "priority", label: "Priority", type: "select", options: ["Routine", "Urgent", "STAT"], defaultValue: "Routine" },
      { key: "status", label: "Status", type: "select", options: ["Ordered", "Sample Collected", "In Progress", "Completed"], defaultValue: "Ordered" },
      { key: "orderedOn", label: "Ordered on", type: "date", defaultValue: todayString() },
      { key: "amount", label: "Charge (₹)", type: "number", defaultValue: 500 },
      { key: "result", label: "Result / findings", type: "textarea", full: true },
    ],
    columns: [
      { key: "code", label: "ID", kind: "bold", hideBelow: "lg" },
      { key: "patient", label: "Patient", kind: "bold" },
      { key: "test", label: "Test" },
      { key: "orderedBy", label: "Ordered by", hideBelow: "lg" },
      { key: "priority", label: "Priority", kind: "badge", hideBelow: "md" },
      { key: "status", label: "Status", kind: "badge" },
      { key: "orderedOn", label: "Date", kind: "date", hideBelow: "lg" },
    ],
    searchKeys: ["patient", "test", "code", "orderedBy"],
    statusOf: (r) => String(r.status),
    statusOptions: ["Ordered", "Sample Collected", "In Progress", "Completed"],
    sort: { key: "orderedOn", dir: "desc" },
    perms: {
      hospital_admin: ALL,
      doctor: ["create", "edit"],
      lab_technician: ["edit", "actions"],
    },
    actions: [
      { label: "Collect sample", when: (r) => r.status === "Ordered", patch: () => ({ status: "Sample Collected" }), roles: ["hospital_admin", "lab_technician"], message: "Sample collected" },
      { label: "Start testing", when: (r) => r.status === "Sample Collected", patch: () => ({ status: "In Progress" }), roles: ["hospital_admin", "lab_technician"], message: "Testing started" },
      { label: "Complete", when: (r) => r.status === "In Progress", patch: (r) => ({ status: "Completed", result: r.result || "Result recorded — see report." }), roles: ["hospital_admin", "lab_technician"], message: "Test completed" },
    ],
    stats: (rows) => [
      { title: "Total orders", value: rows.length, icon: FlaskConical, tone: "cyan" },
      { title: "Awaiting sample", value: rows.filter((r) => r.status === "Ordered").length, icon: Clock3, tone: "amber" },
      { title: "In progress", value: rows.filter((r) => ["Sample Collected", "In Progress"].includes(String(r.status))).length, icon: Activity, tone: "blue" },
      { title: "Completed", value: rows.filter((r) => r.status === "Completed").length, icon: CheckCircle2, tone: "emerald" },
    ],
  },

  billing: {
    collection: "invoices",
    title: "Billing",
    singular: "Invoice",
    description: "Create invoices, record payments and follow up on dues.",
    icon: Receipt,
    patientField: "patient",
    fields: [
      PATIENT_FIELD,
      { key: "description", label: "Description", required: true, full: true },
      { key: "amount", label: "Amount (₹)", type: "number", required: true },
      { key: "date", label: "Invoice date", type: "date", defaultValue: todayString() },
      { key: "status", label: "Status", type: "select", options: ["Pending", "Paid", "Partially Paid", "Overdue"], defaultValue: "Pending" },
      { key: "method", label: "Payment method", type: "select", options: ["Cash", "Card", "UPI", "Insurance"] },
    ],
    columns: [
      { key: "code", label: "Invoice", kind: "bold" },
      { key: "patient", label: "Patient", kind: "bold" },
      { key: "description", label: "Description", hideBelow: "lg" },
      { key: "amount", label: "Amount", kind: "money" },
      { key: "date", label: "Date", kind: "date", hideBelow: "md" },
      { key: "method", label: "Method", hideBelow: "lg" },
      { key: "status", label: "Status", kind: "badge" },
    ],
    searchKeys: ["patient", "code", "description"],
    statusOf: (r) => String(r.status),
    statusOptions: ["Paid", "Pending", "Partially Paid", "Overdue"],
    sort: { key: "date", dir: "desc" },
    perms: {
      hospital_admin: ALL,
      accountant: ALL,
      receptionist: ["create", "edit", "actions"],
      patient: ["actions"],
    },
    actions: [
      { label: "Mark paid", when: (r) => r.status !== "Paid", patch: (r) => ({ status: "Paid", method: r.method || "Cash" }), roles: ["hospital_admin", "accountant", "receptionist"], message: "Invoice marked as paid" },
      { label: "Pay now", when: (r) => r.status !== "Paid", patch: () => ({ status: "Paid", method: "UPI" }), roles: ["patient"], message: "Payment received — thank you!" },
    ],
    stats: (rows) => {
      const billed = rows.reduce((s, r) => s + num(r.amount), 0);
      const paid = rows.filter((r) => r.status === "Paid").reduce((s, r) => s + num(r.amount), 0);
      return [
        { title: "Total billed", value: formatCompactMoney(billed), icon: Receipt, tone: "cyan" },
        { title: "Collected", value: formatCompactMoney(paid), icon: IndianRupee, tone: "emerald" },
        { title: "Outstanding", value: formatCompactMoney(billed - paid), icon: Wallet, tone: "amber" },
        { title: "Overdue", value: rows.filter((r) => r.status === "Overdue").length, icon: AlertTriangle, tone: "rose" },
      ];
    },
  },

  insurance: {
    collection: "claims",
    title: "Insurance Claims",
    singular: "Claim",
    description: "Submit insurance claims and follow them through to settlement.",
    icon: ShieldCheck,
    fields: [
      PATIENT_FIELD,
      { key: "insurer", label: "Insurance provider", required: true },
      { key: "policyNo", label: "Policy number", required: true },
      { key: "amount", label: "Claim amount (₹)", type: "number", required: true },
      { key: "status", label: "Status", type: "select", options: ["Submitted", "Under Review", "Approved", "Rejected", "Settled"], defaultValue: "Submitted" },
      { key: "submitted", label: "Submitted on", type: "date", defaultValue: todayString() },
    ],
    columns: [
      { key: "code", label: "Claim", kind: "bold" },
      { key: "patient", label: "Patient", kind: "bold" },
      { key: "insurer", label: "Insurer", hideBelow: "md" },
      { key: "policyNo", label: "Policy no.", hideBelow: "lg" },
      { key: "amount", label: "Amount", kind: "money" },
      { key: "submitted", label: "Submitted", kind: "date", hideBelow: "lg" },
      { key: "status", label: "Status", kind: "badge" },
    ],
    searchKeys: ["patient", "insurer", "code", "policyNo"],
    statusOf: (r) => String(r.status),
    statusOptions: ["Submitted", "Under Review", "Approved", "Rejected", "Settled"],
    sort: { key: "submitted", dir: "desc" },
    perms: { hospital_admin: ALL, accountant: ALL },
    actions: [
      { label: "Review", when: (r) => r.status === "Submitted", patch: () => ({ status: "Under Review" }), roles: ["hospital_admin", "accountant"], message: "Claim moved to review" },
      { label: "Approve", when: (r) => r.status === "Under Review", patch: () => ({ status: "Approved" }), roles: ["hospital_admin", "accountant"], message: "Claim approved" },
      { label: "Settle", when: (r) => r.status === "Approved", patch: () => ({ status: "Settled" }), roles: ["hospital_admin", "accountant"], message: "Claim settled" },
    ],
    stats: (rows) => [
      { title: "Total claims", value: rows.length, icon: ShieldCheck, tone: "cyan" },
      { title: "Awaiting decision", value: rows.filter((r) => ["Submitted", "Under Review"].includes(String(r.status))).length, icon: Clock3, tone: "amber" },
      { title: "Settled value", value: formatCompactMoney(rows.filter((r) => r.status === "Settled").reduce((s, r) => s + num(r.amount), 0)), icon: IndianRupee, tone: "emerald" },
      { title: "Rejected", value: rows.filter((r) => r.status === "Rejected").length, icon: AlertTriangle, tone: "rose" },
    ],
  },

  prescriptions: {
    collection: "prescriptions",
    title: "Prescriptions",
    singular: "Prescription",
    description: "Write prescriptions and dispense them from pharmacy stock.",
    icon: ClipboardList,
    patientField: "patient",
    fields: [
      PATIENT_FIELD,
      { key: "doctor", label: "Prescribed by", type: "select", optionsFrom: doctorOptions },
      { key: "medicine", label: "Medicine", type: "select", required: true, optionsFrom: { collection: "medicines", key: "name" } },
      { key: "dosage", label: "Dosage", required: true, placeholder: "e.g. 1 tablet twice daily" },
      { key: "duration", label: "Duration", required: true, placeholder: "e.g. 7 days" },
      { key: "status", label: "Status", type: "select", options: ["Active", "Dispensed", "Completed"], defaultValue: "Active" },
      { key: "date", label: "Date", type: "date", defaultValue: todayString() },
    ],
    columns: [
      { key: "code", label: "Rx", kind: "bold", hideBelow: "lg" },
      { key: "patient", label: "Patient", kind: "bold" },
      { key: "medicine", label: "Medicine" },
      { key: "dosage", label: "Dosage", hideBelow: "md" },
      { key: "duration", label: "Duration", hideBelow: "lg" },
      { key: "doctor", label: "Doctor", hideBelow: "lg" },
      { key: "date", label: "Date", kind: "date", hideBelow: "lg" },
      { key: "status", label: "Status", kind: "badge" },
    ],
    searchKeys: ["patient", "medicine", "doctor", "code"],
    statusOf: (r) => String(r.status),
    statusOptions: ["Active", "Dispensed", "Completed"],
    sort: { key: "date", dir: "desc" },
    perms: {
      hospital_admin: ALL,
      doctor: ["create", "edit", "delete", "actions"],
      pharmacist: ["actions"],
    },
    actions: [
      {
        label: "Dispense",
        when: (r) => r.status === "Active",
        patch: () => ({ status: "Dispensed" }),
        roles: ["hospital_admin", "pharmacist"],
        message: "Prescription dispensed — stock updated",
        after: (row) => {
          const med = db.all("medicines").find((m) => m.name === row.medicine);
          if (med) db.update("medicines", med.id, { stock: Math.max(0, num(med.stock) - 10) });
        },
      },
      { label: "Complete", when: (r) => r.status === "Dispensed", patch: () => ({ status: "Completed" }), roles: ["hospital_admin", "doctor"], message: "Prescription completed" },
    ],
  },

  "medical-records": {
    collection: "records",
    title: "Medical Records",
    singular: "Record",
    description: "Clinical history, diagnoses and treatment notes.",
    icon: FileText,
    patientField: "patient",
    fields: [
      PATIENT_FIELD,
      { key: "doctor", label: "Doctor", type: "select", optionsFrom: doctorOptions },
      { key: "diagnosis", label: "Diagnosis", required: true, full: true },
      { key: "treatment", label: "Treatment", full: true },
      { key: "type", label: "Record type", type: "select", options: ["Consultation", "Surgery", "Imaging", "Lab"], defaultValue: "Consultation" },
      { key: "date", label: "Date", type: "date", defaultValue: todayString() },
      { key: "notes", label: "Clinical notes", type: "textarea", full: true },
    ],
    columns: [
      { key: "code", label: "Record", kind: "bold", hideBelow: "lg" },
      { key: "patient", label: "Patient", kind: "bold" },
      { key: "diagnosis", label: "Diagnosis" },
      { key: "treatment", label: "Treatment", hideBelow: "lg" },
      { key: "type", label: "Type", kind: "badge", hideBelow: "md" },
      { key: "doctor", label: "Doctor", hideBelow: "lg" },
      { key: "date", label: "Date", kind: "date" },
    ],
    searchKeys: ["patient", "diagnosis", "doctor", "treatment"],
    statusOf: (r) => String(r.type),
    statusOptions: ["Consultation", "Surgery", "Imaging", "Lab"],
    sort: { key: "date", dir: "desc" },
    perms: { hospital_admin: ["edit"], doctor: ["create", "edit", "delete"] },
  },

  vitals: {
    collection: "vitals",
    title: "Vitals",
    singular: "Vitals reading",
    description: "Record patient vitals — abnormal readings are flagged for review.",
    icon: Activity,
    fields: [
      PATIENT_FIELD,
      { key: "bp", label: "Blood pressure", required: true, placeholder: "120/80" },
      { key: "pulse", label: "Pulse (bpm)", type: "number", required: true },
      { key: "temperature", label: "Temperature (°F)", type: "number", required: true, defaultValue: 98.6 },
      { key: "spo2", label: "SpO₂ (%)", type: "number", required: true, defaultValue: 98 },
      { key: "recordedBy", label: "Recorded by" },
      { key: "recordedOn", label: "Date", type: "date", defaultValue: todayString() },
    ],
    columns: [
      { key: "patient", label: "Patient", kind: "bold" },
      { key: "bp", label: "BP" },
      { key: "pulse", label: "Pulse", kind: "number" },
      { key: "temperature", label: "Temp °F", kind: "number", hideBelow: "md" },
      { key: "spo2", label: "SpO₂ %", kind: "number" },
      { key: "flag", label: "Assessment", kind: "badge", computed: vitalsFlag },
      { key: "recordedBy", label: "By", hideBelow: "lg" },
      { key: "recordedOn", label: "Date", kind: "date", hideBelow: "md" },
    ],
    searchKeys: ["patient", "recordedBy"],
    statusOf: vitalsFlag,
    statusOptions: ["Review", "Normal"],
    sort: { key: "recordedOn", dir: "desc" },
    createDefaults: (v) => ({ recordedBy: v.name }),
    perms: { hospital_admin: ["edit"], nurse: ["create", "edit", "delete"], doctor: ["create"] },
  },

  medications: {
    collection: "medNotes",
    title: "Medication Notes",
    singular: "Medication note",
    description: "Track scheduled doses and nursing notes for admitted patients.",
    icon: ClipboardList,
    fields: [
      PATIENT_FIELD,
      { key: "medicine", label: "Medicine", required: true },
      { key: "dose", label: "Dose" },
      { key: "time", label: "Scheduled time", type: "time", defaultValue: "09:00" },
      { key: "status", label: "Status", type: "select", options: ["Scheduled", "Given", "Missed"], defaultValue: "Scheduled" },
      { key: "nurse", label: "Nurse" },
      { key: "note", label: "Note", type: "textarea", full: true },
    ],
    columns: [
      { key: "patient", label: "Patient", kind: "bold" },
      { key: "medicine", label: "Medicine" },
      { key: "dose", label: "Dose", hideBelow: "md" },
      { key: "time", label: "Time" },
      { key: "note", label: "Note", hideBelow: "lg" },
      { key: "nurse", label: "Nurse", hideBelow: "lg" },
      { key: "status", label: "Status", kind: "badge" },
    ],
    searchKeys: ["patient", "medicine", "nurse"],
    statusOf: (r) => String(r.status),
    statusOptions: ["Scheduled", "Given", "Missed"],
    sort: { key: "time", dir: "asc" },
    createDefaults: (v) => ({ nurse: v.name }),
    perms: { hospital_admin: ["edit"], nurse: ["create", "edit", "delete", "actions"] },
    actions: [
      { label: "Mark given", when: (r) => r.status !== "Given", patch: () => ({ status: "Given" }), roles: ["hospital_admin", "nurse"], message: "Dose marked as given" },
    ],
  },

  schedule: {
    collection: "schedules",
    title: "My Schedule",
    singular: "Schedule slot",
    description: "Your weekly clinic, ward-round and surgery schedule.",
    icon: ClipboardList,
    fields: [
      { key: "day", label: "Day", type: "select", required: true, options: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"] },
      { key: "type", label: "Type", type: "select", options: ["OPD", "Rounds", "Surgery", "Emergency"], defaultValue: "OPD" },
      { key: "start", label: "Start", type: "time", required: true, defaultValue: "09:00" },
      { key: "end", label: "End", type: "time", required: true, defaultValue: "13:00" },
      { key: "location", label: "Location", full: true },
      { key: "status", label: "Status", type: "select", options: ["Active", "Inactive"], defaultValue: "Active" },
    ],
    columns: [
      { key: "day", label: "Day", kind: "bold" },
      { key: "start", label: "Start" },
      { key: "end", label: "End" },
      { key: "type", label: "Type" },
      { key: "location", label: "Location", hideBelow: "md" },
      { key: "status", label: "Status", kind: "badge" },
    ],
    searchKeys: ["day", "location", "type"],
    perms: { doctor: ["create", "edit", "delete"], hospital_admin: ALL },
  },
};

/* ---------- aliases: several nav slugs share one definition ---------- */

type Override = Partial<Omit<ModuleDef, "collection">>;
const alias = (base: string, o: Override): ModuleDef => ({ ...MODULES[base], ...o });

MODULES.wards = alias("beds", { title: "Wards", description: "Ward occupancy and bed status at a glance." });
MODULES.inventory = alias("pharmacy", { title: "Medicine Inventory" });
MODULES["stock-alerts"] = alias("pharmacy", {
  title: "Stock Alerts",
  description: "Medicines that are running low or out of stock.",
  where: (r) => stockLevel(r) !== "OK",
  statusOptions: ["Out of Stock", "Critical", "Low"],
  emptyHint: "All medicines are sufficiently stocked. 🎉",
});
MODULES["lab-orders"] = alias("laboratory", { title: "Test Orders", description: "Process incoming lab test orders." });
MODULES.results = alias("laboratory", {
  title: "Test Results",
  singular: "Result",
  description: "Completed investigations and recorded findings.",
  where: (r) => r.status === "Completed",
});
MODULES.invoices = alias("billing", { title: "Invoices", description: "Invoices raised for patient services." });
MODULES.payments = alias("billing", {
  title: "Payments",
  singular: "Payment",
  description: "Collected and outstanding payments.",
  where: (r, v) => (v.role === "patient" ? true : r.status === "Paid" || r.status === "Partially Paid"),
});
MODULES["lab-reports"] = alias("laboratory", {
  title: "Lab Reports",
  description: "Your diagnostic tests and results.",
  perms: {},
  actions: [],
  statusOptions: ["Ordered", "In Progress", "Completed"],
});

/** Some slugs mean different things for different roles. */
export function resolveSlug(role: Role, slug: string): string {
  if (slug === "reports" && role === "patient") return "lab-reports";
  return slug;
}

export function permsFor(def: ModuleDef, role: Role): Perm[] {
  return def.perms[role] ?? [];
}
