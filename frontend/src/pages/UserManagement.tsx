import React, { useEffect, useState } from "react";
import { Trash2, Shield, GraduationCap, UserX, UserCheck, KeyRound } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../components/Toast";
import { Spinner } from "../components/Loader";
import { Modal } from "../components/Modal";
import api from "../services/api";

interface SystemUser {
  id: number;
  name: string;
  email: string;
  role: string;
  is_active: boolean;
  must_change_password: boolean;
}

export const UserManagement: React.FC = () => {
  const [usersList, setUsersList] = useState<SystemUser[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [deleteModalOpen, setDeleteModalOpen] = useState<boolean>(false);
  const [resetModalOpen, setResetModalOpen] = useState<boolean>(false);
  const [selectedUser, setSelectedUser] = useState<SystemUser | null>(null);
  const [resetPassword, setResetPassword] = useState<string>("");

  const { user: currentUser } = useAuth();
  const { showToast } = useToast();

  const fetchUsers = async (): Promise<void> => {
    try {
      setLoading(true);
      const response = await api.get<SystemUser[]>("/users");
      setUsersList(response.data);
    } catch {
      showToast("Failed to fetch system users directory", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleDeleteClick = (userItem: SystemUser): void => {
    if (currentUser && userItem.id === currentUser.id) {
      showToast("You cannot delete your own admin account", "error");
      return;
    }
    setSelectedUser(userItem);
    setDeleteModalOpen(true);
  };

  const handleDeleteConfirm = async (): Promise<void> => {
    if (!selectedUser) {
      return;
    }

    try {
      setLoading(true);
      await api.delete(`/users/${selectedUser.id}`);
      showToast(`User ${selectedUser.name} deleted successfully`, "success");
      setUsersList((prev) => prev.filter((u: SystemUser) => u.id !== selectedUser.id));
    } catch {
      showToast("Failed to delete user account", "error");
    } finally {
      setDeleteModalOpen(false);
      setSelectedUser(null);
      setLoading(false);
    }
  };

  const handleToggleStatus = async (userItem: SystemUser): Promise<void> => {
    if (currentUser && userItem.id === currentUser.id) {
      showToast("You cannot deactivate your own admin account", "error");
      return;
    }

    try {
      const newStatus = !userItem.is_active;
      await api.patch(`/users/${userItem.id}/status`, { is_active: newStatus });
      showToast(`User status updated successfully`, "success");
      setUsersList((prev) =>
        prev.map((u) => (u.id === userItem.id ? { ...u, is_active: newStatus } : u))
      );
    } catch {
      showToast("Failed to update user status", "error");
    }
  };

  const handleResetPasswordClick = (userItem: SystemUser): void => {
    setSelectedUser(userItem);
    setResetPassword("student123");
    setResetModalOpen(true);
  };

  const handleResetPasswordConfirm = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    if (!selectedUser || !resetPassword.trim()) {
      return;
    }

    if (resetPassword.length < 6) {
      showToast("Password must be at least 6 characters long", "error");
      return;
    }

    try {
      setLoading(true);
      await api.post(`/users/${selectedUser.id}/reset-password`, {
        new_password: resetPassword,
      });
      showToast(`Password reset successfully for ${selectedUser.name}`, "success");
      setResetModalOpen(false);
      setSelectedUser(null);
      setResetPassword("");
    } catch {
      showToast("Failed to reset password", "error");
    } finally {
      setLoading(false);
    }
  };

  if (loading && usersList.length === 0) {
    return <Spinner message="Loading user accounts database..." />;
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">User Account Control</h1>
          <p className="page-subtitle">
            Admin privilege controls to manage system access and credential roles.
          </p>
        </div>
      </div>

      <div className="card" style={{ padding: "0", overflow: "hidden" }}>
        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            textAlign: "left",
            fontSize: "0.9rem",
          }}
        >
          <thead>
            <tr
              style={{
                borderBottom: "1px solid var(--border-color)",
                background: "rgba(255, 255, 255, 0.01)",
              }}
            >
              <th style={{ padding: "16px 24px", color: "var(--text-secondary)" }}>User Info</th>
              <th style={{ padding: "16px 24px", color: "var(--text-secondary)" }}>
                Email Address
              </th>
              <th style={{ padding: "16px 24px", color: "var(--text-secondary)" }}>Role</th>
              <th style={{ padding: "16px 24px", color: "var(--text-secondary)" }}>Status</th>
              <th
                style={{
                  padding: "16px 24px",
                  color: "var(--text-secondary)",
                  textAlign: "right",
                }}
              >
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {usersList.map((userItem: SystemUser) => (
              <tr
                key={userItem.id}
                style={{
                  borderBottom: "1px solid var(--border-color)",
                  transition: "var(--transition-fast)",
                  opacity: userItem.is_active ? 1 : 0.65,
                }}
                className="table-row-hover"
              >
                <td
                  style={{
                    padding: "16px 24px",
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                  }}
                >
                  <div
                    style={{
                      width: "36px",
                      height: "36px",
                      borderRadius: "var(--radius-sm)",
                      background: "rgba(255, 255, 255, 0.03)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: userItem.role === "admin" ? "var(--primary)" : "var(--secondary)",
                    }}
                  >
                    {userItem.role === "admin" ? <Shield size={18} /> : <GraduationCap size={18} />}
                  </div>
                  <div style={{ display: "flex", flexDirection: "column" }}>
                    <span style={{ fontWeight: 600 }}>{userItem.name}</span>
                    {userItem.must_change_password && (
                      <span style={{ fontSize: "0.7rem", color: "var(--warning)" }}>
                        Pending password change
                      </span>
                    )}
                  </div>
                </td>
                <td style={{ padding: "16px 24px", color: "var(--text-secondary)" }}>
                  {userItem.email}
                </td>
                <td style={{ padding: "16px 24px" }}>
                  <span
                    style={{
                      padding: "4px 10px",
                      borderRadius: "20px",
                      fontSize: "0.75rem",
                      fontWeight: 600,
                      textTransform: "uppercase",
                      background:
                        userItem.role === "admin" ? "var(--primary-glow)" : "var(--secondary-glow)",
                      color: userItem.role === "admin" ? "var(--primary)" : "var(--secondary)",
                      border: `1px solid ${
                        userItem.role === "admin"
                          ? "rgba(99, 102, 241, 0.15)"
                          : "rgba(139, 92, 246, 0.15)"
                      }`,
                    }}
                  >
                    {userItem.role}
                  </span>
                </td>
                <td style={{ padding: "16px 24px" }}>
                  <span
                    style={{
                      padding: "4px 10px",
                      borderRadius: "20px",
                      fontSize: "0.75rem",
                      fontWeight: 600,
                      background: userItem.is_active ? "var(--success-glow)" : "var(--danger-glow)",
                      color: userItem.is_active ? "var(--success)" : "var(--danger)",
                      border: `1px solid ${
                        userItem.is_active
                          ? "rgba(16, 185, 129, 0.15)"
                          : "rgba(239, 68, 68, 0.15)"
                      }`,
                    }}
                  >
                    {userItem.is_active ? "Active" : "Inactive"}
                  </span>
                </td>
                <td style={{ padding: "16px 24px", textAlign: "right" }}>
                  <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px" }}>
                    <button
                      onClick={(): void => {
                        handleToggleStatus(userItem);
                      }}
                      className="btn-icon"
                      title={userItem.is_active ? "Deactivate Account" : "Activate Account"}
                      disabled={currentUser?.id === userItem.id}
                      style={{
                        opacity: currentUser?.id === userItem.id ? 0.3 : 1,
                        color: userItem.is_active ? "var(--danger)" : "var(--success)",
                      }}
                    >
                      {userItem.is_active ? <UserX size={16} /> : <UserCheck size={16} />}
                    </button>
                    <button
                      onClick={(): void => handleResetPasswordClick(userItem)}
                      className="btn-icon"
                      title="Reset Password"
                      style={{ color: "var(--warning)" }}
                    >
                      <KeyRound size={16} />
                    </button>
                    <button
                      onClick={(): void => handleDeleteClick(userItem)}
                      className="btn-icon btn-icon-danger"
                      title="Delete Account"
                      disabled={currentUser?.id === userItem.id}
                      style={{ opacity: currentUser?.id === userItem.id ? 0.3 : 1 }}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal
        isOpen={deleteModalOpen}
        title="Confirm User Deletion"
        description={`Are you sure you want to permanently delete user account of ${selectedUser?.name}? If this user is a student, their student record will also be deleted. This cannot be undone.`}
        confirmText="Confirm Delete"
        cancelText="Cancel"
        onConfirm={(): void => {
          handleDeleteConfirm();
        }}
        onCancel={(): void => {
          setDeleteModalOpen(false);
          setSelectedUser(null);
        }}
      />

      {resetModalOpen && selectedUser && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ textAlign: "left" }}>
            <h3 className="modal-title" style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "16px" }}>
              <KeyRound size={20} style={{ color: "var(--warning)" }} />
              Reset Password
            </h3>
            <p className="modal-desc" style={{ marginBottom: "20px" }}>
              Specify a new temporary password for <strong>{selectedUser.name}</strong>. They will be forced to change it on their next login.
            </p>
            <form onSubmit={(e: React.FormEvent): void => {
              handleResetPasswordConfirm(e);
            }}>
              <div className="form-group" style={{ marginBottom: "24px" }}>
                <label className="form-label" htmlFor="reset-password-input">
                  New Temporary Password
                </label>
                <input
                  type="text"
                  id="reset-password-input"
                  className="form-input"
                  value={resetPassword}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>): void => setResetPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  required
                />
              </div>
              <div className="modal-actions" style={{ justifyContent: "flex-end", gap: "12px" }}>
                <button
                  type="button"
                  onClick={(): void => {
                    setResetModalOpen(false);
                    setSelectedUser(null);
                    setResetPassword("");
                  }}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" style={{ background: "linear-gradient(135deg, var(--warning), var(--secondary))" }}>
                  Reset Password
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserManagement;
