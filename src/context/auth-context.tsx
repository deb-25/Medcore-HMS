"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { logActivity, pushNotification } from "@/lib/store";

// Roles allowed through normal registration
export type RegistrationRole =
  | "patient"
  | "hospital_admin"
  | "doctor"
  | "nurse"
  | "receptionist"
  | "lab_technician"
  | "pharmacist"
  | "accountant";

// All account roles, including Super Admin
export type AccountRole = RegistrationRole | "super_admin";

export type AccountStatus = "active" | "pending" | "rejected" | "suspended";

export type UserAccount = {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  role: AccountRole;
  status: AccountStatus;
  passwordHash: string;
  hospitalName?: string;
  hospitalCode?: string;
  employeeId?: string;
  createdAt?: string;
};

type RegisterData = {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  role: RegistrationRole;
  hospitalName?: string;
  hospitalCode?: string;
  employeeId?: string;
};

type LoginResult = "success" | "invalid" | "pending" | "suspended" | "rejected";

type AuthContextType = {
  user: UserAccount | null;
  loading: boolean;
  accounts: UserAccount[];
  hasSuperAdmin: boolean;

  registerAccount: (
    data: RegisterData
  ) => Promise<"created" | "pending" | "exists">;

  registerFirstSuperAdmin: (data: {
    fullName: string;
    email: string;
    password: string;
  }) => Promise<"created" | "exists">;

  login: (email: string, password: string) => Promise<LoginResult>;
  loginSuperAdmin: (email: string, password: string) => Promise<LoginResult>;
  logout: () => void;
  accountExists: (email: string) => boolean;
  resetPassword: (email: string, newPassword: string) => Promise<boolean>;

  /** Approve / reject / suspend / reactivate an account (permission-checked). */
  setAccountStatus: (id: string, status: AccountStatus) => boolean;
  deleteAccount: (id: string) => boolean;
  canManageAccount: (target: UserAccount) => boolean;

  updateProfile: (data: { fullName: string; phone: string }) => void;
  changePassword: (current: string, next: string) => Promise<boolean>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const ACCOUNTS_KEY = "medcore_demo_accounts";
const SESSION_KEY = "medcore_demo_session";

// Demo Super Admin credentials
export const DEMO_SUPER_ADMIN = {
  fullName: "MedCore Administrator",
  email: "medcore.admin.demo@gmail.com",
  password: "MedCore@Admin2026!",
};

export const DEMO_PASSWORD = "Demo@12345";
export const DEMO_HOSPITAL = { name: "MedCore Demo Hospital", code: "MC-DEMO" };

// One ready-to-use account per role so every workspace can be explored.
export const DEMO_ACCOUNTS: {
  fullName: string;
  email: string;
  role: RegistrationRole;
}[] = [
  { fullName: "Hospital Admin Demo", email: "admin@medcore.demo", role: "hospital_admin" },
  { fullName: "Dr. Ananya Sen", email: "doctor@medcore.demo", role: "doctor" },
  { fullName: "Sister Rekha Dutta", email: "nurse@medcore.demo", role: "nurse" },
  { fullName: "Subhas Biswas", email: "reception@medcore.demo", role: "receptionist" },
  { fullName: "Farhan Ali", email: "lab@medcore.demo", role: "lab_technician" },
  { fullName: "Lata Mehta", email: "pharmacy@medcore.demo", role: "pharmacist" },
  { fullName: "Debjani Ghosh", email: "accounts@medcore.demo", role: "accountant" },
  { fullName: "Aarav Sharma", email: "patient@medcore.demo", role: "patient" },
];

function getAccounts(): UserAccount[] {
  try {
    const stored = localStorage.getItem(ACCOUNTS_KEY);
    return stored ? (JSON.parse(stored) as UserAccount[]) : [];
  } catch {
    return [];
  }
}

function saveAccounts(accounts: UserAccount[]) {
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
}

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

const sameText = (a?: string, b?: string) =>
  !!a && !!b && a.trim().toLowerCase() === b.trim().toLowerCase();

// Demo password hashing only.
// Production applications must use server-side password hashing (bcrypt/argon2).
async function hashPassword(password: string): Promise<string> {
  const data = new TextEncoder().encode(password);
  const hash = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hash))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

function generateHospitalCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 4; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return `MC-${code}`;
}

// Creates the demo Super Admin + one demo account per role (idempotent)
async function ensureDemoAccounts(): Promise<UserAccount[]> {
  const accounts = getAccounts();
  const additions: UserAccount[] = [];

  const superEmail = normalizeEmail(DEMO_SUPER_ADMIN.email);
  if (!accounts.some((a) => a.email === superEmail)) {
    additions.push({
      id: crypto.randomUUID(),
      fullName: DEMO_SUPER_ADMIN.fullName,
      email: superEmail,
      phone: "",
      role: "super_admin",
      status: "active",
      passwordHash: await hashPassword(DEMO_SUPER_ADMIN.password),
      createdAt: new Date().toISOString(),
    });
  }

  const demoHash = await hashPassword(DEMO_PASSWORD);
  for (const demo of DEMO_ACCOUNTS) {
    if (accounts.some((a) => a.email === demo.email)) continue;
    additions.push({
      id: crypto.randomUUID(),
      fullName: demo.fullName,
      email: demo.email,
      phone: "+91 98000 00000",
      role: demo.role,
      status: "active",
      passwordHash: demoHash,
      hospitalName: demo.role === "patient" ? undefined : DEMO_HOSPITAL.name,
      hospitalCode: demo.role === "patient" ? undefined : DEMO_HOSPITAL.code,
      createdAt: new Date().toISOString(),
    });
  }

  if (additions.length === 0) return accounts;
  const next = [...accounts, ...additions];
  saveAccounts(next);
  return next;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [accounts, setAccounts] = useState<UserAccount[]>([]);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function initializeAuth() {
      try {
        const all = await ensureDemoAccounts();
        setAccounts(all);
        setSessionId(localStorage.getItem(SESSION_KEY));
      } catch (error) {
        console.error("Authentication initialization failed:", error);
      } finally {
        setLoading(false);
      }
    }
    initializeAuth();
  }, []);

  const user = useMemo(
    () =>
      accounts.find(
        (account) => account.id === sessionId && account.status === "active"
      ) ?? null,
    [accounts, sessionId]
  );

  const persist = useCallback((next: UserAccount[]) => {
    saveAccounts(next);
    setAccounts(next);
  }, []);

  const hasSuperAdmin = accounts.some((a) => a.role === "super_admin");

  const registerAccount = useCallback(
    async (data: RegisterData): Promise<"created" | "pending" | "exists"> => {
      const current = getAccounts();
      const email = normalizeEmail(data.email);
      if (current.some((account) => account.email === email)) return "exists";

      const isPatient = data.role === "patient";
      const newAccount: UserAccount = {
        id: crypto.randomUUID(),
        fullName: data.fullName.trim(),
        email,
        phone: data.phone.trim(),
        role: data.role,
        status: isPatient ? "active" : "pending",
        passwordHash: await hashPassword(data.password),
        hospitalName: data.hospitalName?.trim() || undefined,
        hospitalCode: data.hospitalCode?.trim() || undefined,
        employeeId: data.employeeId?.trim() || undefined,
        createdAt: new Date().toISOString(),
      };

      persist([...current, newAccount]);
      logActivity(
        newAccount.fullName,
        isPatient ? "Patient account created" : "Access request submitted",
        `${data.role.replace("_", " ")} · ${email}`
      );
      if (!isPatient) {
        pushNotification(
          "New access request",
          `${newAccount.fullName} (${data.role.replace("_", " ")}) is awaiting approval.`,
          "warning"
        );
      }
      return isPatient ? "created" : "pending";
    },
    [persist]
  );

  const registerFirstSuperAdmin = useCallback(
    async (data: { fullName: string; email: string; password: string }) => {
      const current = getAccounts();
      const email = normalizeEmail(data.email);
      if (
        current.some((a) => a.role === "super_admin") ||
        current.some((a) => a.email === email)
      ) {
        return "exists" as const;
      }
      persist([
        ...current,
        {
          id: crypto.randomUUID(),
          fullName: data.fullName.trim(),
          email,
          phone: "",
          role: "super_admin",
          status: "active",
          passwordHash: await hashPassword(data.password),
          createdAt: new Date().toISOString(),
        },
      ]);
      return "created" as const;
    },
    [persist]
  );

  const attemptLogin = useCallback(
    async (
      email: string,
      password: string,
      superAdminOnly: boolean
    ): Promise<LoginResult> => {
      const account = getAccounts().find(
        (item) => item.email === normalizeEmail(email)
      );
      if (!account) return "invalid";
      if ((account.role === "super_admin") !== superAdminOnly) return "invalid";
      if (account.passwordHash !== (await hashPassword(password))) {
        return "invalid";
      }
      if (account.status === "pending") return "pending";
      if (account.status === "suspended") return "suspended";
      if (account.status === "rejected") return "rejected";

      localStorage.setItem(SESSION_KEY, account.id);
      setAccounts(getAccounts());
      setSessionId(account.id);
      logActivity(account.fullName, "Signed in", account.role.replace("_", " "));
      return "success";
    },
    []
  );

  const login = useCallback(
    (email: string, password: string) => attemptLogin(email, password, false),
    [attemptLogin]
  );

  const loginSuperAdmin = useCallback(
    (email: string, password: string) => attemptLogin(email, password, true),
    [attemptLogin]
  );

  const logout = useCallback(() => {
    localStorage.removeItem(SESSION_KEY);
    setSessionId(null);
  }, []);

  const accountExists = useCallback(
    (email: string) =>
      getAccounts().some((account) => account.email === normalizeEmail(email)),
    []
  );

  const resetPassword = useCallback(
    async (email: string, newPassword: string): Promise<boolean> => {
      const current = getAccounts();
      const index = current.findIndex(
        (account) => account.email === normalizeEmail(email)
      );
      if (index === -1) return false;
      current[index] = {
        ...current[index],
        passwordHash: await hashPassword(newPassword),
      };
      persist(current);
      return true;
    },
    [persist]
  );

  // Super Admin manages anyone but other Super Admins. A Hospital Admin may
  // manage staff accounts (not patients/admins) belonging to their hospital.
  const canManageAccount = useCallback(
    (target: UserAccount) => {
      if (!user || target.id === user.id) return false;
      if (target.role === "super_admin") return false;
      if (user.role === "super_admin") return true;
      if (user.role !== "hospital_admin") return false;
      if (target.role === "patient" || target.role === "hospital_admin") {
        return false;
      }
      return (
        sameText(target.hospitalCode, user.hospitalCode) ||
        sameText(target.hospitalCode, user.hospitalName) ||
        sameText(target.hospitalName, user.hospitalName)
      );
    },
    [user]
  );

  const setAccountStatus = useCallback(
    (id: string, status: AccountStatus) => {
      const current = getAccounts();
      const target = current.find((account) => account.id === id);
      if (!target || !canManageAccount(target)) return false;

      const updated: UserAccount = { ...target, status };
      // Newly approved hospitals receive a unique code staff can register with.
      if (
        status === "active" &&
        target.role === "hospital_admin" &&
        !target.hospitalCode
      ) {
        updated.hospitalCode = generateHospitalCode();
      }

      persist(current.map((account) => (account.id === id ? updated : account)));
      logActivity(
        user?.fullName ?? "System",
        `Account ${status === "active" ? "approved / activated" : status}`,
        `${target.fullName} · ${target.role.replace("_", " ")}`
      );
      return true;
    },
    [canManageAccount, persist, user]
  );

  const deleteAccount = useCallback(
    (id: string) => {
      const current = getAccounts();
      const target = current.find((account) => account.id === id);
      if (!target || !canManageAccount(target)) return false;
      persist(current.filter((account) => account.id !== id));
      logActivity(
        user?.fullName ?? "System",
        "Account deleted",
        `${target.fullName} · ${target.email}`
      );
      return true;
    },
    [canManageAccount, persist, user]
  );

  const updateProfile = useCallback(
    (data: { fullName: string; phone: string }) => {
      if (!user) return;
      persist(
        getAccounts().map((account) =>
          account.id === user.id
            ? { ...account, fullName: data.fullName.trim(), phone: data.phone.trim() }
            : account
        )
      );
    },
    [persist, user]
  );

  const changePassword = useCallback(
    async (currentPassword: string, nextPassword: string) => {
      if (!user) return false;
      if (user.passwordHash !== (await hashPassword(currentPassword))) {
        return false;
      }
      const newHash = await hashPassword(nextPassword);
      persist(
        getAccounts().map((account) =>
          account.id === user.id ? { ...account, passwordHash: newHash } : account
        )
      );
      return true;
    },
    [persist, user]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        accounts,
        hasSuperAdmin,
        registerAccount,
        registerFirstSuperAdmin,
        login,
        loginSuperAdmin,
        logout,
        accountExists,
        resetPassword,
        setAccountStatus,
        deleteAccount,
        canManageAccount,
        updateProfile,
        changePassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside an AuthProvider.");
  }
  return context;
}
