import React from "react";
import { Bell, Info, Calendar, Megaphone, ShieldAlert } from "lucide-react";

interface Announcement {
  id: number;
  title: string;
  sender: string;
  date: string;
  content: string;
  priority: "high" | "medium" | "low";
}

export const Notifications: React.FC = () => {
  const announcements: Announcement[] = [
    {
      id: 1,
      title: "End Semester Exams Schedule Posted",
      sender: "Office of the Controller of Examinations",
      date: "June 20, 2026",
      content: "The final exam schedule for all undergraduate courses is now available in the downloads directory. Theoretical examinations will commence on July 10, 2026, and practical laboratory tests are scheduled from July 1 to July 7. Please ensure your tuition balance is cleared to receive your admit cards.",
      priority: "high",
    },
    {
      id: 2,
      title: "Academic Portal System Maintenance",
      sender: "IT Infrastructure Team",
      date: "June 18, 2026",
      content: "The EduTrack portal will undergo scheduled database maintenance and security patch applications on Saturday, June 27, 2026, between 02:00 AM and 06:00 AM. Access to dashboard interfaces, image uploading services, and password reset endpoints will be temporarily offline during this maintenance window.",
      priority: "medium",
    },
    {
      id: 3,
      title: "VIRTUAL CAMPUS DRIVE: Google Advanced Technology and Projects",
      sender: "Career Guidance & Placement Office",
      date: "June 15, 2026",
      content: "Google is hosting a virtual information session for engineering students regarding upcoming summer internships and entry-level Software Engineer roles. The session is scheduled for Friday, June 26, at 04:00 PM via Meet. Interested candidates must pre-register on Google's portal by June 24.",
      priority: "medium",
    },
    {
      id: 4,
      title: "Hostel & Dining Hall Guidelines Update",
      sender: "Office of Dean (Student Welfare)",
      date: "June 10, 2026",
      content: "Revised dining timings and room safety rules have been published for the upcoming monsoon session. Kindly review the updated manual. Late entries after 09:30 PM will require prior written permissions from the hostel warden.",
      priority: "low",
    },
  ];

  const getPriorityBadgeStyles = (priority: string) => {
    switch (priority) {
      case "high":
        return {
          background: "var(--danger-glow)",
          color: "var(--danger)",
          border: "1px solid rgba(239, 68, 68, 0.2)",
        };
      case "medium":
        return {
          background: "var(--warning-glow)",
          color: "var(--warning)",
          border: "1px solid rgba(245, 158, 11, 0.2)",
        };
      default:
        return {
          background: "var(--primary-glow)",
          color: "var(--primary)",
          border: "1px solid rgba(99, 102, 241, 0.2)",
        };
    }
  };

  return (
    <div style={{ animation: "fadeIn 0.4s ease-out" }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Announcements & Notifications</h1>
          <p className="page-subtitle">Stay updated with official communications and university bulletins.</p>
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "20px", maxWidth: "880px", margin: "0 auto" }}>
        {announcements.map((item) => (
          <div key={item.id} className="card" style={{ display: "flex", flexDirection: "column", gap: "12px", borderLeft: item.priority === "high" ? "4px solid var(--danger)" : "1px solid var(--border-color)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "16px", flexWrap: "wrap" }}>
              <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
                <div
                  style={{
                    width: "36px",
                    height: "36px",
                    borderRadius: "8px",
                    background: item.priority === "high" ? "var(--danger-glow)" : "rgba(255,255,255,0.03)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: item.priority === "high" ? "var(--danger)" : "var(--primary)"
                  }}
                >
                  {item.priority === "high" ? <ShieldAlert size={18} /> : <Megaphone size={18} />}
                </div>
                <div>
                  <h3 style={{ fontSize: "1.1rem", fontWeight: 700 }}>{item.title}</h3>
                  <span style={{ fontSize: "0.8rem", color: "var(--text-secondary)" }}>Issued by: {item.sender}</span>
                </div>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <span
                  style={{
                    padding: "3px 8px",
                    borderRadius: "12px",
                    fontSize: "0.7rem",
                    fontWeight: 700,
                    textTransform: "uppercase",
                    ...getPriorityBadgeStyles(item.priority)
                  }}
                >
                  {item.priority} priority
                </span>
                <span style={{ fontSize: "0.8rem", color: "var(--text-muted)", display: "flex", alignItems: "center", gap: "4px" }}>
                  <Calendar size={12} />
                  {item.date}
                </span>
              </div>
            </div>

            <p style={{ fontSize: "0.9rem", color: "var(--text-secondary)", lineHeight: "1.6", marginTop: "6px" }}>
              {item.content}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Notifications;
