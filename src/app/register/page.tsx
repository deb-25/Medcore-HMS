
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  UserRound,
  Building2,
  Stethoscope,
  HeartPulse,
  ClipboardList,
  FlaskConical,
  Pill,
  Calculator,
  Eye,
  EyeOff,
  CheckCircle2,
} from "lucide-react";

import AuthLayout from "@/components/shared/auth-layout";
import { useAuth, type RegistrationRole } from "@/context/auth-context";

const roleOptions = [
  {
    id: "patient" as const,
    title: "Patient",
    description: "Book appointments and access your health records.",
    icon: UserRound,
    group: "Personal access",
  },
  {
    id: "hospital_admin" as const,
    title: "Hospital Admin",
    description: "Register a hospital and manage its operations.",
    icon: Building2,
    group: "Hospital management",
  },
  {
    id: "doctor" as const,
    title: "Doctor",
    description: "Manage consultations, prescriptions and patient records.",
    icon: Stethoscope,
    group: "Hospital staff",
  },
  {
    id: "nurse" as const,
    title: "Nurse",
    description: "Manage patient vitals and nursing activities.",
    icon: HeartPulse,
    group: "Hospital staff",
  },
  {
    id: "receptionist" as const,
    title: "Receptionist",
    description: "Manage patient registration and appointments.",
    icon: ClipboardList,
    group: "Hospital staff",
  },
  {
    id: "lab_technician" as const,
    title: "Lab Technician",
    description: "Manage laboratory orders and test results.",
    icon: FlaskConical,
    group: "Hospital staff",
  },
  {
    id: "pharmacist" as const,
    title: "Pharmacist",
    description: "Manage prescriptions and medicine inventory.",
    icon: Pill,
    group: "Hospital staff",
  },
  {
    id: "accountant" as const,
    title: "Accountant",
    description: "Manage invoices, payments and financial reports.",
    icon: Calculator,
    group: "Hospital staff",
  },
];

export default function RegisterPage() {
  const { registerAccount } = useAuth();

  const [selectedRole, setSelectedRole] =
    useState<RegistrationRole | null>(null);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [hospitalName, setHospitalName] = useState("");
  const [hospitalCode, setHospitalCode] = useState("");
  const [employeeId, setEmployeeId] = useState("");
  const [termsAccepted, setTermsAccepted] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isPatient = selectedRole === "patient";
  const isHospitalAdmin = selectedRole === "hospital_admin";

  const isStaff =
    selectedRole !== null && !isPatient && !isHospitalAdmin;

  const selectedRoleTitle = roleOptions.find(
    (role) => role.id === selectedRole
  )?.title;

  const resetForm = () => {
    setFullName("");
    setEmail("");
    setPhone("");
    setPassword("");
    setConfirmPassword("");
    setHospitalName("");
    setHospitalCode("");
    setEmployeeId("");
    setTermsAccepted(false);
    setShowPassword(false);
    setShowConfirmPassword(false);
    setError("");
    setSuccess("");
  };

  const selectRole = (role: RegistrationRole) => {
    resetForm();
    setSelectedRole(role);
  };

  const passwordIsValid =
    password.length >= 8 &&
    /[A-Z]/.test(password) &&
    /[a-z]/.test(password) &&
    /[0-9]/.test(password) &&
    /[^A-Za-z0-9]/.test(password);

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!selectedRole) {
      setError("Please select an account type.");
      return;
    }

    if (!fullName.trim() || !email.trim() || !phone.trim()) {
      setError("Please complete all required fields.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!/^[0-9+\-\s()]{8,20}$/.test(phone.trim())) {
      setError("Please enter a valid phone number.");
      return;
    }

    if (!passwordIsValid) {
      setError(
        "Password must contain at least 8 characters, uppercase and lowercase letters, a number and a special character."
      );
      return;
    }

    if (password !== confirmPassword) {
      setError("Your passwords do not match.");
      return;
    }

    if (isHospitalAdmin && !hospitalName.trim()) {
      setError("Please enter your hospital name.");
      return;
    }

    if (isStaff && !hospitalCode.trim()) {
      setError("Please enter your hospital name or hospital code.");
      return;
    }

    if (!termsAccepted) {
      setError(
        "Please accept the Terms of Service and Privacy Policy."
      );
      return;
    }

    try {
      setIsSubmitting(true);

      const result = await registerAccount({
        fullName,
        email,
        phone,
        password,
        role: selectedRole,
        hospitalName,
        hospitalCode,
        employeeId,
      });

      if (result === "exists") {
        setError(
          "An account with this email already exists. Please sign in or use Forgot Password."
        );
        return;
      }

      if (result === "created") {
        setSuccess(
          "Your patient account has been successfully created. You can now sign in using your registered email and password."
        );
      } else {
        setSuccess(
          isHospitalAdmin
            ? "Your hospital onboarding request has been submitted. A Super Admin must approve it before you can access the system."
            : "Your staff access request has been submitted. Your Hospital Admin must approve it before you can access the system."
        );
      }
    } catch (err) {
      console.error("Registration error:", err);

      setError(
        "Something went wrong while creating your account. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Choose how you want to access MedCore HMS."
      footerText="Already have an account?"
      footerLinkText="Sign in"
      footerLink="/login"
    >
      {!selectedRole ? (
        <div className="role-selection">
          <div className="role-selection-heading">
            <h2>Select your account type</h2>
            <p>
              Choose the role that best describes how you will use
              MedCore HMS.
            </p>
          </div>

          <div className="role-group-label">
            PERSONAL ACCESS
          </div>

          <div className="role-grid">
            {roleOptions
              .filter(
                (role) => role.group === "Personal access"
              )
              .map((role) => {
                const Icon = role.icon;

                return (
                  <button
                    type="button"
                    key={role.id}
                    className="role-card"
                    onClick={() => selectRole(role.id)}
                  >
                    <span className="role-icon">
                      <Icon size={22} />
                    </span>

                    <span className="role-card-content">
                      <strong>{role.title}</strong>
                      <small>{role.description}</small>
                    </span>

                    <ArrowRight
                      size={18}
                      className="role-arrow"
                    />
                  </button>
                );
              })}
          </div>

          <div className="role-group-label">
            HOSPITAL MANAGEMENT
          </div>

          <div className="role-grid">
            {roleOptions
              .filter(
                (role) => role.group === "Hospital management"
              )
              .map((role) => {
                const Icon = role.icon;

                return (
                  <button
                    type="button"
                    key={role.id}
                    className="role-card"
                    onClick={() => selectRole(role.id)}
                  >
                    <span className="role-icon">
                      <Icon size={22} />
                    </span>

                    <span className="role-card-content">
                      <strong>{role.title}</strong>
                      <small>{role.description}</small>
                    </span>

                    <ArrowRight
                      size={18}
                      className="role-arrow"
                    />
                  </button>
                );
              })}
          </div>

          <div className="role-group-label">
            HOSPITAL STAFF
          </div>

          <div className="role-grid">
            {roleOptions
              .filter(
                (role) => role.group === "Hospital staff"
              )
              .map((role) => {
                const Icon = role.icon;

                return (
                  <button
                    type="button"
                    key={role.id}
                    className="role-card"
                    onClick={() => selectRole(role.id)}
                  >
                    <span className="role-icon">
                      <Icon size={22} />
                    </span>

                    <span className="role-card-content">
                      <strong>{role.title}</strong>
                      <small>{role.description}</small>
                    </span>

                    <ArrowRight
                      size={18}
                      className="role-arrow"
                    />
                  </button>
                );
              })}
          </div>

          <p className="super-admin-note">
            Super Admin accounts are created through a separate
            secure platform setup process.
          </p>
        </div>
      ) : (
        <div className="register-form-wrapper">
          <button
            type="button"
            className="role-back-button"
            onClick={() => {
              resetForm();
              setSelectedRole(null);
            }}
          >
            <ArrowLeft size={16} />
            Change account type
          </button>

          <div className="selected-role-heading">
            <span className="selected-role-label">
              REGISTERING AS
            </span>

            <h2>{selectedRoleTitle}</h2>

            <p>
              {isPatient
                ? "Create your personal patient account."
                : isHospitalAdmin
                  ? "Submit your hospital onboarding details."
                  : "Request access to your hospital's MedCore workspace."}
            </p>
          </div>

          {success ? (
            <div className="registration-success">
              <CheckCircle2 size={42} />

              <h3>
                {isPatient
                  ? "Account created successfully!"
                  : "Request submitted"}
              </h3>

              <p>{success}</p>

              <Link href="/login" className="auth-submit">
                Continue to sign in
                <ArrowRight size={18} />
              </Link>

              <button
                type="button"
                className="register-again-button"
                onClick={() => {
                  resetForm();
                  setSelectedRole(null);
                }}
              >
                Register another account
              </button>
            </div>
          ) : (
            <form
              className="register-form"
              onSubmit={handleSubmit}
            >
              <div className="form-field">
                <label htmlFor="fullName">Full name</label>

                <input
                  id="fullName"
                  type="text"
                  placeholder="Enter your full name"
                  value={fullName}
                  onChange={(event) =>
                    setFullName(event.target.value)
                  }
                  autoComplete="name"
                  required
                />
              </div>

              <div className="form-field">
                <label htmlFor="email">Email address</label>

                <input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(event) =>
                    setEmail(event.target.value)
                  }
                  autoComplete="email"
                  required
                />
              </div>

              <div className="form-field">
                <label htmlFor="phone">Phone number</label>

                <input
                  id="phone"
                  type="tel"
                  placeholder="Enter your phone number"
                  value={phone}
                  onChange={(event) =>
                    setPhone(event.target.value)
                  }
                  autoComplete="tel"
                  required
                />
              </div>

              {isHospitalAdmin && (
                <>
                  <div className="form-field">
                    <label htmlFor="hospitalName">
                      Hospital name
                    </label>

                    <input
                      id="hospitalName"
                      type="text"
                      placeholder="Enter hospital or clinic name"
                      value={hospitalName}
                      onChange={(event) =>
                        setHospitalName(event.target.value)
                      }
                      required
                    />
                  </div>

                  <div className="registration-role-note">
                    Your request will remain pending until a Super
                    Admin reviews the hospital onboarding details.
                  </div>
                </>
              )}

              {isStaff && (
                <>
                  <div className="form-field">
                    <label htmlFor="hospitalCode">
                      Hospital name or hospital code
                    </label>

                    <input
                      id="hospitalCode"
                      type="text"
                      placeholder="Enter your hospital name or code"
                      value={hospitalCode}
                      onChange={(event) =>
                        setHospitalCode(event.target.value)
                      }
                      required
                    />
                  </div>

                  <div className="form-field">
                    <label htmlFor="employeeId">
                      Employee ID or invitation code
                      <span className="optional-label">
                        {" "} (if available)
                      </span>
                    </label>

                    <input
                      id="employeeId"
                      type="text"
                      placeholder="Enter your employee or invitation ID"
                      value={employeeId}
                      onChange={(event) =>
                        setEmployeeId(event.target.value)
                      }
                    />
                  </div>

                  <div className="registration-role-note">
                    Your hospital administrator must approve your
                    access request. Entering a hospital name does
                    not grant access.
                  </div>
                </>
              )}

              <div className="form-field">
                <label htmlFor="password">Password</label>

                <div className="register-password-wrap">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Create a strong password"
                    value={password}
                    onChange={(event) =>
                      setPassword(event.target.value)
                    }
                    autoComplete="new-password"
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

                <div className="password-requirements">
                  <span
                    className={
                      password.length >= 8 ? "valid" : ""
                    }
                  >
                    8+ characters
                  </span>

                  <span
                    className={
                      /[A-Z]/.test(password) ? "valid" : ""
                    }
                  >
                    Uppercase
                  </span>

                  <span
                    className={
                      /[a-z]/.test(password) ? "valid" : ""
                    }
                  >
                    Lowercase
                  </span>

                  <span
                    className={
                      /[0-9]/.test(password) ? "valid" : ""
                    }
                  >
                    Number
                  </span>

                  <span
                    className={
                      /[^A-Za-z0-9]/.test(password)
                        ? "valid"
                        : ""
                    }
                  >
                    Special character
                  </span>
                </div>
              </div>

              <div className="form-field">
                <label htmlFor="confirmPassword">
                  Confirm password
                </label>

                <div className="register-password-wrap">
                  <input
                    id="confirmPassword"
                    type={
                      showConfirmPassword ? "text" : "password"
                    }
                    placeholder="Re-enter your password"
                    value={confirmPassword}
                    onChange={(event) =>
                      setConfirmPassword(event.target.value)
                    }
                    autoComplete="new-password"
                    required
                  />

                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() =>
                      setShowConfirmPassword(
                        !showConfirmPassword
                      )
                    }
                    aria-label={
                      showConfirmPassword
                        ? "Hide password"
                        : "Show password"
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

              <label className="terms-row">
                <input
                  type="checkbox"
                  checked={termsAccepted}
                  onChange={(event) =>
                    setTermsAccepted(event.target.checked)
                  }
                />

                <span>
                  I agree to the Terms of Service and Privacy
                  Policy.
                </span>
              </label>

              {error && (
                <p className="auth-error">{error}</p>
              )}

              <button
                type="submit"
                className="auth-submit"
                disabled={isSubmitting}
              >
                {isSubmitting
                  ? "Creating account..."
                  : isPatient
                    ? "Create patient account"
                    : "Submit access request"}

                {!isSubmitting && <ArrowRight size={18} />}
              </button>

              <p className="registration-demo-note">
                Demo mode: your account is saved in this browser.
                Email verification and hospital approval workflows
                require backend integration.
              </p>
            </form>
          )}
        </div>
      )}
    </AuthLayout>
  );
}
