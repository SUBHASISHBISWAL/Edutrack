import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { GraduationCap, Lock, Mail, User, AlertCircle } from "lucide-react";
import api from "../services/api";
import { useToast } from "../components/Toast";

interface SignupErrors {
  name?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
}

export const Signup: React.FC = () => {
  const [name, setName] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [confirmPassword, setConfirmPassword] = useState<string>("");
  const [role] = useState<"admin" | "student">("admin");

  const [errors, setErrors] = useState<SignupErrors>({});
  const [submitting, setSubmitting] = useState<boolean>(false);

  const navigate = useNavigate();
  const { showToast } = useToast();

  const validateSignup = (): boolean => {
    const tempErrors: SignupErrors = {};
    let isValid = true;

    if (!name.trim()) {
      tempErrors.name = "Full name is required";
      isValid = false;
    }

    const emailRegex: RegExp = /^[\w\.-]+@[\w\.-]+\.\w+$/;
    if (!email.trim()) {
      tempErrors.email = "Email address is required";
      isValid = false;
    } else if (!emailRegex.test(email.trim())) {
      tempErrors.email = "Please enter a valid email address";
      isValid = false;
    }

    if (!password) {
      tempErrors.password = "Password is required";
      isValid = false;
    } else if (password.length < 6) {
      tempErrors.password = "Password must be at least 6 characters long";
      isValid = false;
    }

    if (password !== confirmPassword) {
      tempErrors.confirmPassword = "Passwords do not match";
      isValid = false;
    }

    setErrors(tempErrors);
    return isValid;
  };

  const handleSignupSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    if (!validateSignup()) {
      return;
    }

    try {
      setSubmitting(true);
      await api.post("/signup", {
        name,
        email,
        password,
        role,
      });

      showToast("Account registered successfully! Please login.", "success");
      navigate("/login");
    } catch (err: unknown) {
      let errMsg = "Registration failed. Please check details.";
      if (err && typeof err === "object" && "response" in err) {
        const axiosError = err as { response: { status: number; data?: { detail?: string } } };
        if (axiosError.response.status === 409) {
          setErrors((prev) => ({ ...prev, email: "This email is already registered" }));
          errMsg = "Signup failed: Email already registered";
        } else if (axiosError.response.data?.detail) {
          errMsg = axiosError.response.data.detail;
        }
      }
      showToast(errMsg, "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "75vh",
      }}
    >
      <div className="card" style={{ maxWidth: "440px", width: "100%", padding: "32px" }}>
        <div style={{ textAlign: "center", marginBottom: "28px" }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              width: "48px",
              height: "48px",
              background: "linear-gradient(135deg, var(--primary), var(--secondary))",
              borderRadius: "var(--radius-md)",
              color: "#fff",
              marginBottom: "12px",
              boxShadow: "0 8px 16px var(--primary-glow)",
            }}
          >
            <GraduationCap size={24} />
          </div>
          <h2 style={{ fontSize: "1.5rem", fontWeight: 700, marginBottom: "6px" }}>
            Administrator Signup
          </h2>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.85rem", lineHeight: "1.4" }}>
            Register the primary system administrator account. Student accounts must be created by an administrator.
          </p>
        </div>

        <form onSubmit={handleSignupSubmit} noValidate>
          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>

            {/* Name */}
            <div className="form-group">
              <label className="form-label" htmlFor="name">
                Full Name
              </label>
              <div style={{ position: "relative" }}>
                <User
                  size={16}
                  style={{
                    position: "absolute",
                    left: "14px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    color: "var(--text-secondary)",
                  }}
                />
                <input
                  type="text"
                  id="name"
                  className="form-input"
                  placeholder="John Doe"
                  value={name}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>): void =>
                    setName(e.target.value)
                  }
                  disabled={submitting}
                  style={{ paddingLeft: "42px" }}
                />
              </div>
              {errors.name && (
                <span className="form-error-msg">
                  <AlertCircle size={14} />
                  {errors.name}
                </span>
              )}
            </div>

            {/* Email */}
            <div className="form-group">
              <label className="form-label" htmlFor="email">
                Email Address
              </label>
              <div style={{ position: "relative" }}>
                <Mail
                  size={16}
                  style={{
                    position: "absolute",
                    left: "14px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    color: "var(--text-secondary)",
                  }}
                />
                <input
                  type="email"
                  id="email"
                  className="form-input"
                  placeholder="john.doe@example.com"
                  value={email}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>): void =>
                    setEmail(e.target.value)
                  }
                  disabled={submitting}
                  style={{ paddingLeft: "42px" }}
                />
              </div>
              {errors.email && (
                <span className="form-error-msg">
                  <AlertCircle size={14} />
                  {errors.email}
                </span>
              )}
            </div>

            {/* Password */}
            <div className="form-group">
              <label className="form-label" htmlFor="password">
                Password
              </label>
              <div style={{ position: "relative" }}>
                <Lock
                  size={16}
                  style={{
                    position: "absolute",
                    left: "14px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    color: "var(--text-secondary)",
                  }}
                />
                <input
                  type="password"
                  id="password"
                  className="form-input"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>): void =>
                    setPassword(e.target.value)
                  }
                  disabled={submitting}
                  style={{ paddingLeft: "42px" }}
                />
              </div>
              {errors.password && (
                <span className="form-error-msg">
                  <AlertCircle size={14} />
                  {errors.password}
                </span>
              )}
            </div>

            {/* Confirm Password */}
            <div className="form-group">
              <label className="form-label" htmlFor="confirmPassword">
                Confirm Password
              </label>
              <div style={{ position: "relative" }}>
                <Lock
                  size={16}
                  style={{
                    position: "absolute",
                    left: "14px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    color: "var(--text-secondary)",
                  }}
                />
                <input
                  type="password"
                  id="confirmPassword"
                  className="form-input"
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>): void =>
                    setConfirmPassword(e.target.value)
                  }
                  disabled={submitting}
                  style={{ paddingLeft: "42px" }}
                />
              </div>
              {errors.confirmPassword && (
                <span className="form-error-msg">
                  <AlertCircle size={14} />
                  {errors.confirmPassword}
                </span>
              )}
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: "100%", marginTop: "8px", padding: "12px" }}
              disabled={submitting}
            >
              <span>{submitting ? "Signing up..." : "Sign Up"}</span>
            </button>
          </div>
        </form>

        <p
          style={{
            textAlign: "center",
            marginTop: "24px",
            fontSize: "0.85rem",
            color: "var(--text-secondary)",
          }}
        >
          Already have an account?{" "}
          <Link to="/login" style={{ color: "var(--primary)", textDecoration: "none" }}>
            Access Portal
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Signup;
