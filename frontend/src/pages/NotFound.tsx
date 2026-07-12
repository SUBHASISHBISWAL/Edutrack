import React from "react";
import { Link } from "react-router-dom";
import { AlertCircle, Home } from "lucide-react";

export const NotFound: React.FC = () => {
  return (
    <div
      style={{
        display: "flex",
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        minHeight: "60vh",
      }}
    >
      <div className="card" style={{ maxWidth: "480px", textAlign: "center", padding: "40px" }}>
        <div
          style={{
            width: "64px",
            height: "64px",
            background: "var(--warning-glow)",
            color: "var(--warning)",
            borderRadius: "50%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            margin: "0 auto 24px",
          }}
        >
          <AlertCircle size={32} />
        </div>
        <h1
          style={{
            fontSize: "2.5rem",
            fontWeight: 800,
            marginBottom: "12px",
            letterSpacing: "-1px",
          }}
        >
          404
        </h1>
        <h2 style={{ fontSize: "1.25rem", fontWeight: 700, marginBottom: "16px" }}>
          Page Not Found
        </h2>
        <p
          style={{
            color: "var(--text-secondary)",
            fontSize: "0.95rem",
            lineHeight: 1.6,
            marginBottom: "28px",
          }}
        >
          The page you are looking for might have been removed, had its name changed, or is
          temporarily unavailable.
        </p>
        <Link to="/" className="btn btn-primary" style={{ margin: "0 auto" }}>
          <Home size={18} />
          <span>Go to Dashboard</span>
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
