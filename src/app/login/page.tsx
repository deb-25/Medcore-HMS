
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  ArrowRight,
} from "lucide-react";

import AuthLayout from "@/components/shared/auth-layout";
import {
  DEMO_ACCOUNTS,
  DEMO_PASSWORD,
  useAuth,
} from "@/context/auth-context";
import { roleLabels } from "@/constants/navigation";

export default function LoginPage() {
  const router = useRouter();
  const { login, loading } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setMessage("");
    setError("");

    if (!email.trim() || !password) {
      setError("Please enter your email address and password.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    try {
      setIsSubmitting(true);

      const result = await login(email, password);

      if (result === "invalid") {
        setError("Incorrect email address or password. Please try again.");
        return;
      }

      if (result === "pending") {
        setError(
          "Your account is awaiting approval. Please contact your hospital administrator."
        );
        return;
      }

      if (result === "suspended") {
        setError(
          "Your account has been suspended. Please contact your administrator."
        );
        return;
      }

      if (result === "rejected") {
        setError(
          "Your access request was not approved. Please contact your hospital administrator."
        );
        return;
      }

      setMessage("Login successful! Redirecting to MedCore...");

      // The current demo authentication uses a persistent browser session.
      // Remember me is retained as a UI preference for future backend integration.
      void rememberMe;

      router.replace("/dashboard");
    } catch (err) {
      console.error("Login error:", err);
      setError("Unable to sign in right now. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to access your MedCore workspace."
      footerText="Don't have an account?"
      footerLinkText="Create an account"
      footerLink="/register"
    >
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <div className="auth-field">
          <label htmlFor="email">Email address</label>

          <div className="auth-input-wrap">
            <Mail size={18} />

            <input
              id="email"
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </div>
        </div>

        <div className="auth-field">
          <div className="auth-label-row">
            <label htmlFor="password">Password</label>

            <Link href="/forgot-password">
              Forgot password?
            </Link>
          </div>

          <div className="auth-input-wrap">
            <Lock size={18} />

            <input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />

            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={
                showPassword ? "Hide password" : "Show password"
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

        <label className="remember-row">
          <input
            type="checkbox"
            checked={rememberMe}
            onChange={(event) => setRememberMe(event.target.checked)}
          />

          <span>Remember me</span>
        </label>

        {error && (
          <p className="auth-message auth-error">{error}</p>
        )}

        {message && (
          <p className="auth-message auth-success">{message}</p>
        )}

        <button
          type="submit"
          className="auth-submit"
          disabled={isSubmitting || loading}
        >
          {isSubmitting
            ? "Signing in..."
            : loading
              ? "Checking session..."
              : "Sign in"}

          {!isSubmitting && !loading && <ArrowRight size={17} />}
        </button>

        <div className="auth-divider">
          <span>SECURE ACCESS</span>
        </div>

        <div
          style={{
            marginTop: "14px",
            padding: "14px",
            borderRadius: "14px",
            background: "rgba(8, 124, 193, 0.06)",
            border: "1px dashed rgba(8, 124, 193, 0.3)",
          }}
        >
          <strong style={{ display: "block", fontSize: "12px", marginBottom: "4px" }}>
            Try a demo workspace
          </strong>
          <p style={{ fontSize: "11.5px", marginBottom: "10px", color: "#6c8193" }}>
            Pick a role to fill the form (password: {DEMO_PASSWORD}).
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
            {DEMO_ACCOUNTS.map((demo) => (
              <button
                key={demo.email}
                type="button"
                onClick={() => {
                  setEmail(demo.email);
                  setPassword(DEMO_PASSWORD);
                  setError("");
                }}
                style={{
                  padding: "6px 10px",
                  borderRadius: "999px",
                  border: "1px solid rgba(8, 124, 193, 0.25)",
                  background: email === demo.email ? "#087cc1" : "#fff",
                  color: email === demo.email ? "#fff" : "#07549a",
                  fontSize: "11.5px",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                {roleLabels[demo.role]}
              </button>
            ))}
          </div>
        </div>

        <p className="auth-security-note">
          <Lock size={14} />
          Your account access is managed through the demo of MedCore
          authentication system.
        </p>
      </form>
    </AuthLayout>
  );
}
