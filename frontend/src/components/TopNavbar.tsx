import React from "react";
import { useNavigate, Link } from "react-router-dom";
import { Menu, LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "./Toast";

interface TopNavbarProps {
  onToggleSidebar: () => void;
}

export const TopNavbar: React.FC<TopNavbarProps> = ({ onToggleSidebar }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const handleLogoutClick = (): void => {
    logout();
    showToast("Logged out successfully", "success");
    navigate("/login");
  };

  if (!user) {
    return null;
  }

  return (
    <header className="navbar">
      <div className="navbar-title-container">
        <button
          onClick={onToggleSidebar}
          className="menu-toggle"
          aria-label="Toggle Navigation Menu"
        >
          <Menu size={22} />
        </button>
        <span style={{ fontWeight: 600, fontSize: "1.1rem", letterSpacing: "-0.3px" }}>
          EduTrack Portal
        </span>
      </div>

      <div className="navbar-user" style={{ gap: "16px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div style={{ textAlign: "right", display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: "0.85rem", fontWeight: 600 }}>{user.name}</span>
            <span
              style={{
                fontSize: "0.75rem",
                color: "var(--text-secondary)",
                textTransform: "capitalize",
              }}
            >
              {user.role} Account
            </span>
          </div>
          <Link to="/profile" className="navbar-avatar" style={{ textDecoration: "none" }}>
            {user.name.substring(0, 2).toUpperCase()}
          </Link>
        </div>

        <button
          onClick={handleLogoutClick}
          className="btn-icon"
          title="Logout"
          style={{ padding: "8px", borderRadius: "var(--radius-sm)" }}
        >
          <LogOut size={16} style={{ color: "var(--danger)" }} />
        </button>
      </div>
    </header>
  );
};

export default TopNavbar;
