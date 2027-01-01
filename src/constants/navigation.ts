import {
  LayoutDashboard,
  Building2,
  Users,
  CalendarDays,
  Stethoscope,
  ClipboardList,
  FileText,
  Pill,
  FlaskConical,
  Receipt,
  Wallet,
  Bed,
  Bell,
  Settings,
  BarChart3,
  ShieldCheck,
  Activity,
  type LucideIcon,
} from "lucide-react";

import type { RegistrationRole } from "@/context/auth-context";

export interface NavigationItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

export const navigationByRole: Record<
  RegistrationRole | "super_admin",
  NavigationItem[]
> = {
  super_admin: [
    { label: "Overview", href: "/super-admin/dashboard", icon: LayoutDashboard },
    { label: "Hospitals", href: "/super-admin/hospitals", icon: Building2 },
    { label: "Users & Approvals", href: "/super-admin/users", icon: Users },
    { label: "Activity Logs", href: "/super-admin/activity", icon: Activity },
    { label: "Settings", href: "/super-admin/settings", icon: Settings },
  ],

  hospital_admin: [
    { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
    { label: "Patients", href: "/dashboard/patients", icon: Users },
    { label: "Doctors & Staff", href: "/dashboard/staff", icon: Stethoscope },
    { label: "Departments", href: "/dashboard/departments", icon: Building2 },
    { label: "Appointments", href: "/dashboard/appointments", icon: CalendarDays },
    { label: "Beds & Wards", href: "/dashboard/beds", icon: Bed },
    { label: "Pharmacy", href: "/dashboard/pharmacy", icon: Pill },
    { label: "Laboratory", href: "/dashboard/laboratory", icon: FlaskConical },
    { label: "Billing", href: "/dashboard/billing", icon: Receipt },
    { label: "Analytics", href: "/dashboard/analytics", icon: BarChart3 },
    { label: "Notifications", href: "/dashboard/notifications", icon: Bell },
    { label: "Settings", href: "/dashboard/settings", icon: Settings },
  ],

  doctor: [
    { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
    { label: "My Appointments", href: "/dashboard/appointments", icon: CalendarDays },
    { label: "Patients", href: "/dashboard/patients", icon: Users },
    { label: "Medical Records", href: "/dashboard/medical-records", icon: FileText },
    { label: "Prescriptions", href: "/dashboard/prescriptions", icon: Pill },
    { label: "Lab Orders", href: "/dashboard/laboratory", icon: FlaskConical },
    { label: "My Schedule", href: "/dashboard/schedule", icon: ClipboardList },
  ],

  nurse: [
    { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
    { label: "Patients", href: "/dashboard/patients", icon: Users },
    { label: "Vitals", href: "/dashboard/vitals", icon: Activity },
    { label: "Medication Notes", href: "/dashboard/medications", icon: ClipboardList },
    { label: "Wards", href: "/dashboard/wards", icon: Bed },
    { label: "Notifications", href: "/dashboard/notifications", icon: Bell },
  ],

  receptionist: [
    { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
    { label: "Patients", href: "/dashboard/patients", icon: Users },
    { label: "Appointments", href: "/dashboard/appointments", icon: CalendarDays },
    { label: "Doctors", href: "/dashboard/doctors", icon: Stethoscope },
    { label: "Invoices", href: "/dashboard/billing", icon: Receipt },
  ],

  lab_technician: [
    { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
    { label: "Test Orders", href: "/dashboard/lab-orders", icon: FlaskConical },
    { label: "Results", href: "/dashboard/results", icon: FileText },
    { label: "Patients", href: "/dashboard/patients", icon: Users },
    { label: "Notifications", href: "/dashboard/notifications", icon: Bell },
  ],

  pharmacist: [
    { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
    { label: "Prescriptions", href: "/dashboard/prescriptions", icon: ClipboardList },
    { label: "Medicine Inventory", href: "/dashboard/inventory", icon: Pill },
    { label: "Stock Alerts", href: "/dashboard/stock-alerts", icon: Bell },
  ],

  accountant: [
    { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
    { label: "Invoices", href: "/dashboard/invoices", icon: Receipt },
    { label: "Payments", href: "/dashboard/payments", icon: Wallet },
    { label: "Insurance Claims", href: "/dashboard/insurance", icon: ShieldCheck },
    { label: "Financial Reports", href: "/dashboard/reports", icon: BarChart3 },
  ],

  patient: [
    { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
    { label: "My Appointments", href: "/dashboard/appointments", icon: CalendarDays },
    { label: "My Medical Records", href: "/dashboard/medical-records", icon: FileText },
    { label: "Prescriptions", href: "/dashboard/prescriptions", icon: Pill },
    { label: "Lab Reports", href: "/dashboard/reports", icon: FlaskConical },
    { label: "Payments", href: "/dashboard/payments", icon: Wallet },
    { label: "Notifications", href: "/dashboard/notifications", icon: Bell },
  ],
};

export const roleLabels: Record<
  RegistrationRole | "super_admin",
  string
> = {
  super_admin: "Super Admin",
  hospital_admin: "Hospital Admin",
  doctor: "Doctor",
  nurse: "Nurse",
  receptionist: "Receptionist",
  lab_technician: "Lab Technician",
  pharmacist: "Pharmacist",
  accountant: "Accountant",
  patient: "Patient",
};

export type Role = RegistrationRole | "super_admin";

/** Slugs (e.g. "patients") of every /dashboard/* module a role can open. */
export function allowedModules(role: Role): string[] {
  return navigationByRole[role]
    .map((item) => item.href.replace("/dashboard/", ""))
    .filter((slug) => slug !== "/dashboard" && !slug.startsWith("/"));
}

export function canOpenModule(role: Role, slug: string): boolean {
  return allowedModules(role).includes(slug);
}
