# MedCore HMS

A role-based **hospital management system** built with Next.js 15, React 19, TypeScript and Tailwind CSS 4.
Eight workspaces (Hospital Admin, Doctor, Nurse, Receptionist, Lab Technician, Pharmacist, Accountant, Patient) plus a Super Admin console — all fully working with realistic sample data.

> **Demo project.** Data and accounts are stored in your browser (`localStorage`); there is no backend. See [Going to production](#going-to-production).

## Quick start

Requires **Node.js 18.18+** (Node 20/22 recommended).

```bash
npm install
npm run dev
```

Open <http://localhost:3000>.

| Command             | What it does                  |
| ------------------- | ----------------------------- |
| `npm run dev`       | Start the dev server          |
| `npm run build`     | Production build              |
| `npm start`         | Serve the production build    |
| `npm run lint`      | ESLint                        |
| `npm run typecheck` | TypeScript check (no emit)    |

## Demo accounts

On the **Staff / Patient login** page, click a role chip to auto-fill credentials. Every demo account uses the password **`Demo@12345`**.

| Role           | Email                    |
| -------------- | ------------------------ |
| Hospital Admin | `admin@medcore.demo`     |
| Doctor         | `doctor@medcore.demo`    |
| Nurse          | `nurse@medcore.demo`     |
| Receptionist   | `reception@medcore.demo` |
| Lab Technician | `lab@medcore.demo`       |
| Pharmacist     | `pharmacy@medcore.demo`  |
| Accountant     | `accounts@medcore.demo`  |
| Patient        | `patient@medcore.demo`   |

**Super Admin** (via *Super Admin Portal → Login*): `medcore.admin.demo@gmail.com` / `MedCore@Admin2026!`

## What you can do

- **Hospital Admin** — overview dashboard, patients, staff & departments, appointments, beds, pharmacy, lab, billing, analytics; **approve staff access requests** and share your hospital code.
- **Doctor** — today's queue, appointments (confirm/start/complete), patients, prescriptions, lab orders & results, medical records, weekly schedule.
- **Nurse** — ward & bed board (discharge / mark available), vitals with automatic abnormal-reading flags, medication rounds.
- **Receptionist** — register patients, book & confirm appointments, doctor directory, invoices.
- **Lab Technician** — priority-sorted work queue (STAT first), sample → testing → completed workflow, results.
- **Pharmacist** — dispense prescriptions (this **decrements stock**), inventory, restocking, low-stock alerts.
- **Accountant** — invoices, payments, insurance-claim pipeline, financial reports & charts.
- **Patient** — book appointments, view own prescriptions, records, lab reports; pay bills online. Patients only ever see their own data.
- **Super Admin** — approve/reject/suspend hospitals and users, platform overview, audit log.

Every list supports **search, status filters, sortable columns, pagination, add/edit/delete, and CSV export**.

### Approval workflow

1. A user registers as **Hospital Admin** → request is *pending*.
2. **Super Admin** approves it → the hospital receives a unique code (e.g. `MC-7KQ2`).
3. Staff register using that hospital name/code → *pending*.
4. The **Hospital Admin** approves them from *Doctors & Staff → Staff access requests*.

(The demo hospital code is `MC-DEMO`.)

## Project structure

```
src/
├─ app/
│  ├─ page.tsx                  Landing page
│  ├─ login, register, …        Auth pages (+ forgot/reset password)
│  ├─ dashboard/
│  │  ├─ page.tsx               Role-specific dashboard
│  │  └─ [module]/page.tsx      Router for every module (patients, billing, …)
│  └─ super-admin/              dashboard, hospitals, users, activity, settings
├─ components/
│  ├─ dashboard/                Shell (sidebar, topbar, layout) + views
│  └─ ui/                       Badge, Panel, Modal, Toast, charts, …
├─ config/modules.ts            ★ Declarative definition of every module
├─ constants/navigation.ts      Per-role navigation + access rules
├─ context/auth-context.tsx     Accounts, sessions, approvals
└─ lib/                         store (data layer), seed data, analytics, formatters
```

### Adding a new module

Most pages are generated from `src/config/modules.ts`. To add one:

1. Add a collection name in `lib/store.ts` and seed rows in `lib/seed.ts`.
2. Add an entry to `MODULES` (fields, columns, permissions, quick actions).
3. Add a link in `constants/navigation.ts` for the roles that should see it.

No new page file is needed.

## Going to production

This build is a front-end demonstration. Before real use you would need to:

- Replace `lib/store.ts` and `context/auth-context.tsx` with a real API + database (e.g. Postgres/Prisma) and server-side sessions (bcrypt/argon2 hashing, HTTP-only cookies).
- Enforce role permissions **on the server**; the client checks here are for UX only.
- Add audit-grade logging, backups, and healthcare compliance (HIPAA / DPDP Act, etc.).

## Resetting data

*Settings → Demo data → Reset* (Hospital Admin / Super Admin) restores the sample records. To wipe everything including accounts, clear this site's `localStorage` in your browser dev tools.
