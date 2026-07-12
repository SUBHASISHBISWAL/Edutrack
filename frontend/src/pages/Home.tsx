import React from "react";
import { Link, Navigate } from "react-router-dom";
import { GraduationCap, ArrowRight, Shield, BookOpen, Clock } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export const Home: React.FC = () => {
  const { isAuthenticated } = useAuth();

  // If already authenticated, bypass home and go directly to dashboard
  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "75vh",
        textAlign: "center",
        padding: "24px",
      }}
    >
      <div style={{ marginBottom: "32px", animation: "slideUp 0.6s ease-out" }}>
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            width: "80px",
            height: "80px",
            background: "linear-gradient(135deg, var(--primary), var(--secondary))",
            borderRadius: "var(--radius-lg)",
            color: "#fff",
            marginBottom: "24px",
            boxShadow: "0 12px 30px var(--primary-glow)",
          }}
        >
          <GraduationCap size={44} />
        </div>
        <h1
          style={{
            fontSize: "3rem",
            fontWeight: 800,
            letterSpacing: "-1.5px",
            background: "linear-gradient(to right, #fff, #a78bfa)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            marginBottom: "16px",
          }}
        >
          EduTrack Portal
        </h1>
        <p
          style={{
            color: "var(--text-secondary)",
            fontSize: "1.2rem",
            maxWidth: "600px",
            lineHeight: 1.6,
            margin: "0 auto",
          }}
        >
          A state-of-the-art Student Management and Administration system powered by FastAPI
          and React.
        </p>
      </div>

      <div
        style={{
          display: "flex",
          gap: "16px",
          marginBottom: "64px",
          animation: "slideUp 0.8s ease-out",
        }}
      >
        <Link to="/login" className="btn btn-primary" style={{ padding: "14px 28px" }}>
          <span>Access Portal</span>
          <ArrowRight size={18} />
        </Link>
        <Link to="/signup" className="btn btn-secondary" style={{ padding: "14px 28px" }}>
          <span>Create Account</span>
        </Link>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
          gap: "24px",
          width: "100%",
          maxWidth: "900px",
          animation: "slideUp 1s ease-out",
        }}
      >
        <div className="card" style={{ padding: "24px", textAlign: "left" }}>
          <div
            style={{
              color: "var(--primary)",
              marginBottom: "12px",
              background: "var(--primary-glow)",
              width: "40px",
              height: "40px",
              borderRadius: "var(--radius-sm)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Shield size={20} />
          </div>
          <h3 style={{ fontSize: "1.1rem", marginBottom: "8px", fontWeight: 700 }}>
            Role Authorization
          </h3>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.875rem", lineHeight: 1.5 }}>
            Secure logins separating administrative controls and self-service student profiles.
          </p>
        </div>

        <div className="card" style={{ padding: "24px", textAlign: "left" }}>
          <div
            style={{
              color: "var(--secondary)",
              marginBottom: "12px",
              background: "var(--secondary-glow)",
              width: "40px",
              height: "40px",
              borderRadius: "var(--radius-sm)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <BookOpen size={20} />
          </div>
          <h3 style={{ fontSize: "1.1rem", marginBottom: "8px", fontWeight: 700 }}>
            Academic Directory
          </h3>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.875rem", lineHeight: 1.5 }}>
            Detailed course metrics, directories, user tables, search indexing and statistics.
          </p>
        </div>

        <div className="card" style={{ padding: "24px", textAlign: "left" }}>
          <div
            style={{
              color: "var(--success)",
              marginBottom: "12px",
              background: "var(--success-glow)",
              width: "40px",
              height: "40px",
              borderRadius: "var(--radius-sm)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Clock size={20} />
          </div>
          <h3 style={{ fontSize: "1.1rem", marginBottom: "8px", fontWeight: 700 }}>
            Session Security
          </h3>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.875rem", lineHeight: 1.5 }}>
            JWT authentication keeping sessions secure and auto-expiring tokens.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Home;
