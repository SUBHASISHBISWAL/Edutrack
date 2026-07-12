import React, { useState } from "react";
import { Lock, Shield, Eye, EyeOff, Check, Clock, Globe } from "lucide-react";
import { useToast } from "../components/Toast";
import api from "../services/api";

export const Settings: React.FC = () => {
  const [currentPassword, setCurrentPassword] = useState<string>("");
  const [newPassword, setNewPassword] = useState<string>("");
  const [confirmPassword, setConfirmPassword] = useState<string>("");
  const [showCurrent, setShowCurrent] = useState<boolean>(false);
  const [showNew, setShowNew] = useState<boolean>(false);
  const [showConfirm, setShowConfirm] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [tfaEnabled, setTfaEnabled] = useState<boolean>(false);

  const { showToast } = useToast();

  const hasMinLength: boolean = newPassword.length >= 8;
  const hasUpperCase: boolean = /[A-Z]/.test(newPassword);
  const hasLowerCase: boolean = /[a-z]/.test(newPassword);
  const hasDigit: boolean = /[0-9]/.test(newPassword);
  const passwordsMatch: boolean = newPassword !== "" && newPassword === confirmPassword;

  const handlePasswordSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    setError("");

    if (!currentPassword) {
      setError("Current password is required");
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

      showToast("Password updated successfully!", "success");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err: unknown) {
      let errMsg = "Failed to update password. Please check your credentials.";
      if (err && typeof err === "object" && "response" in err) {
        const axiosError = err as { response: { data?: { detail?: string } } };
        if (axiosError.response.data?.detail) {
          errMsg = axiosError.response.data.detail;
        }
      }
      setError(errMsg);
      showToast(errMsg, "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ animation: "fadeIn 0.4s ease-out" }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Account Settings</h1>
          <p className="page-subtitle">Configure your password security, two-factor logins, and view connection audits.</p>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: "24px", alignItems: "flex-start" }}>
        {/* Left Column: Change Password */}
        <div className="card">
          <h3 style={{ fontSize: "1.1rem", fontWeight: 700, marginBottom: "20px", display: "flex", alignItems: "center", gap: "8px" }}>
            <Lock size={18} style={{ color: "var(--primary)" }} />
            Update Password
          </h3>

          <form onSubmit={(e): void => { handlePasswordSubmit(e); }} noValidate>
            <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
              {error && (
                <div style={{ background: "var(--danger-glow)", border: "1px solid rgba(239,68,68,0.2)", padding: "10px 14px", borderRadius: "8px", color: "var(--danger)", fontSize: "0.85rem" }}>
                  {error}
                </div>
              )}

              {/* Current Password */}
              <div className="form-group">
                <label className="form-label" htmlFor="current-password">Current Password</label>
                <div style={{ position: "relative" }}>
                  <Lock size={14} style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)", color: "var(--text-secondary)" }} />
                  <input
                    type={showCurrent ? "text" : "password"}
                    id="current-password"
                    className="form-input"
                    value={currentPassword}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>): void => setCurrentPassword(e.target.value)}
                    disabled={submitting}
                    style={{ paddingLeft: "42px", paddingRight: "42px" }}
                  />
                  <button type="button" onClick={() => setShowCurrent(!showCurrent)} style={{ position: "absolute", right: "12px", top: "50%", transform: "translateY(-50%)", background: "none", border: "none", color: "var(--text-secondary)", cursor: "pointer" }}>
                    {showCurrent ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
              </div>

              {/* New Password */}
              <div className="form-group">
                <label className="form-label" htmlFor="new-password">New Password</label>
                <div style={{ position: "relative" }}>
                  <Lock size={14} style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)", color: "var(--text-secondary)" }} />
                  <input
                    type={showNew ? "text" : "password"}
                    id="new-password"
                    className="form-input"
                    value={newPassword}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>): void => setNewPassword(e.target.value)}
                    disabled={submitting}
                    style={{ paddingLeft: "42px", paddingRight: "42px" }}
                  />
                  <button type="button" onClick={() => setShowNew(!showNew)} style={{ position: "absolute", right: "12px", top: "50%", transform: "translateY(-50%)", background: "none", border: "none", color: "var(--text-secondary)", cursor: "pointer" }}>
                    {showNew ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
              </div>

              {/* Confirm Password */}
              <div className="form-group">
                <label className="form-label" htmlFor="confirm-password">Confirm New Password</label>
                <div style={{ position: "relative" }}>
                  <Lock size={14} style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)", color: "var(--text-secondary)" }} />
                  <input
                    type={showConfirm ? "text" : "password"}
                    id="confirm-password"
                    className="form-input"
                    value={confirmPassword}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>): void => setConfirmPassword(e.target.value)}
                    disabled={submitting}
                    style={{ paddingLeft: "42px", paddingRight: "42px" }}
                  />
                  <button type="button" onClick={() => setShowConfirm(!showConfirm)} style={{ position: "absolute", right: "12px", top: "50%", transform: "translateY(-50%)", background: "none", border: "none", color: "var(--text-secondary)", cursor: "pointer" }}>
                    {showConfirm ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
              </div>

              {/* Password complexity metrics */}
              <div style={{ fontSize: "0.8rem", color: "var(--text-secondary)", display: "flex", flexDirection: "column", gap: "6px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: "14px", height: "14px", borderRadius: "50%", backgroundColor: hasMinLength ? "var(--success-glow)" : "rgba(255,255,255,0.05)", color: hasMinLength ? "var(--success)" : "var(--text-muted)" }}>
                    <Check size={10} />
                  </span>
                  <span>Minimum 8 characters</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: "14px", height: "14px", borderRadius: "50%", backgroundColor: hasUpperCase && hasLowerCase && hasDigit ? "var(--success-glow)" : "rgba(255,255,255,0.05)", color: hasUpperCase && hasLowerCase && hasDigit ? "var(--success)" : "var(--text-muted)" }}>
                    <Check size={10} />
                  </span>
                  <span>Contains uppercase, lowercase, and number</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: "14px", height: "14px", borderRadius: "50%", backgroundColor: passwordsMatch ? "var(--success-glow)" : "rgba(255,255,255,0.05)", color: passwordsMatch ? "var(--success)" : "var(--text-muted)" }}>
                    <Check size={10} />
                  </span>
                  <span>Passwords match</span>
                </div>
              </div>

              <button type="submit" className="btn btn-primary" style={{ padding: "12px", width: "100%", marginTop: "6px" }} disabled={submitting}>
                <span>Save Password Changes</span>
              </button>
            </div>
          </form>
        </div>

        {/* Right Column: Security Audits & MFA */}
        <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
          {/* Two-Factor Authentication */}
          <div className="card">
            <h3 style={{ fontSize: "1.1rem", fontWeight: 700, marginBottom: "12px", display: "flex", alignItems: "center", gap: "8px" }}>
              <Shield size={18} style={{ color: "var(--secondary)" }} />
              Security Settings
            </h3>
            <p style={{ color: "var(--text-secondary)", fontSize: "0.85rem", lineHeight: "1.5", marginBottom: "18px" }}>
              Add an extra layer of protection to your student account by configuring Two-Factor Authentication.
            </p>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 16px", background: "rgba(255,255,255,0.01)", border: "1px solid var(--border-color)", borderRadius: "var(--radius-md)" }}>
              <div>
                <h4 style={{ fontSize: "0.9rem", fontWeight: 600 }}>Two-Factor Auth (MFA)</h4>
                <span style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>Verify logins via email passcodes.</span>
              </div>
              <button
                type="button"
                onClick={() => setTfaEnabled(!tfaEnabled)}
                className={`btn ${tfaEnabled ? "btn-primary" : "btn-secondary"}`}
                style={{ fontSize: "0.8rem", padding: "6px 14px" }}
              >
                {tfaEnabled ? "Enabled" : "Configure"}
              </button>
            </div>
          </div>

          {/* Connection Audits */}
          <div className="card">
            <h3 style={{ fontSize: "1.1rem", fontWeight: 700, marginBottom: "16px", display: "flex", alignItems: "center", gap: "8px" }}>
              <Globe size={18} style={{ color: "var(--success)" }} />
              Security Connection Logs
            </h3>
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {[
                { time: "Just now", device: "Chrome / Windows 10", ip: "127.0.0.1 (Current)" },
                { time: "3 hours ago", device: "Safari / iOS 17", ip: "192.168.1.45" },
                { time: "Yesterday", device: "Firefox / MacOS 14", ip: "203.0.113.195" },
              ].map((log, index) => (
                <div key={index} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "0.8rem", paddingBottom: "10px", borderBottom: index < 2 ? "1px solid var(--border-color)" : "none" }}>
                  <div>
                    <h4 style={{ fontWeight: 600, color: "#fff" }}>{log.device}</h4>
                    <span style={{ color: "var(--text-secondary)" }}>{log.ip}</span>
                  </div>
                  <span style={{ color: "var(--text-muted)", fontSize: "0.75rem" }}>{log.time}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
