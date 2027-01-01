
"use client";

import Link from "next/link";
import {
  Activity,
  ArrowRight,
  ShieldCheck,
  HeartPulse,
  Users,
  CalendarDays,
  ClipboardList,
  Stethoscope,
  FlaskConical,
  Pill,
  Building2,
  LockKeyhole,
  ChartNoAxesCombined,
  CheckCircle2,
  Clock3,
  FileHeart,
  UserRound,
  Hospital,
} from "lucide-react";

import { useAuth } from "@/context/auth-context";

const features = [
  {
    icon: Users,
    title: "Patient management",
    text: "Keep patient profiles, registrations and essential information organised in one accessible workspace.",
  },
  {
    icon: CalendarDays,
    title: "Appointment scheduling",
    text: "Coordinate appointments and help your front desk keep daily schedules moving smoothly.",
  },
  {
    icon: FileHeart,
    title: "Electronic health records",
    text: "Bring clinical notes, medical history and patient records together for more connected care.",
  },
  {
    icon: Stethoscope,
    title: "Doctor & staff workspace",
    text: "Give every team member a role-aware place to manage their day-to-day responsibilities.",
  },
  {
    icon: FlaskConical,
    title: "Laboratory workflow",
    text: "Support lab requests and result management as part of your hospital workflow.",
  },
  {
    icon: ChartNoAxesCombined,
    title: "Hospital administration",
    text: "Get a clearer overview of hospital operations, teams and important activity.",
  },
];

export default function HomePage() {
  const { user, loading, hasSuperAdmin } = useAuth();

  const dashboardHref =
    user?.role === "super_admin"
      ? "/super-admin/dashboard"
      : "/dashboard";

  return (
    <main>
      {/* HEADER */}
      <header className="site-header">
        <div className="container navbar">
          <Link href="/" className="brand">
            <span className="brand-icon">
              <HeartPulse size={25} />
            </span>
            <span>
              MedCore<span className="brand-accent"> HMS</span>
            </span>
          </Link>

          <nav className="nav-links" aria-label="Main navigation">
            <a href="#features">Features</a>
            <a href="#workflow">How it works</a>
            <a href="#about">About</a>
          </nav>

          <div className="nav-actions">
            {!loading &&
              (user ? (
                <Link
                  href={dashboardHref}
                  className="button button-primary nav-cta"
                >
                  Open dashboard <ArrowRight size={16} />
                </Link>
              ) : (
                <>
                  <Link href="#portals" className="login-link">
                    Log in
                  </Link>

                  <Link
                    href="#portals"
                    className="button button-primary nav-cta"
                  >
                    Get started <ArrowRight size={16} />
                  </Link>
                </>
              ))}
          </div>
        </div>
      </header>

      {/* HERO SECTION */}
      <section className="hero-section">
        <div className="hero-pattern" />

        <div className="container hero-grid">
          <div className="hero-copy">
            <div className="hero-tag">
              <span className="tag-pulse" />
              SMARTER HOSPITAL MANAGEMENT
            </div>

            <h1>
              Better healthcare begins with{" "}
              <span>better coordination.</span>
            </h1>

            <p className="hero-description">
              One connected platform to organise patient care, appointments,
              medical records and hospital operations — so your teams can
              focus on what matters most.
            </p>

            <div className="hero-actions">
              {!loading &&
                (user ? (
                  <Link
                    href={dashboardHref}
                    className="button button-white"
                  >
                    Go to dashboard <ArrowRight size={17} />
                  </Link>
                ) : (
                  <>
                    <Link
                      href="#portals"
                      className="button button-white"
                    >
                      Create your account <ArrowRight size={17} />
                    </Link>

                    <Link
                      href="#portals"
                      className="button button-outline"
                    >
                      Sign in to MedCore
                    </Link>
                  </>
                ))}
            </div>

            <div className="hero-assurance">
              <ShieldCheck size={17} />
              Designed for connected, role-based healthcare workflows
            </div>
          </div>

          {/* DASHBOARD PREVIEW */}
          <div
            className="hero-visual"
            aria-label="Preview of the MedCore hospital dashboard"
          >
            <div className="visual-glow" />

            <div className="dashboard-window">
              <div className="dashboard-topbar">
                <div className="window-dots">
                  <span />
                  <span />
                  <span />
                </div>

                <span className="preview-label">
                  MEDCORE HOSPITAL CONSOLE
                </span>

                <span className="preview-avatar">MC</span>
              </div>

              <div className="dashboard-content">
                <aside className="preview-sidebar">
                  <div className="preview-brand">
                    <HeartPulse size={16} /> MedCore
                  </div>

                  <div className="sidebar-active">
                    <Activity size={12} /> Overview
                  </div>

                  <div className="sidebar-item">
                    <Users size={12} /> Patients
                  </div>

                  <div className="sidebar-item">
                    <CalendarDays size={12} /> Appointments
                  </div>

                  <div className="sidebar-item">
                    <FileHeart size={12} /> Records
                  </div>

                  <div className="sidebar-item">
                    <Building2 size={12} /> Departments
                  </div>
                </aside>

                <div className="preview-main">
                  <div className="preview-heading">
                    <div>
                      <span className="preview-eyebrow">
                        HOSPITAL OVERVIEW
                      </span>

                      <h3>Good morning, Admin</h3>

                      <p>Here&apos;s what&apos;s happening today.</p>
                    </div>

                    <div className="preview-search">
                      <Clock3 size={11} /> Live overview
                    </div>
                  </div>

                  <div className="preview-stats">
                    <div className="preview-stat">
                      <span className="stat-icon blue">
                        <Users size={14} />
                      </span>

                      <span className="stat-name">Total patients</span>
                      <strong>1,284</strong>
                      <small>Registered profiles</small>
                    </div>

                    <div className="preview-stat">
                      <span className="stat-icon cyan">
                        <CalendarDays size={14} />
                      </span>

                      <span className="stat-name">Appointments</span>
                      <strong>42</strong>
                      <small>Scheduled today</small>
                    </div>

                    <div className="preview-stat">
                      <span className="stat-icon green">
                        <Stethoscope size={14} />
                      </span>

                      <span className="stat-name">Care team</span>
                      <strong>86</strong>
                      <small>Active staff</small>
                    </div>
                  </div>

                  <div className="preview-lower">
                    <div className="preview-panel">
                      <div className="panel-heading">
                        <b>Weekly activity</b>
                        <span>Last 7 days</span>
                      </div>

                      <div className="chart-bars">
                        {[38, 58, 47, 76, 54, 88, 68].map(
                          (height, i) => (
                            <div className="chart-column" key={i}>
                              <div
                                className="chart-bar"
                                style={{ height: `${height}%` }}
                              />

                              <span>
                                {["M", "T", "W", "T", "F", "S", "S"][i]}
                              </span>
                            </div>
                          )
                        )}
                      </div>
                    </div>

                    <div className="preview-panel">
                      <div className="panel-heading">
                        <b>Recent activity</b>
                        <span>Today</span>
                      </div>

                      <div className="activity-line">
                        <span className="activity-dot" />
                        <div>
                          <b>New patient registered</b>
                          <small>Patient desk · 10:42 AM</small>
                        </div>
                      </div>

                      <div className="activity-line">
                        <span className="activity-dot cyan-dot" />
                        <div>
                          <b>Appointment scheduled</b>
                          <small>Cardiology · 10:18 AM</small>
                        </div>
                      </div>

                      <div className="activity-line">
                        <span className="activity-dot green-dot" />
                        <div>
                          <b>Record updated</b>
                          <small>Medical team · 09:56 AM</small>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="preview-disclaimer">
                    Illustrative dashboard preview
                  </div>
                </div>
              </div>
            </div>

            <div className="floating-card floating-card-top">
              <span className="floating-icon">
                <ShieldCheck size={19} />
              </span>

              <div>
                <strong>Role-based access</strong>
                <small>For every hospital team</small>
              </div>

              <span className="floating-check">✓</span>
            </div>

            <div className="floating-card floating-card-bottom">
              <span className="floating-icon teal-icon">
                <HeartPulse size={19} />
              </span>

              <div>
                <strong>Connected patient care</strong>
                <small>Information in one place</small>
              </div>
            </div>
          </div>
        </div>

        <div className="hero-bottom-wave" />
      </section>

      {/* TRUST STRIP */}
      <section className="trust-strip">
        <div className="container trust-content">
          <span>ONE PLATFORM. EVERY ROLE IN YOUR HOSPITAL.</span>

          <div className="trust-roles">
            <div className="trust-role">
              <Stethoscope size={18} /> Doctors
            </div>

            <div className="trust-role">
              <HeartPulse size={18} /> Nurses
            </div>

            <div className="trust-role">
              <ClipboardList size={18} /> Reception
            </div>

            <div className="trust-role">
              <FlaskConical size={18} /> Laboratory
            </div>

            <div className="trust-role">
              <Pill size={18} /> Pharmacy
            </div>

            <div className="trust-role">
              <Building2 size={18} /> Administration
            </div>
          </div>
        </div>
      </section>

      {/* NEW PORTAL SELECTION SECTION */}
      <section
        className="portal-section section-padding"
        id="portals"
      >
        <div className="container">
          <div className="section-heading">
            <span className="section-kicker">
              ACCESS YOUR WORKSPACE
            </span>

            <h2>
              Choose your <span>MedCore portal.</span>
            </h2>

            <p>
              Select the portal that matches your role to access the
              right healthcare workspace.
            </p>
          </div>

          <div className="portal-grid">
            {/* PATIENT PORTAL */}
            <article className="portal-card">
              <span className="portal-icon">
                <UserRound size={27} />
              </span>

              <h3>Patient Portal</h3>

              <p>
                Access your healthcare information, appointments,
                medical records and personal profile.
              </p>

              <div className="portal-actions">
                <Link
                  href="/login"
                  className="button button-outline"
                >
                  Patient Login
                </Link>

                <Link
                  href="/register"
                  className="button button-primary"
                >
                  Register <ArrowRight size={15} />
                </Link>
              </div>
            </article>

            {/* HOSPITAL AND STAFF PORTAL */}
            <article className="portal-card">
              <span className="portal-icon">
                <Hospital size={27} />
              </span>

              <h3>Hospital &amp; Staff Portal</h3>

              <p>
                Manage hospital operations, patient workflows,
                appointments and staff responsibilities.
              </p>

              <div className="portal-actions">
                <Link
                  href="/login"
                  className="button button-outline"
                >
                  Staff Login
                </Link>

                <Link
                  href="/register"
                  className="button button-primary"
                >
                  Register <ArrowRight size={15} />
                </Link>
              </div>
            </article>

            {/* SUPER ADMIN PORTAL */}
            <article className="portal-card portal-admin-card">
              <span className="portal-icon">
                <ShieldCheck size={27} />
              </span>

              <div className="portal-restricted">
                <span>RESTRICTED ACCESS</span>
              </div>

              <h3>Super Admin Portal</h3>

              <p>
                Access central platform administration, manage
                hospitals and oversee the MedCore platform.
              </p>

              <div className="portal-actions">
                {!hasSuperAdmin && (
                  <Link
                    href="/super-admin/register"
                    className="button button-primary"
                  >
                    Register
                    <ArrowRight size={16} />
                  </Link>
                )}

                <Link
                  href="/super-admin/login"
                  className="button button-secondary"
                >
                  Login
                  <ArrowRight size={16} />
                </Link>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* FEATURES SECTION */}
      <section
        className="features-section section-padding"
        id="features"
      >
        <div className="container">
          <div className="section-heading">
            <span className="section-kicker">
              THE MEDCORE PLATFORM
            </span>

            <h2>
              Everything your hospital needs,{" "}
              <span>working together.</span>
            </h2>

            <p>
              Bring essential hospital workflows into one organised
              system built around the people who deliver and receive care.
            </p>
          </div>

          <div className="feature-grid">
            {features.map(({ icon: Icon, title, text }) => (
              <article className="feature-card" key={title}>
                <span className="feature-icon">
                  <Icon size={23} />
                </span>

                <h3>{title}</h3>
                <p>{text}</p>

                <a className="feature-link" href="#workflow">
                  Explore the workflow <ArrowRight size={14} />
                </a>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* WORKFLOW SECTION */}
      <section
        className="workflow-section section-padding"
        id="workflow"
      >
        <div className="container workflow-grid">
          <div className="workflow-copy">
            <span className="section-kicker">
              A CONNECTED WORKFLOW
            </span>

            <h2>
              Less time navigating systems.{" "}
              <span>More time for care.</span>
            </h2>

            <p>
              MedCore brings the people and processes of a hospital
              closer together. Each role gets a focused workspace
              while information moves through a shared management platform.
            </p>

            <div className="workflow-points">
              <div>
                <span>
                  <LockKeyhole size={19} />
                </span>

                <div>
                  <b>Role-aware access</b>
                  <small>
                    Workspaces designed around responsibilities and permissions.
                  </small>
                </div>
              </div>

              <div>
                <span>
                  <CheckCircle2 size={19} />
                </span>

                <div>
                  <b>Organised information</b>
                  <small>
                    Keep essential patient and operational details connected.
                  </small>
                </div>
              </div>

              <div>
                <span>
                  <Activity size={19} />
                </span>

                <div>
                  <b>Clearer daily operations</b>
                  <small>
                    Support smoother coordination across hospital teams.
                  </small>
                </div>
              </div>
            </div>

            <Link
              href="#portals"
              className="button button-primary"
            >
              Explore MedCore <ArrowRight size={16} />
            </Link>
          </div>

          <div className="workflow-art">
            <div className="workflow-circle circle-one" />
            <div className="workflow-circle circle-two" />

            <div className="workflow-center">
              <HeartPulse size={43} />
            </div>

            <div className="workflow-node node-one">
              <Users size={22} />
              <span>Patients</span>
            </div>

            <div className="workflow-node node-two">
              <Stethoscope size={22} />
              <span>Clinical team</span>
            </div>

            <div className="workflow-node node-three">
              <ClipboardList size={22} />
              <span>Operations</span>
            </div>

            <div className="workflow-node node-four">
              <CalendarDays size={22} />
              <span>Appointments</span>
            </div>
          </div>
        </div>
      </section>

      {/* CTA SECTION */}
      <section className="cta-section" id="about">
        <div className="container cta-content">
          <div>
            <span className="section-kicker">
              YOUR HOSPITAL, CONNECTED
            </span>

            <h2>
              Make every hospital workflow feel more organised.
            </h2>

            <p>
              Start with a role-based MedCore account and explore
              a more connected way to manage care.
            </p>
          </div>

          <Link
            href={user ? dashboardHref : "#portals"}
            className="button button-white"
          >
            {user ? "Open dashboard" : "Choose your portal"}
            <ArrowRight size={17} />
          </Link>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="site-footer">
        <div className="container footer-main">
          <div className="footer-brand">
            <Link href="/" className="brand">
              <span className="brand-icon">
                <HeartPulse size={24} />
              </span>

              <span>
                MedCore<span className="brand-accent"> HMS</span>
              </span>
            </Link>

            <p>
              A connected hospital management platform designed to
              bring patient care, teams and everyday operations together.
            </p>
          </div>

          <div className="footer-column">
            <strong>Platform</strong>
            <a href="#features">Features</a>
            <a href="#workflow">How it works</a>
            <Link href={dashboardHref}>Dashboard</Link>
          </div>

          <div className="footer-column">
            <strong>Account</strong>
            <Link href="#portals">Log in</Link>
            <Link href="#portals">Register</Link>
            <Link href="/forgot-password">Forgot password</Link>
          </div>

          <div className="footer-column">
            <strong>Explore</strong>
            <a href="#about">About MedCore</a>
            <a href="#features">Hospital workflows</a>
            <Link href="/super-admin/login">Super Admin</Link>
          </div>
        </div>

        <div className="container footer-bottom">
          <span>© 2026 MedCore HMS. All rights reserved.</span>
          <span>
            Hospital Management System · Project Demonstration
          </span>
        </div>
      </footer>
    </main>
  );
}
