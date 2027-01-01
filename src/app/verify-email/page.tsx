
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, MailCheck, CheckCircle2 } from "lucide-react";
import AuthLayout from "@/components/shared/auth-layout";

export default function VerifyEmailPage() {
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [verified, setVerified] = useState(false);

  const handleVerify = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setMessage("");

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!/^\d{6}$/.test(otp)) {
      setError("Please enter the complete six-digit verification code.");
      return;
    }

    // Demo only: the backend will validate the OTP later.
    setVerified(true);
  };

  const handleResend = () => {
    setMessage(
      "Demo mode: a new verification code would be sent to your email once the backend is connected."
    );
    setError("");
  };

  return (
    <AuthLayout
      title="Verify your email"
      subtitle="One more step to secure your MedCore account."
      footerText="Already verified?"
      footerLinkText="Sign in"
      footerLink="/login"
    >
      {!verified ? (
        <form className="auth-form recovery-form" onSubmit={handleVerify}>
          <div className="recovery-icon">
            <MailCheck size={27} />
          </div>

          <div className="recovery-heading">
            <h2>Email verification</h2>
            <p>
              Enter your email address and the six-digit OTP sent
              to your inbox.
            </p>
          </div>

          <div className="form-field">
            <label htmlFor="verifyEmail">Email address</label>
            <input
              id="verifyEmail"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="otp">Six-digit verification code</label>
            <input
              id="otp"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              placeholder="Enter 6-digit code"
              maxLength={6}
              value={otp}
              onChange={(event) =>
                setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))
              }
              required
            />
          </div>

          {error && <p className="auth-error">{error}</p>}
          {message && <p className="auth-success-message">{message}</p>}

          <button type="submit" className="auth-submit">
            Verify email <ArrowRight size={18} />
          </button>

          <div className="resend-code-row">
            <span>Did not receive the code?</span>
            <button type="button" onClick={handleResend}>
              Resend code
            </button>
          </div>

          <Link href="/register" className="recovery-back-link">
            <ArrowLeft size={16} /> Back to registration
          </Link>
        </form>
      ) : (
        <div className="recovery-success">
          <CheckCircle2 size={46} />
          <h2>Email verified</h2>
          <p>
            Your email verification interface has completed successfully
            in demo mode.
          </p>
          <p className="recovery-small-note">
            Actual OTP validation and account activation will be handled
            by the authentication backend.
          </p>
          <Link href="/login" className="auth-submit">
            Continue to login <ArrowRight size={18} />
          </Link>
        </div>
      )}
    </AuthLayout>
  );
}
