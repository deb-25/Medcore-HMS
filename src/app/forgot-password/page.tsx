"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Mail,
  CheckCircle2,
} from "lucide-react";
import AuthLayout from "@/components/shared/auth-layout";
import { useAuth } from "@/context/auth-context";

export default function ForgotPasswordPage() {
  const { accountExists } = useAuth();

  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail) {
      setError("Please enter your registered email address.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!accountExists(normalizedEmail)) {
      setError(
        "No account was found with this email address. Please check your email or register first."
      );
      return;
    }

    // Store the verified demo account email for the reset page.
    sessionStorage.setItem("medcore_demo_reset_email", normalizedEmail);

    setEmail(normalizedEmail);
    setSubmitted(true);
  };

  return (
    <AuthLayout
      title="Forgot your password?"
      subtitle="No worries. We'll help you recover access to your account."
      footerText="Remember your password?"
      footerLinkText="Sign in"
      footerLink="/login"
    >
      {!submitted ? (
        <form className="auth-form recovery-form" onSubmit={handleSubmit}>
          <div className="recovery-icon">
            <Mail size={27} />
          </div>

          <div className="recovery-heading">
            <h2>Reset your password</h2>
            <p>
              Enter the email address associated with your MedCore account.
              We will check whether it matches a registered demo account.
            </p>
          </div>

          <div className="form-field">
            <label htmlFor="recoveryEmail">Email address</label>
            <input
              id="recoveryEmail"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              required
            />
          </div>

          {error && <p className="auth-error">{error}</p>}

          <button type="submit" className="auth-submit">
            Continue <ArrowRight size={18} />
          </button>

          <Link href="/login" className="recovery-back-link">
            <ArrowLeft size={16} /> Back to login
          </Link>
        </form>
      ) : (
        <div className="recovery-success">
          <CheckCircle2 size={46} />

          <h2>Account found!</h2>

          <p>
            We found a MedCore demo account registered with{" "}
            <strong>{email}</strong>.
          </p>

          <p className="recovery-small-note">
            You can now continue to create a new password. No email will be
            sent in this frontend-only demo.
          </p>

          <Link href="/reset-password" className="auth-submit">
            Continue to reset password <ArrowRight size={18} />
          </Link>

          <button
            type="button"
            className="recovery-back-link"
            onClick={() => {
              sessionStorage.removeItem("medcore_demo_reset_email");
              setSubmitted(false);
              setEmail("");
              setError("");
            }}
          >
            Try another email
          </button>
        </div>
      )}
    </AuthLayout>
  );
}