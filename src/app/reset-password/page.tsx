"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  LockKeyhole,
  ArrowLeft,
} from "lucide-react";
import AuthLayout from "@/components/shared/auth-layout";
import { useAuth } from "@/context/auth-context";

export default function ResetPasswordPage() {
  const { resetPassword } = useAuth();

  const [resetEmail, setResetEmail] = useState("");
  const [pageLoading, setPageLoading] = useState(true);

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [error, setError] = useState("");
  const [resetComplete, setResetComplete] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Retrieve the email verified on the Forgot Password page.
  useEffect(() => {
    const savedEmail = sessionStorage.getItem("medcore_demo_reset_email");

    if (savedEmail) {
      setResetEmail(savedEmail);
    }

    setPageLoading(false);
  }, []);

  const requirements = [
    { label: "At least 8 characters", valid: password.length >= 8 },
    { label: "One uppercase letter", valid: /[A-Z]/.test(password) },
    { label: "One lowercase letter", valid: /[a-z]/.test(password) },
    { label: "One number", valid: /[0-9]/.test(password) },
    {
      label: "One special character",
      valid: /[^A-Za-z0-9]/.test(password),
    },
  ];

  const passwordIsValid = requirements.every((item) => item.valid);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (!resetEmail) {
      setError("Your password reset session has expired. Please try again.");
      return;
    }

    if (!passwordIsValid) {
      setError("Please meet all password requirements.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Your passwords do not match.");
      return;
    }

    setIsSubmitting(true);

    try {
      // Updates the password in the frontend demo account storage.
      await resetPassword(resetEmail, password);

      sessionStorage.removeItem("medcore_demo_reset_email");

      setResetComplete(true);
    } catch {
      setError("Unable to update your password. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Create a new password"
      subtitle="Choose a strong password to protect your MedCore account."
      footerText="Remembered your password?"
      footerLinkText="Sign in"
      footerLink="/login"
    >
      {pageLoading ? (
        <div className="recovery-success">
          <p>Loading password reset...</p>
        </div>
      ) : !resetEmail ? (
        <div className="recovery-success">
          <LockKeyhole size={46} />

          <h2>No reset session found</h2>

          <p>
            Please verify your registered email address before creating a new
            password.
          </p>

          <Link href="/forgot-password" className="auth-submit">
            Go to Forgot Password <ArrowRight size={18} />
          </Link>
        </div>
      ) : !resetComplete ? (
        <form className="auth-form recovery-form" onSubmit={handleSubmit}>
          <div className="recovery-icon">
            <LockKeyhole size={27} />
          </div>

          <div className="recovery-heading">
            <h2>Reset your password</h2>
            <p>
              Create a new password for{" "}
              <strong>{resetEmail}</strong>. Make sure it is strong and not
              used on another account.
            </p>
          </div>

          <div className="form-field">
            <label htmlFor="newPassword">New password</label>

            <div className="register-password-wrap">
              <input
                id="newPassword"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your new password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="new-password"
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

            <div className="reset-requirements">
              {requirements.map((item) => (
                <span
                  className={item.valid ? "valid" : ""}
                  key={item.label}
                >
                  {item.valid ? "✓" : "○"} {item.label}
                </span>
              ))}
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="confirmNewPassword">Confirm new password</label>

            <div className="register-password-wrap">
              <input
                id="confirmNewPassword"
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Re-enter your new password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                autoComplete="new-password"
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

          {error && <p className="auth-error">{error}</p>}

          <button
            type="submit"
            className="auth-submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              "Updating password..."
            ) : (
              <>
                Update password <ArrowRight size={18} />
              </>
            )}
          </button>

          <Link href="/login" className="recovery-back-link">
            <ArrowLeft size={16} /> Back to login
          </Link>
        </form>
      ) : (
        <div className="recovery-success">
          <CheckCircle2 size={46} />

          <h2>Password updated!</h2>

          <p>
            Your password for <strong>{resetEmail}</strong> has been
            successfully updated.
          </p>

          <p className="recovery-small-note">
            You can now sign in using your new password.
          </p>

          <Link href="/login" className="auth-submit">
            Continue to login <ArrowRight size={18} />
          </Link>
        </div>
      )}
    </AuthLayout>
  );
}