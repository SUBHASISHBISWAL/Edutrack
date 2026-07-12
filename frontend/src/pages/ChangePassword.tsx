import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Lock, ShieldAlert, AlertCircle, Eye, EyeOff, Check } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../components/Toast";
import api from "../services/api";

export const ChangePassword: React.FC = () => {
  const [currentPassword, setCurrentPassword] = useState<string>("");
  const [newPassword, setNewPassword] = useState<string>("");
  const [confirmPassword, setConfirmPassword] = useState<string>("");
  const [showCurrent, setShowCurrent] = useState<boolean>(false);
  const [showNew, setShowNew] = useState<boolean>(false);
  const [showConfirm, setShowConfirm] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [submitting, setSubmitting] = useState<boolean>(false);

  const { refreshUser, logout, user } = useAuth();
  const navigate = useNavigate();
  const { showToast } = useToast();

  // Strong password checks
  const hasMinLength: boolean = newPassword.length >= 8;
  const hasUpperCase: boolean = /[A-Z]/.test(newPassword);
  const hasLowerCase: boolean = /[a-z]/.test(newPassword);
  const hasDigit: boolean = /[0-9]/.test(newPassword);
  const passwordsMatch: boolean = newPassword !== "" && newPassword === confirmPassword;

  const handlePasswordSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    setError("");

    if (!currentPassword) {
      setError("Current temporary password is required");
      return;
    }

    if (!hasMinLength) {
      setError("New password must be at least 8 characters long");
      return;
    }

    if (!hasUpperCase || !hasLowerCase || !hasDigit) {
      setError("New password must contain uppercase, lowercase, and numeric characters");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    try {
      setSubmitting(true);
      await api.post("/profile/change-password", {
        current_password: currentPassword,
        new_password: newPassword,
        confirm_password: confirmPassword,
      });

      showToast("Password updated successfully! Welcome to your dashboard.", "success");
      await refreshUser();
      navigate("/");
    } catch (err: unknown) {
      let errMsg = "Failed to update password. Please check credentials.";
      if (err && typeof err === "object" && "response" in err) {
        const axiosError = err as { response: { data?: { detail?: string } } };
        if (axiosError.response.data?.detail) {
          errMsg = axiosError.response.data.detail;
        }
      }
      showToast(errMsg, "error");
      setError(errMsg);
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
        minHeight: "85vh",
        padding: "20px",
      }}
    >
      <div className="card" style={{ maxWidth: "480px", width: "100%", padding: "36px" }}>
        <div style={{ textAlign: "center", marginBottom: "28px" }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              width: "56px",
              height: "56px",
              background: "linear-gradient(135deg, var(--warning), var(--danger))",
              borderRadius: "var(--radius-md)",
              color: "#fff",
              marginBottom: "16px",
              boxShadow: "0 8px 16px var(--warning-glow)",
            }}
          >
            <ShieldAlert size={28} />
          </div>
          <h2 style={{ fontSize: "1.5rem", fontWeight: 700, marginBottom: "8px" }}>
            Secure Your Account
          </h2>
          <div
            style={{
              background: "rgba(245, 158, 11, 0.08)",
              border: "1px solid rgba(245, 158, 11, 0.15)",
              borderRadius: "var(--radius-md)",
              padding: "12px",
              fontSize: "0.85rem",
              color: "var(--warning)",
              textAlign: "left",
              lineHeight: "1.45",
              marginBottom: "16px",
            }}
          >
            <strong>Security Notice:</strong> Welcome to EduTrack, <strong>{user?.name || "Student"}</strong>! This is your first login. To protect your student account records, you must replace the administrative temporary password with a secure personal password.
          </div>
        </div>

        <form onSubmit={(e): void => { handlePasswordSubmit(e); }} noValidate>
          <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
            {error && (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  background: "var(--danger-glow)",
                  border: "1px solid rgba(239, 68, 68, 0.2)",
                  padding: "12px 16px",
                  borderRadius: "var(--radius-md)",
                  color: "var(--danger)",
                  fontSize: "0.85rem",
                }}
              >
                <AlertCircle size={16} style={{ flexShrink: 0 }} />
                <span>{error}</span>
              </div>
            )}

            {/* Current Password */}
            <div className="form-group">
              <label className="form-label" htmlFor="current-password">
                Current Temporary Password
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
                  type={showCurrent ? "text" : "password"}
                  id="current-password"
                  className="form-input"
                  placeholder="Enter current temporary password"
                  value={currentPassword}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>): void =>
                    setCurrentPassword(e.target.value)
                  }
                  disabled={submitting}
                  style={{ paddingLeft: "42px", paddingRight: "42px" }}
                />
                <button
                  type="button"
                  onClick={(): void => setShowCurrent(!showCurrent)}
                  style={{
                    position: "absolute",
                    right: "12px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    background: "none",
                    border: "none",
                    color: "var(--text-secondary)",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                  }}
                >
                  {showCurrent ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* New Password */}
            <div className="form-group">
              <label className="form-label" htmlFor="new-password">
                New Password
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
                  type={showNew ? "text" : "password"}
                  id="new-password"
                  className="form-input"
                  placeholder="Choose a strong password"
                  value={newPassword}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>): void =>
                    setNewPassword(e.target.value)
                  }
                  disabled={submitting}
                  style={{ paddingLeft: "42px", paddingRight: "42px" }}
                />
                <button
                  type="button"
                  onClick={(): void => setShowNew(!showNew)}
                  style={{
                    position: "absolute",
                    right: "12px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    background: "none",
                    border: "none",
                    color: "var(--text-secondary)",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                  }}
                >
                  {showNew ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Confirm Password */}
            <div className="form-group">
              <label className="form-label" htmlFor="confirm-password">
                Confirm New Password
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
                  type={showConfirm ? "text" : "password"}
                  id="confirm-password"
                  className="form-input"
                  placeholder="Repeat new password"
                  value={confirmPassword}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>): void =>
                    setConfirmPassword(e.target.value)
                  }
                  disabled={submitting}
                  style={{ paddingLeft: "42px", paddingRight: "42px" }}
                />
                <button
                  type="button"
                  onClick={(): void => setShowConfirm(!showConfirm)}
                  style={{
                    position: "absolute",
                    right: "12px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    background: "none",
                    border: "none",
                    color: "var(--text-secondary)",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                  }}
                >
                  {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Strength Checker Visual Indicators */}
            <div style={{ fontSize: "0.8rem", color: "var(--text-secondary)", display: "flex", flexDirection: "column", gap: "6px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: "14px",
                    height: "14px",
                    borderRadius: "50%",
                    backgroundColor: hasMinLength ? "var(--success-glow)" : "rgba(255,255,255,0.05)",
                    color: hasMinLength ? "var(--success)" : "var(--text-muted)",
                  }}
                >
                  <Check size={10} />
                </span>
                <span>Minimum 8 characters</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: "14px",
                    height: "14px",
                    borderRadius: "50%",
                    backgroundColor: hasUpperCase && hasLowerCase && hasDigit ? "var(--success-glow)" : "rgba(255,255,255,0.05)",
                    color: hasUpperCase && hasLowerCase && hasDigit ? "var(--success)" : "var(--text-muted)",
                  }}
                >
                  <Check size={10} />
                </span>
                <span>Contains uppercase, lowercase, and a number</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: "14px",
                    height: "14px",
                    borderRadius: "50%",
                    backgroundColor: passwordsMatch ? "var(--success-glow)" : "rgba(255,255,255,0.05)",
                    color: passwordsMatch ? "var(--success)" : "var(--text-muted)",
                  }}
                >
                  <Check size={10} />
                </span>
                <span>Passwords match</span>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: "100%", marginTop: "8px", padding: "12px" }}
              disabled={submitting}
            >
              <span>{submitting ? "Updating Password..." : "Update Password & Continue"}</span>
            </button>

            <button
              type="button"
              className="btn btn-secondary"
              onClick={logout}
              style={{ width: "100%", padding: "12px" }}
              disabled={submitting}
            >
              <span>Sign Out</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ChangePassword;
