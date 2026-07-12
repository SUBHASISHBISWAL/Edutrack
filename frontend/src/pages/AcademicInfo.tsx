import React from "react";
import { GraduationCap, Award, BookOpen, Clock, CheckCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export const AcademicInfo: React.FC = () => {
  const { user } = useAuth();

  return (
    <div style={{ animation: "fadeIn 0.4s ease-out" }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Academic Information</h1>
          <p className="page-subtitle">Track your semester grades, class attendance, and academic performance status.</p>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: "24px", alignItems: "flex-start" }}>
        {/* Left Column: Academic overview */}
        <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
          {/* Performance Summary Card */}
          <div className="card">
            <h3 style={{ fontSize: "1.1rem", fontWeight: 700, marginBottom: "20px", display: "flex", alignItems: "center", gap: "8px" }}>
              <Award size={20} style={{ color: "var(--warning)" }} />
              Performance Summary
            </h3>
            
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "20px" }}>
              <div style={{ background: "rgba(255,255,255,0.02)", padding: "20px", borderRadius: "var(--radius-md)", border: "1px solid var(--border-color)", textAlign: "center" }}>
                <span style={{ fontSize: "0.8rem", color: "var(--text-secondary)", fontWeight: 600 }}>Current Semester</span>
                <div style={{ fontSize: "2rem", fontWeight: 800, color: "var(--primary)", marginTop: "8px" }}>Semester 4</div>
              </div>
              <div style={{ background: "rgba(255,255,255,0.02)", padding: "20px", borderRadius: "var(--radius-md)", border: "1px solid var(--border-color)", textAlign: "center" }}>
                <span style={{ fontSize: "0.8rem", color: "var(--text-secondary)", fontWeight: 600 }}>Cumulative GPA</span>
                <div style={{ fontSize: "2rem", fontWeight: 800, color: "var(--secondary)", marginTop: "8px" }}>3.84 / 4.0</div>
              </div>
              <div style={{ background: "rgba(255,255,255,0.02)", padding: "20px", borderRadius: "var(--radius-md)", border: "1px solid var(--border-color)", textAlign: "center" }}>
                <span style={{ fontSize: "0.8rem", color: "var(--text-secondary)", fontWeight: 600 }}>Performance Status</span>
                <div style={{ fontSize: "1.2rem", fontWeight: 700, color: "var(--success)", marginTop: "12px" }}>Honor Roll</div>
              </div>
            </div>
          </div>

          {/* Enrolled Courses Details */}
          <div className="card">
            <h3 style={{ fontSize: "1.1rem", fontWeight: 700, marginBottom: "20px", display: "flex", alignItems: "center", gap: "8px" }}>
              <GraduationCap size={20} style={{ color: "var(--primary)" }} />
              Active Semester Courses
            </h3>
            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              {[
                { code: "CS-401", name: "Analysis of Algorithms", credits: 4, grade: "A" },
                { code: "CS-402", name: "Database Systems", credits: 4, grade: "A-" },
                { code: "CS-403", name: "Operating Systems", credits: 3, grade: "B+" },
                { code: "MATH-310", name: "Linear Algebra & Probability", credits: 3, grade: "A" },
              ].map((course) => (
                <div key={course.code} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 16px", background: "rgba(255,255,255,0.01)", border: "1px solid var(--border-color)", borderRadius: "var(--radius-md)" }}>
                  <div>
                    <span style={{ fontSize: "0.75rem", color: "var(--text-secondary)", fontWeight: 700 }}>{course.code}</span>
                    <h4 style={{ fontSize: "0.95rem", fontWeight: 600, marginTop: "2px" }}>{course.name}</h4>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "24px" }}>
                    <span style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>{course.credits} Credits</span>
                    <span style={{ fontWeight: 700, color: "var(--primary)", background: "var(--primary-glow)", padding: "4px 10px", borderRadius: "6px" }}>{course.grade}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Attendance */}
        <div className="card" style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <h3 style={{ fontSize: "1.1rem", fontWeight: 700, marginBottom: "10px", display: "flex", alignItems: "center", gap: "8px" }}>
            <Clock size={20} style={{ color: "var(--secondary)" }} />
            Attendance Tracker
          </h3>

          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "16px", padding: "20px 0" }}>
            {/* Visual Circular Attendance Meter */}
            <div
              style={{
                width: "120px",
                height: "120px",
                borderRadius: "50%",
                background: "conic-gradient(var(--success) 0% 92%, rgba(255,255,255,0.05) 92% 100%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 0 20px var(--success-glow)"
              }}
            >
              <div
                style={{
                  width: "100px",
                  height: "100px",
                  borderRadius: "50%",
                  backgroundColor: "var(--bg-card)",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center"
                }}
              >
                <span style={{ fontSize: "1.75rem", fontWeight: 800, color: "#fff" }}>92%</span>
                <span style={{ fontSize: "0.7rem", color: "var(--text-secondary)", textTransform: "uppercase", fontWeight: 600 }}>Present</span>
              </div>
            </div>

            <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", textAlign: "center", lineHeight: "1.5" }}>
              Outstanding class attendance status. You have attended <strong>46 out of 50</strong> lectures this semester.
            </p>
          </div>

          <div style={{ borderTop: "1px solid var(--border-color)", paddingTop: "16px", display: "flex", flexDirection: "column", gap: "12px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem" }}>
              <span style={{ color: "var(--text-secondary)" }}>Required Attendance</span>
              <span style={{ fontWeight: 600 }}>75%</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem" }}>
              <span style={{ color: "var(--text-secondary)" }}>Medical Leave Taken</span>
              <span style={{ fontWeight: 600 }}>2 Days</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem" }}>
              <span style={{ color: "var(--text-secondary)" }}>Status</span>
              <span style={{ fontWeight: 700, color: "var(--success)" }}>EXCELLENT</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AcademicInfo;
