import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { GraduationCap, Lock, Mail, AlertCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../components/Toast";
import api from "../services/api";

interface LoginErrors {
  email?: string;
  password?: string;
}

export const Login: React.FC = () => {
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [errors, setErrors] = useState<LoginErrors>({});
  const [submitting, setSubmitting] = useState<boolean>(false);

  const { login } = useAuth();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const validateLogin = (): boolean => {
    const tempErrors: LoginErrors = {};
    let isValid = true;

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
    }

    setErrors(tempErrors);
    return isValid;
  };

  const handleLoginSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    if (!validateLogin()) {
      return;
    }

    try {
      setSubmitting(true);
      const response = await api.post<{ access_token: string }>("/login", {
        email,
        password,
      });

      await login(response.data.access_token);
      showToast("Access granted. Welcome to EduTrack!", "success");
      navigate("/");
    } catch (err: unknown) {
      let errMsg = "Incorrect email or password";
      if (err && typeof err === "object" && "response" in err) {
        const axiosError = err as { response: { status: number; data?: { detail?: string } } };
        if (axiosError.response.status === 422) {
          errMsg = "Invalid email format or password requirements";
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
      <div className="card" style={{ maxWidth: "400px", width: "100%", padding: "32px" }}>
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
          <h2 style={{ fontSize: "1.5rem", fontWeight: 700, marginBottom: "6px" }}>Portal Login</h2>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.85rem" }}>
            Enter your credentials to access your dashboard.
          </p>
        </div>

        <form onSubmit={handleLoginSubmit} noValidate>
          <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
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

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: "100%", marginTop: "6px", padding: "12px" }}
              disabled={submitting}
            >
              <span>{submitting ? "Authorizing..." : "Login"}</span>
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
          Don't have an account?{" "}
          <Link to="/signup" style={{ color: "var(--primary)", textDecoration: "none" }}>
            Sign Up
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
