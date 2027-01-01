
"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  UserRound,
  ArrowRight,
  ShieldCheck,
  ShieldAlert,
} from "lucide-react";

import AuthLayout from "@/components/shared/auth-layout";
import { useAuth } from "@/context/auth-context";

export default function SuperAdminRegisterPage() {
  const router = useRouter();

  const {
    registerFirstSuperAdmin,
    hasSuperAdmin,
    loading,
    user,
  } = useAuth();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (loading) return;

    if (user?.role === "super_admin") {
      router.replace("/super-admin/dashboard");
      return;
    }

    if (hasSuperAdmin) {
      router.replace("/super-admin/login");
    }
  }, [loading, hasSuperAdmin, user, router]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (
      !fullName.trim() ||
      !email.trim() ||
      !password ||
      !confirmPassword
    ) {
      setError("Please complete all required fields.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    if (password.length < 8) {
      setError("Your password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("The passwords do not match.");
      return;
    }

    try {
      setIsSubmitting(true);

      const result = await registerFirstSuperAdmin({
        fullName,
        email,
        password,
      });

      if (result === "exists") {
        setError(
          "A Super Admin account already exists, or this email is already registered."
        );
        return;
      }

      router.replace("/super-admin/login");
    } catch (err) {
      console.error("Super Admin registration error:", err);
      setError("Unable to create the account. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (loading || hasSuperAdmin || user?.role === "super_admin") {
    return null;
  }

  return (
    <AuthLayout
      title="Super Admin Registration"
      subtitle="Create the first administrator account for the MedCore platform."
      footerText="Already registered?"
      footerLinkText="Sign in"
      footerLink="/super-admin/login"
    >
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            padding: "12px 14px",
            borderRadius: "12px",
            background: "rgba(32, 133, 210, 0.09)",
            border: "1px solid rgba(32, 133, 210, 0.18)",
            marginBottom: "8px",
          }}
        >
          <ShieldCheck size={22} color="#2185ce" />

          <div>
            <strong style={{ display: "block", fontSize: "13px" }}>
              First-Time Administrator Setup
            </strong>

            <span style={{ fontSize: "11px", color: "#718096" }}>
              Only the first Super Admin account can be registered here.
            </span>
          </div>
        </div>

        <div className="auth-field">
          <label htmlFor="super-admin-name">Full Name</label>

          <div className="auth-input-wrap">
            <UserRound size={18} />

            <input
              id="super-admin-name"
              type="text"
              placeholder="Enter your full name"
              autoComplete="name"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              required
            />
          </div>
        </div>

        <div className="auth-field">
          <label htmlFor="super-admin-email">Administrator Email</label>

          <div className="auth-input-wrap">
            <Mail size={18} />

            <input
              id="super-admin-email"
              type="email"
              placeholder="admin@medcore.com"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </div>
        </div>

        <div className="auth-field">
          <label htmlFor="super-admin-password">Password</label>

          <div className="auth-input-wrap">
            <Lock size={18} />

            <input
              id="super-admin-password"
              type={showPassword ? "text" : "password"}
              placeholder="Create a strong password"
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              minLength={8}
              required
            />

            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          <span style={{ fontSize: "11px", color: "#718096" }}>
            Use at least 8 characters.
          </span>
        </div>

        <div className="auth-field">
          <label htmlFor="super-admin-confirm-password">
            Confirm Password
          </label>

          <div className="auth-input-wrap">
            <Lock size={18} />

            <input
              id="super-admin-confirm-password"
              type={showConfirmPassword ? "text" : "password"}
              placeholder="Re-enter your password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              required
            />

            <button
              type="button"
              className="password-toggle"
              onClick={() =>
                setShowConfirmPassword(!showConfirmPassword)
              }
              aria-label={
                showConfirmPassword ? "Hide password" : "Show password"
              }
            >
              {showConfirmPassword ? (
                <EyeOff size={18} />
              ) : (
                <Eye size={18} />
              )}
            </button>
          </div>
        </div>

        {error && (
          <p className="auth-message auth-error">
            <ShieldAlert
              size={15}
              style={{
                display: "inline",
                verticalAlign: "middle",
                marginRight: "6px",
              }}
            />
            {error}
          </p>
        )}

        <button
          type="submit"
          className="auth-submit"
          disabled={isSubmitting || loading}
        >
          {isSubmitting ? "Creating account..." : "Create Super Admin Account"}

          {!isSubmitting && <ArrowRight size={18} />}
        </button>

        <div className="auth-divider">
          <span>RESTRICTED ADMINISTRATOR SETUP</span>
        </div>

        <p className="auth-security-note">
          <ShieldCheck size={15} />
          This initial setup is intended for the authorized MedCore platform
          owner.
        </p>

        <p style={{ textAlign: "center", fontSize: "13px", marginTop: "12px" }}>
          Already have an account?{" "}
          <Link href="/super-admin/login">Sign in here</Link>
        </p>
      </form>
    </AuthLayout>
  );
}
