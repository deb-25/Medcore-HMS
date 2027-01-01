
"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  ArrowRight,
  ShieldCheck,
  ShieldAlert,
  Copy,
  KeyRound,
} from "lucide-react";

import AuthLayout from "@/components/shared/auth-layout";
import { useAuth } from "@/context/auth-context";

const DEMO_EMAIL = "medcore.admin.demo@gmail.com";
const DEMO_PASSWORD = "MedCore@Admin2026!";

export default function SuperAdminLoginPage() {
  const router = useRouter();

  const { loginSuperAdmin, loading, user } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Redirect an already authenticated Super Admin
  useEffect(() => {
    if (!loading && user?.role === "super_admin") {
      router.replace("/super-admin/dashboard");
    }
  }, [user, loading, router]);

  // Fill demo credentials
  function fillDemoCredentials() {
    setEmail(DEMO_EMAIL);
    setPassword(DEMO_PASSWORD);
    setError("");
    setMessage("Demo credentials filled successfully.");
  }

  // Login submission
  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setError("");
    setMessage("");

    if (!email.trim() || !password) {
      setError(
        "Please enter your email address and password."
      );
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    try {
      setIsSubmitting(true);

      const result = await loginSuperAdmin(email, password);

      if (result === "invalid") {
        setError(
          "Invalid Super Admin credentials. Please check your details."
        );
        return;
      }

      if (result !== "success") {
        setError(
          "Your Super Admin account is not active."
        );
        return;
      }

      setMessage(
        "Authentication successful. Redirecting..."
      );

      router.replace("/super-admin/dashboard");
    } catch (err) {
      console.error("Super Admin login error:", err);

      setError("Unable to sign in. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthLayout
      title="Super Admin Login"
      subtitle="Access the central MedCore platform administration."
      footerText="Not a Super Admin?"
      footerLinkText="Return to homepage"
      footerLink="/"
    >
      <form
        className="auth-form"
        onSubmit={handleSubmit}
        noValidate
      >
        {/* Administrator identification */}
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
            <strong
              style={{
                display: "block",
                fontSize: "13px",
              }}
            >
              Restricted Administrator Access
            </strong>

            <span
              style={{
                fontSize: "11px",
                color: "#718096",
              }}
            >
              Authorized platform administrators only
            </span>
          </div>
        </div>

        {/* Demo credentials */}
        <div
          style={{
            padding: "15px",
            marginBottom: "8px",
            borderRadius: "12px",
            background: "#f0f7ff",
            border: "1px solid #cfe3ff",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              marginBottom: "12px",
            }}
          >
            <KeyRound size={18} color="#1677d2" />

            <strong
              style={{
                fontSize: "13px",
                color: "#174b80",
              }}
            >
              Demo Super Admin Account
            </strong>
          </div>

          <p
            style={{
              fontSize: "12px",
              color: "#64748b",
              marginBottom: "5px",
            }}
          >
            Email
          </p>

          <p
            style={{
              fontSize: "13px",
              fontWeight: 600,
              color: "#17324d",
              overflowWrap: "anywhere",
            }}
          >
            {DEMO_EMAIL}
          </p>

          <p
            style={{
              fontSize: "12px",
              color: "#64748b",
              marginTop: "10px",
              marginBottom: "5px",
            }}
          >
            Password
          </p>

          <p
            style={{
              fontSize: "13px",
              fontWeight: 600,
              color: "#17324d",
            }}
          >
            {DEMO_PASSWORD}
          </p>

          <button
            type="button"
            onClick={fillDemoCredentials}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "8px",
              width: "100%",
              marginTop: "14px",
              padding: "10px",
              border: "none",
              borderRadius: "8px",
              background: "#1677d2",
              color: "#ffffff",
              fontSize: "12px",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            <Copy size={15} />
            Use Demo Credentials
          </button>
        </div>

        {/* Email */}
        <div className="auth-field">
          <label htmlFor="super-admin-email">
            Administrator Email
          </label>

          <div className="auth-input-wrap">
            <Mail size={18} />

            <input
              id="super-admin-email"
              type="email"
              placeholder="admin@medcore.com"
              autoComplete="username"
              value={email}
              onChange={(event) =>
                setEmail(event.target.value)
              }
              required
            />
          </div>
        </div>

        {/* Password */}
        <div className="auth-field">
          <label htmlFor="super-admin-password">
            Password
          </label>

          <div className="auth-input-wrap">
            <Lock size={18} />

            <input
              id="super-admin-password"
              type={showPassword ? "text" : "password"}
              placeholder="Enter administrator password"
              autoComplete="current-password"
              value={password}
              onChange={(event) =>
                setPassword(event.target.value)
              }
              required
            />

            <button
              type="button"
              className="password-toggle"
              onClick={() =>
                setShowPassword(!showPassword)
              }
              aria-label={
                showPassword
                  ? "Hide password"
                  : "Show password"
              }
            >
              {showPassword ? (
                <EyeOff size={18} />
              ) : (
                <Eye size={18} />
              )}
            </button>
          </div>
        </div>

        {/* Error message */}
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

        {/* Success message */}
        {message && (
          <p className="auth-message auth-success">
            {message}
          </p>
        )}

        {/* Login button */}
        <button
          type="submit"
          className="auth-submit"
          disabled={isSubmitting || loading}
        >
          {isSubmitting
            ? "Authenticating..."
            : loading
              ? "Checking session..."
              : "Access Super Admin Portal"}

          {!isSubmitting && !loading && (
            <ArrowRight size={18} />
          )}
        </button>

        <div className="auth-divider">
          <span>SECURE ADMINISTRATOR ACCESS</span>
        </div>

        <p className="auth-security-note">
          <ShieldCheck size={15} />

          This portal is exclusively intended for authorized
          MedCore platform administrators.
        </p>
      </form>
    </AuthLayout>
  );
}
