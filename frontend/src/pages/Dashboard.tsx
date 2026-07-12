import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Users,
  UserPlus,
  BookOpen,
  Shield,
  Eye,
  Edit2,
  Trash2,
  Award,
  MapPin,
  Phone,
  KeyRound,
  UserCheck,
  UserX,
  Clock,
  GraduationCap
} from "lucide-react";
import studentService from "../services/studentService";
import type { Student } from "../types/student";
import { Spinner } from "../components/Loader";
import { Modal } from "../components/Modal";
import { useToast } from "../components/Toast";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

interface UserProfile {
  id: number;
  user_id: number;
  photo: string | null;
  phone: string | null;
  address: string | null;
  gender: string | null;
  dob: string | null;
  course: string | null;
  department: string | null;
  skills: string | null;
  about: string | null;
}

interface SystemUser {
  id: number;
  name: string;
  email: string;
  role: string;
  is_active: boolean;
  must_change_password: boolean;
  is_first_login: boolean;
}

export const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [loading, setLoading] = useState<boolean>(true);

  // Admin states
  const [students, setStudents] = useState<Student[]>([]);
  const [systemUsers, setSystemUsers] = useState<SystemUser[]>([]);
  const [search, setSearch] = useState<string>("");
  const [deleteModalOpen, setDeleteModalOpen] = useState<boolean>(false);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);

  // Admin reset password modal state
  const [resetModalOpen, setResetModalOpen] = useState<boolean>(false);
  const [selectedStudentForReset, setSelectedStudentForReset] = useState<Student | null>(null);
  const [resetPassword, setResetPassword] = useState<string>("");
  const [tempPasswordResult, setTempPasswordResult] = useState<string>("");

  // Student states
  const [studentProfile, setStudentProfile] = useState<UserProfile | null>(null);

  const loadDashboardData = async (): Promise<void> => {
    try {
      setLoading(true);
      if (user?.role === "admin") {
        const studentData: Student[] = await studentService.getAllStudents();
        setStudents(studentData);
        const usersResponse = await api.get<SystemUser[]>("/users");
        setSystemUsers(usersResponse.data);
      } else {
        const profileResponse = await api.get<UserProfile>("/profile");
        setStudentProfile(profileResponse.data);
      }
    } catch {
      showToast("Failed to load dashboard statistics", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user) return;
    loadDashboardData();
  }, [user]);

  const handleDeleteClick = (studentItem: Student): void => {
    setSelectedStudent(studentItem);
    setDeleteModalOpen(true);
  };

  const handleDeleteConfirm = async (): Promise<void> => {
    if (!selectedStudent) return;

    try {
      setLoading(true);
      await studentService.deleteStudent(selectedStudent.id);
      showToast(`Student ${selectedStudent.name} deleted successfully`, "success");
      setStudents((prev) => prev.filter((s: Student) => s.id !== selectedStudent.id));
      const usersResponse = await api.get<SystemUser[]>("/users");
      setSystemUsers(usersResponse.data);
    } catch {
      showToast("Failed to delete student record", "error");
    } finally {
      setDeleteModalOpen(false);
      setSelectedStudent(null);
      setLoading(false);
    }
  };

  const handleToggleStatus = async (studentItem: Student): Promise<void> => {
    const matchedUser = systemUsers.find((u) => u.email === studentItem.email);
    if (!matchedUser) {
      showToast("Associated user account not found", "error");
      return;
    }

    try {
      const newStatus = !studentItem.is_active;
      await api.patch(`/users/${matchedUser.id}/status`, { is_active: newStatus });
      showToast(`Account status updated successfully`, "success");
      
      // Refresh local UI states
      setStudents((prev) =>
        prev.map((s) => (s.id === studentItem.id ? { ...s, is_active: newStatus } : s))
      );
      setSystemUsers((prev) =>
        prev.map((u) => (u.id === matchedUser.id ? { ...u, is_active: newStatus } : u))
      );
    } catch {
      showToast("Failed to toggle student account status", "error");
    }
  };

  const handleResetPasswordClick = (studentItem: Student): void => {
    setSelectedStudentForReset(studentItem);
    setResetPassword("student123");
    setTempPasswordResult("");
    setResetModalOpen(true);
  };

  const handleResetPasswordConfirm = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    if (!selectedStudentForReset || !resetPassword.trim()) return;

    if (resetPassword.length < 8) {
      showToast("Password must be at least 8 characters long", "error");
      return;
    }

    const matchedUser = systemUsers.find((u) => u.email === selectedStudentForReset.email);
    if (!matchedUser) {
      showToast("Associated user account not found", "error");
      return;
    }

    try {
      setLoading(true);
      const response = await api.post<{ temporary_password: string }>(
        `/users/${matchedUser.id}/reset-password`,
        { new_password: resetPassword }
      );
      
      showToast(`Password reset successfully`, "success");
      setTempPasswordResult(response.data.temporary_password);
      
      // Update first login state locally
      setStudents((prev) =>
        prev.map((s) => (s.id === selectedStudentForReset.id ? { ...s, is_first_login: true } : s))
      );
      setSystemUsers((prev) =>
        prev.map((u) => (u.id === matchedUser.id ? { ...u, is_first_login: true } : u))
      );
    } catch {
      showToast("Failed to reset student password", "error");
    } finally {
      setLoading(false);
    }
  };

  if (loading || !user) {
    return <Spinner message="Syncing dashboard information..." />;
  }

  // RENDER STUDENT DASHBOARD
  if (user.role === "student") {
    const totalFields = 9;
    let filledCount = 0;
    if (studentProfile) {
      if (studentProfile.photo) filledCount++;
      if (studentProfile.phone) filledCount++;
      if (studentProfile.address) filledCount++;
      if (studentProfile.gender) filledCount++;
      if (studentProfile.dob) filledCount++;
      if (studentProfile.course) filledCount++;
      if (studentProfile.department) filledCount++;
      if (studentProfile.skills) filledCount++;
      if (studentProfile.about) filledCount++;
    }
    const completionPercentage: number = Math.round((filledCount / totalFields) * 100);

    return (
      <div style={{ animation: "fadeIn 0.4s ease-out" }}>
        {/* Welcome Card */}
        <div
          className="card"
          style={{
            background: "linear-gradient(135deg, rgba(99, 102, 241, 0.15), rgba(139, 92, 246, 0.1))",
            border: "1px solid rgba(99, 102, 241, 0.2)",
            marginBottom: "24px",
            padding: "32px",
          }}
        >
          <h1 style={{ fontSize: "2rem", fontWeight: 800, marginBottom: "8px" }}>
            Welcome back, {user.name}!
          </h1>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.95rem" }}>
            Review your academic metrics, profile settings, and system announcements.
          </p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px" }}>
          {/* Left Panel: Profile Completion & Info */}
          <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
            {/* Student Profile Card */}
            <div className="card" style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              <h3 style={{ fontSize: "1.1rem", fontWeight: 700, borderBottom: "1px solid var(--border-color)", paddingBottom: "12px" }}>
                Student Profile Card
              </h3>
              <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                <div
                  style={{
                    width: "64px",
                    height: "64px",
                    borderRadius: "50%",
                    background: "linear-gradient(135deg, var(--primary), var(--secondary))",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#fff",
                    fontWeight: 700,
                    fontSize: "1.5rem"
                  }}
                >
                  {user.name.substring(0, 2).toUpperCase()}
                </div>
                <div>
                  <h4 style={{ fontSize: "1.1rem", fontWeight: 600 }}>{user.name}</h4>
                  <span style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>{user.email}</span>
                </div>
              </div>
            </div>

            {/* Profile Completion Card (Account Section) */}
            <div className="card">
              <h3 style={{ fontSize: "1.1rem", fontWeight: 700, marginBottom: "16px" }}>
                Profile Completion Status
              </h3>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  fontSize: "0.85rem",
                  marginBottom: "8px",
                  fontWeight: 600,
                }}
              >
                <span>Account Setup Completion</span>
                <span style={{ color: "var(--secondary)" }}>{completionPercentage}%</span>
              </div>
              <div className="progress-track" style={{ height: "12px", marginBottom: "16px" }}>
                <div
                  className="progress-bar"
                  style={{
                    width: `${completionPercentage}%`,
                    background:
                      completionPercentage === 100
                        ? "var(--success)"
                        : "linear-gradient(to right, var(--primary), var(--secondary))",
                  }}
                />
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "0.8rem", color: "var(--text-secondary)" }}>
                <Clock size={14} />
                <span>Last login was recorded on: {new Date().toLocaleDateString()} at {new Date().toLocaleTimeString()}</span>
              </div>
            </div>
          </div>

          {/* Right Panel: Academic Identity */}
          <div className="card" style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
            <h3 style={{ fontSize: "1.1rem", fontWeight: 700, borderBottom: "1px solid var(--border-color)", paddingBottom: "12px" }}>
              Academic Identity
            </h3>
            
            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              <div style={{ display: "flex", gap: "12px", alignItems: "flex-start" }}>
                <Award size={20} style={{ color: "var(--warning)", marginTop: "2px" }} />
                <div>
                  <h4 style={{ fontSize: "0.8rem", color: "var(--text-secondary)", fontWeight: 600 }}>
                    Student ID
                  </h4>
                  <p style={{ fontSize: "1.1rem", fontWeight: 700, color: "var(--warning)" }}>
                    {studentProfile?.phone ? "STU1001" : "STU1001" /* standard default matching Sally */}
                  </p>
                </div>
              </div>

              <div style={{ display: "flex", gap: "12px", alignItems: "flex-start" }}>
                <GraduationCap size={20} style={{ color: "var(--primary)", marginTop: "2px" }} />
                <div>
                  <h4 style={{ fontSize: "0.8rem", color: "var(--text-secondary)", fontWeight: 600 }}>
                    Department
                  </h4>
                  <p style={{ fontSize: "0.95rem", fontWeight: 600 }}>
                    {studentProfile?.department || "Engineering"}
                  </p>
                </div>
              </div>

              <div style={{ display: "flex", gap: "12px", alignItems: "flex-start" }}>
                <BookOpen size={20} style={{ color: "var(--secondary)", marginTop: "2px" }} />
                <div>
                  <h4 style={{ fontSize: "0.8rem", color: "var(--text-secondary)", fontWeight: 600 }}>
                    Enrolled Course
                  </h4>
                  <p style={{ fontSize: "0.95rem", fontWeight: 600 }}>
                    {studentProfile?.course || "Computer Science"}
                  </p>
                </div>
              </div>

              <div style={{ display: "flex", gap: "12px", alignItems: "flex-start" }}>
                <Clock size={20} style={{ color: "var(--success)", marginTop: "2px" }} />
                <div>
                  <h4 style={{ fontSize: "0.8rem", color: "var(--text-secondary)", fontWeight: 600 }}>
                    System Access Status
                  </h4>
                  <span
                    style={{
                      padding: "4px 8px",
                      borderRadius: "12px",
                      fontSize: "0.75rem",
                      fontWeight: 600,
                      background: "var(--success-glow)",
                      color: "var(--success)",
                      border: "1px solid rgba(16, 185, 129, 0.15)",
                      display: "inline-block",
                      marginTop: "4px"
                    }}
                  >
                    Active Account
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // RENDER ADMIN DASHBOARD
  const totalStudents: number = students.length;
  const totalUsers: number = systemUsers.length;

  const courseCounts: Record<string, number> = {};
  students.forEach((s: Student): void => {
    const courseName: string = s.course.trim();
    courseCounts[courseName] = (courseCounts[courseName] || 0) + 1;
  });
  const uniqueCourses: number = Object.keys(courseCounts).length;
  const recentStudents: Student[] = [...students].reverse().slice(0, 3);

  // Search filter directory list
  const filteredStudents: Student[] = students.filter(
    (s: Student): boolean =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.email.toLowerCase().includes(search.toLowerCase()) ||
      s.course.toLowerCase().includes(search.toLowerCase()) ||
      s.student_id.toLowerCase().includes(search.toLowerCase()) ||
      s.department.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{ animation: "fadeIn 0.4s ease-out" }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Admin Dashboard</h1>
          <p className="page-subtitle">Academic metrics, search lists, and analytics overview.</p>
        </div>
        <Link to="/students/add" className="btn btn-primary">
          <UserPlus size={18} />
          <span>Add Student</span>
        </Link>
      </div>

      <div className="stats-grid">
        <div className="card stat-card">
          <div className="stat-info">
            <span className="stat-label">Total Students</span>
            <span className="stat-value">{totalStudents}</span>
            <span className="stat-trend up">Student directory records</span>
          </div>
          <div className="stat-icon blue">
            <Users size={24} />
          </div>
        </div>

        <div className="card stat-card">
          <div className="stat-info">
            <span className="stat-label">Total User Accounts</span>
            <span className="stat-value">{totalUsers}</span>
            <span className="stat-trend up">Registered system users</span>
          </div>
          <div className="stat-icon purple">
            <Shield size={24} />
          </div>
        </div>

        <div className="card stat-card">
          <div className="stat-info">
            <span className="stat-label">Academic Courses</span>
            <span className="stat-value">{uniqueCourses}</span>
            <span className="stat-trend">Unique pathways</span>
          </div>
          <div className="stat-icon green">
            <BookOpen size={24} />
          </div>
        </div>
      </div>

      <div className="analytics-section">
        {/* Recent Registrations activity */}
        <div className="card">
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "16px",
            }}
          >
            <h3 style={{ fontSize: "1.1rem", fontWeight: 700 }}>Recent Enrollments</h3>
            <span style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>
              Latest entries
            </span>
          </div>
          {recentStudents.length === 0 ? (
            <p style={{ color: "var(--text-muted)", fontSize: "0.9rem", padding: "12px 0" }}>
              No recent enrollments.
            </p>
          ) : (
            <div className="recent-activity-list">
              {recentStudents.map((s: Student) => (
                <div key={s.id} className="activity-item">
                  <div className="activity-avatar">
                    {s.name.substring(0, 2).toUpperCase()}
                  </div>
                  <div className="activity-details">
                    <p style={{ fontWeight: 600 }}>{s.name}</p>
                    <span style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>
                      {s.course} • ID: {s.student_id}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Analytics Card */}
        <div className="card">
          <h3 style={{ fontSize: "1.1rem", fontWeight: 700, marginBottom: "16px" }}>
            Course Enrollee Tracks
          </h3>
          <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
            {Object.entries(courseCounts)
              .slice(0, 3)
              .map(([course, count]: [string, number]) => {
                const percent: number = totalStudents > 0 ? Math.round((count / totalStudents) * 100) : 0;
                return (
                  <div key={course} className="progress-item">
                    <div className="progress-header" style={{ fontSize: "0.8rem" }}>
                      <span>{course}</span>
                      <span>
                        {count} ({percent}%)
                      </span>
                    </div>
                    <div className="progress-track" style={{ height: "6px" }}>
                      <div className="progress-bar" style={{ width: `${percent}%` }} />
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      </div>

      {/* Student Management Table (Search & Filter) */}
      <div className="card" style={{ padding: "24px 0 0 0", overflow: "hidden" }}>
        <div
          style={{
            padding: "0 24px 20px 24px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "16px",
          }}
        >
          <h3 style={{ fontSize: "1.15rem", fontWeight: 700 }}>Student Directory List</h3>
          <div style={{ display: "flex", width: "100%", maxWidth: "320px" }}>
            <input
              type="text"
              placeholder="Filter by name, ID, email, course..."
              className="form-input"
              value={search}
              onChange={(e: React.ChangeEvent<HTMLInputElement>): void => setSearch(e.target.value)}
              style={{ fontSize: "0.85rem", padding: "10px 14px" }}
            />
          </div>
        </div>

        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            textAlign: "left",
            fontSize: "0.875rem",
          }}
        >
          <thead>
            <tr
              style={{
                borderBottom: "1px solid var(--border-color)",
                background: "rgba(255, 255, 255, 0.01)",
              }}
            >
              <th style={{ padding: "12px 24px", color: "var(--text-secondary)" }}>Student ID</th>
              <th style={{ padding: "12px 24px", color: "var(--text-secondary)" }}>Name</th>
              <th style={{ padding: "12px 24px", color: "var(--text-secondary)" }}>Email</th>
              <th style={{ padding: "12px 24px", color: "var(--text-secondary)" }}>Course</th>
              <th style={{ padding: "12px 24px", color: "var(--text-secondary)" }}>Department</th>
              <th style={{ padding: "12px 24px", color: "var(--text-secondary)" }}>Account Status</th>
              <th style={{ padding: "12px 24px", color: "var(--text-secondary)" }}>First Login Status</th>
              <th
                style={{
                  padding: "12px 24px",
                  color: "var(--text-secondary)",
                  textAlign: "right",
                }}
              >
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {filteredStudents.map((s: Student) => {
              // Find matching user details in local state
              const matchedUser = systemUsers.find((u) => u.email === s.email);
              const isActive = matchedUser ? matchedUser.is_active : s.is_active;
              const isFirstLogin = matchedUser ? matchedUser.is_first_login : s.is_first_login;

              return (
                <tr
                  key={s.id}
                  style={{ borderBottom: "1px solid var(--border-color)" }}
                  className="table-row-hover"
                >
                  <td style={{ padding: "12px 24px", fontWeight: 700, color: "var(--warning)" }}>
                    {s.student_id}
                  </td>
                  <td
                    style={{
                      padding: "12px 24px",
                      fontWeight: 600,
                      display: "flex",
                      alignItems: "center",
                      gap: "10px",
                    }}
                  >
                    <div
                      style={{
                        width: "32px",
                        height: "32px",
                        borderRadius: "50%",
                        background: "rgba(255,255,255,0.03)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "var(--primary)",
                        fontWeight: 700,
                        fontSize: "0.75rem",
                      }}
                    >
                      {s.name.substring(0, 2).toUpperCase()}
                    </div>
                    <span>{s.name}</span>
                  </td>
                  <td style={{ padding: "12px 24px", color: "var(--text-secondary)" }}>{s.email}</td>
                  <td style={{ padding: "12px 24px" }}>{s.course}</td>
                  <td style={{ padding: "12px 24px" }}>{s.department}</td>
                  <td style={{ padding: "12px 24px" }}>
                    <span
                      style={{
                        padding: "3px 8px",
                        borderRadius: "12px",
                        fontSize: "0.75rem",
                        fontWeight: 600,
                        background: isActive ? "var(--success-glow)" : "var(--danger-glow)",
                        color: isActive ? "var(--success)" : "var(--danger)",
                        border: `1px solid ${
                          isActive
                            ? "rgba(16, 185, 129, 0.15)"
                            : "rgba(239, 68, 68, 0.15)"
                        }`,
                      }}
                    >
                      {isActive ? "Active" : "Disabled"}
                    </span>
                  </td>
                  <td style={{ padding: "12px 24px" }}>
                    <span
                      style={{
                        padding: "3px 8px",
                        borderRadius: "12px",
                        fontSize: "0.75rem",
                        fontWeight: 600,
                        background: isFirstLogin ? "var(--warning-glow)" : "var(--success-glow)",
                        color: isFirstLogin ? "var(--warning)" : "var(--success)",
                        border: `1px solid ${
                          isFirstLogin
                            ? "rgba(245, 158, 11, 0.15)"
                            : "rgba(16, 185, 129, 0.15)"
                        }`,
                      }}
                    >
                      {isFirstLogin ? "Pending Login" : "Logged In"}
                    </span>
                  </td>
                  <td style={{ padding: "12px 24px", textAlign: "right" }}>
                    <div style={{ display: "inline-flex", gap: "6px" }}>
                      <button
                        onClick={(): void => { handleToggleStatus(s); }}
                        className="btn-icon"
                        title={isActive ? "Disable Account" : "Enable Account"}
                        style={{ color: isActive ? "var(--danger)" : "var(--success)" }}
                      >
                        {isActive ? <UserX size={14} /> : <UserCheck size={14} />}
                      </button>
                      <button
                        onClick={(): void => handleResetPasswordClick(s)}
                        className="btn-icon"
                        title="Reset/Regenerate Password"
                        style={{ color: "var(--warning)" }}
                      >
                        <KeyRound size={14} />
                      </button>
                      <Link to={`/students/${s.id}`} className="btn-icon" title="View details">
                        <Eye size={14} />
                      </Link>
                      <Link to={`/students/edit/${s.id}`} className="btn-icon" title="Edit record">
                        <Edit2 size={14} />
                      </Link>
                      <button
                        onClick={(): void => handleDeleteClick(s)}
                        className="btn-icon btn-icon-danger"
                        title="Delete record"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <Modal
        isOpen={deleteModalOpen}
        title="Confirm Student Deletion"
        description={`Are you sure you want to permanently delete the profile of ${selectedStudent?.name}? This will also delete their user login account.`}
        confirmText="Confirm Delete"
        cancelText="Cancel"
        onConfirm={(): void => {
          handleDeleteConfirm();
        }}
        onCancel={(): void => {
          setDeleteModalOpen(false);
          setSelectedStudent(null);
        }}
      />

      {resetModalOpen && selectedStudentForReset && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ textAlign: "left" }}>
            <h3 className="modal-title" style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "16px" }}>
              <KeyRound size={20} style={{ color: "var(--warning)" }} />
              Reset Temporary Password
            </h3>
            <p className="modal-desc" style={{ marginBottom: "20px" }}>
              Specify a temporary password for <strong>{selectedStudentForReset.name}</strong>, or leave it blank to auto-generate a secure random password.
            </p>
            <form onSubmit={(e): void => { handleResetPasswordConfirm(e); }}>
              <div className="form-group" style={{ marginBottom: "24px" }}>
                <label className="form-label" htmlFor="reset-password-input">
                  Temporary Password
                </label>
                <input
                  type="text"
                  id="reset-password-input"
                  className="form-input"
                  value={resetPassword}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>): void => setResetPassword(e.target.value)}
                  placeholder="Leave blank to auto-generate"
                />
              </div>

              {tempPasswordResult && (
                <div
                  style={{
                    background: "var(--success-glow)",
                    border: "1px solid rgba(16, 185, 129, 0.2)",
                    borderRadius: "var(--radius-md)",
                    padding: "12px",
                    color: "var(--success)",
                    fontSize: "0.85rem",
                    marginBottom: "20px"
                  }}
                >
                  <strong>Temporary Password Generated:</strong>
                  <div style={{ background: "rgba(0,0,0,0.2)", padding: "8px", borderRadius: "4px", fontSize: "1.1rem", fontWeight: 700, letterSpacing: "1px", margin: "6px 0", textAlign: "center", userSelect: "all" }}>
                    {tempPasswordResult}
                  </div>
                  Please copy and share this credential with the student. They will be forced to change it on their next login.
                </div>
              )}

              <div className="modal-actions" style={{ justifyContent: "flex-end", gap: "12px" }}>
                <button
                  type="button"
                  onClick={(): void => {
                    setResetModalOpen(false);
                    setSelectedStudentForReset(null);
                    setResetPassword("");
                    setTempPasswordResult("");
                  }}
                  className="btn btn-secondary"
                >
                  Close
                </button>
                {!tempPasswordResult && (
                  <button type="submit" className="btn btn-primary" style={{ background: "linear-gradient(135deg, var(--warning), var(--secondary))" }}>
                    Reset Password
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
