import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  UserPlus,
  GraduationCap,
  X,
  User,
  Settings,
  LogOut,
  Bell,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "./Toast";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const handleLogoutClick = (): void => {
    logout();
    showToast("Logged out successfully", "success");
    navigate("/login");
    onClose();
  };

  if (!user) {
    return null;
  }

  const isAdmin: boolean = user.role === "admin";

  return (
    <aside className={`sidebar ${isOpen ? "open" : ""}`}>
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">
          <GraduationCap size={22} />
        </div>
        <span className="sidebar-logo-text">EduTrack</span>
        <button onClick={onClose} className="menu-toggle" style={{ marginLeft: "auto" }}>
          <X size={20} />
        </button>
      </div>

      <nav className="sidebar-nav">
        {/* Common Dashboard */}
        <NavLink
          to="/"
          className={({ isActive }: { isActive: boolean }): string =>
            `sidebar-link ${isActive ? "active" : ""}`
          }
          onClick={onClose}
          end
        >
          <LayoutDashboard size={18} />
          <span>Dashboard</span>
        </NavLink>

        {/* Admin Specific Links */}
        {isAdmin && (
          <>
            <NavLink
              to="/students"
              className={({ isActive }: { isActive: boolean }): string =>
                `sidebar-link ${isActive ? "active" : ""}`
              }
              onClick={onClose}
              end
            >
              <Users size={18} />
              <span>Student List</span>
            </NavLink>

            <NavLink
              to="/students/add"
              className={({ isActive }: { isActive: boolean }): string =>
                `sidebar-link ${isActive ? "active" : ""}`
              }
              onClick={onClose}
            >
              <UserPlus size={18} />
              <span>Add Student</span>
            </NavLink>

            <NavLink
              to="/users"
              className={({ isActive }: { isActive: boolean }): string =>
                `sidebar-link ${isActive ? "active" : ""}`
              }
              onClick={onClose}
            >
              <Settings size={18} />
              <span>User Management</span>
            </NavLink>
          </>
        )}

        {/* Common Profile Link */}
        <NavLink
          to="/profile"
          className={({ isActive }: { isActive: boolean }): string =>
            `sidebar-link ${isActive ? "active" : ""}`
          }
          onClick={onClose}
        >
          <User size={18} />
          <span>Profile</span>
        </NavLink>

        {/* Student Specific Links */}
        {!isAdmin && (
          <>
            <NavLink
              to="/academic"
              className={({ isActive }: { isActive: boolean }): string =>
                `sidebar-link ${isActive ? "active" : ""}`
              }
              onClick={onClose}
            >
              <GraduationCap size={18} />
              <span>Academic Info</span>
            </NavLink>

            <NavLink
              to="/notifications"
              className={({ isActive }: { isActive: boolean }): string =>
                `sidebar-link ${isActive ? "active" : ""}`
              }
              onClick={onClose}
            >
              <Bell size={18} />
              <span>Notifications</span>
            </NavLink>

            <NavLink
              to="/settings"
              className={({ isActive }: { isActive: boolean }): string =>
                `sidebar-link ${isActive ? "active" : ""}`
              }
              onClick={onClose}
            >
              <Settings size={18} />
              <span>Settings</span>
            </NavLink>
          </>
        )}

        {/* Logout Action */}
        <button
          onClick={handleLogoutClick}
          className="sidebar-link"
          style={{
            background: "none",
            border: "none",
            width: "100%",
            textAlign: "left",
            cursor: "pointer",
            marginTop: "auto",
          }}
        >
          <LogOut size={18} style={{ color: "var(--danger)" }} />
          <span style={{ color: "var(--danger)" }}>Logout</span>
        </button>
      </nav>

      <div className="sidebar-footer">
        <p>EduTrack v1.1.0</p>
        <p>© 2026 Admin Portal</p>
      </div>
    </aside>
  );
};

export default Sidebar;
