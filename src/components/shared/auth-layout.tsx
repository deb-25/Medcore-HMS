
import Link from "next/link";
import { HeartPulse, ShieldCheck, ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  children: ReactNode;
  footerText: string;
  footerLinkText: string;
  footerLink: string;
}

export default function AuthLayout({
  title,
  subtitle,
  children,
  footerText,
  footerLinkText,
  footerLink,
}: AuthLayoutProps) {
  return (
    <main className="auth-page">
      <div className="auth-background-pattern" />

      <div className="auth-topbar">
        <Link href="/" className="brand">
          <span className="brand-icon">
            <HeartPulse size={25} />
          </span>
          <span>
            MedCore<span className="brand-accent"> HMS</span>
          </span>
        </Link>

        <Link href="/" className="auth-back-link">
          <ArrowLeft size={16} />
          Back to home
        </Link>
      </div>

      <div className="auth-main">
        <section className="auth-presentation">
          <div className="auth-presentation-content">
            <span className="auth-eyebrow">
              <span className="auth-eyebrow-dot" />
              CONNECTED HEALTHCARE MANAGEMENT
            </span>

            <h1>
              Better care starts with
              <span> better coordination.</span>
            </h1>

            <p>
              Bring your hospital teams, patient information and
              everyday workflows together with MedCore HMS.
            </p>

            <div className="auth-benefits">
              <div>
                <ShieldCheck size={19} />
                <span>Role-aware workspaces</span>
              </div>
              <div>
                <HeartPulse size={19} />
                <span>Connected healthcare workflows</span>
              </div>
            </div>
          </div>

          <div className="auth-decoration auth-decoration-one" />
          <div className="auth-decoration auth-decoration-two" />
          <div className="auth-presentation-footer">
            MEDCORE HMS · HOSPITAL MANAGEMENT PLATFORM
          </div>
        </section>

        <section className="auth-form-section">
          <div className="auth-form-card">
            <div className="auth-form-heading">
              <span className="auth-form-icon">
                <HeartPulse size={23} />
              </span>
              <span className="auth-form-label">YOUR MEDCORE ACCOUNT</span>
              <h2>{title}</h2>
              <p>{subtitle}</p>
            </div>

            {children}

            <div className="auth-form-footer">
              {footerText}{" "}
              <Link href={footerLink}>{footerLinkText}</Link>
            </div>
          </div>

          <p className="auth-legal">
            © 2026 MedCore HMS. Frontend project demonstration.
          </p>
        </section>
      </div>
    </main>
  );
}
