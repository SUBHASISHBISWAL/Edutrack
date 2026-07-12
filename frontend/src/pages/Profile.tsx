import React, { useEffect, useState, useRef } from "react";
import { Camera, Save, Phone, MapPin, Calendar, BookOpen, Award, AlignLeft, Info } from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../components/Toast";
import { Spinner } from "../components/Loader";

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

export const Profile: React.FC = () => {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);

  // Edit fields
  const [phone, setPhone] = useState<string>("");
  const [address, setAddress] = useState<string>("");
  const [gender, setGender] = useState<string>("");
  const [dob, setDob] = useState<string>("");
  const [course, setCourse] = useState<string>("");
  const [department, setDepartment] = useState<string>("");
  const [skills, setSkills] = useState<string>("");
  const [about, setAbout] = useState<string>("");

  const { user } = useAuth();
  const { showToast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchProfile = async (): Promise<void> => {
    try {
      const response = await api.get<UserProfile>("/profile");
      const fetched: UserProfile = response.data;
      setProfile(fetched);
      setPhone(fetched.phone || "");
      setAddress(fetched.address || "");
      setGender(fetched.gender || "");
      setDob(fetched.dob || "");
      setCourse(fetched.course || "");
      setDepartment(fetched.department || "");
      setSkills(fetched.skills || "");
      setAbout(fetched.about || "");
    } catch {
      showToast("Failed to load user profile", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleProfileSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    try {
      setSaving(true);
      const response = await api.put<UserProfile>("/profile", {
        phone: phone || null,
        address: address || null,
        gender: gender || null,
        dob: dob || null,
        course: course || null,
        department: department || null,
        skills: skills || null,
        about: about || null,
      });
      setProfile(response.data);
      showToast("Profile details updated successfully", "success");
    } catch {
      showToast("Failed to update profile details", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarClick = (): void => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>): Promise<void> => {
    const files: FileList | null = e.target.files;
    if (!files || files.length === 0) {
      return;
    }
    const file: File = files[0];

    const formData: FormData = new FormData();
    formData.append("file", file);

    try {
      setSaving(true);
      const response = await api.post<UserProfile>("/profile/upload-image", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      setProfile(response.data);
      showToast("Profile photo uploaded successfully", "success");
    } catch (err: unknown) {
      let errMsg = "Failed to upload profile photo";
      if (err && typeof err === "object" && "response" in err) {
        const axiosError = err as { response: { data?: { detail?: string } } };
        if (axiosError.response.data?.detail) {
          errMsg = axiosError.response.data.detail;
        }
      }
      showToast(errMsg, "error");
    } finally {
      setSaving(false);
    }
  };

  if (loading || !user) {
    return <Spinner message="Loading user profile record..." />;
  }

  // Calculate completion percentage
  const totalFields = 9;
  let filledCount = 0;
  if (profile) {
    if (profile.photo) filledCount++;
    if (profile.phone) filledCount++;
    if (profile.address) filledCount++;
    if (profile.gender) filledCount++;
    if (profile.dob) filledCount++;
    if (profile.course) filledCount++;
    if (profile.department) filledCount++;
    if (profile.skills) filledCount++;
    if (profile.about) filledCount++;
  }
  const completionPercentage: number = Math.round((filledCount / totalFields) * 100);

  const getProfilePhotoUrl = (): string => {
    if (profile?.photo) {
      const baseUrl: string = import.meta.env.VITE_API_URL || "http://localhost:8000";
      return `${baseUrl}${profile.photo}`;
    }
    return "";
  };

  const avatarUrl: string = getProfilePhotoUrl();

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Profile</h1>
          <p className="page-subtitle">Manage your personal information, courses, and settings.</p>
        </div>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 2fr",
          gap: "24px",
          alignItems: "flex-start",
        }}
      >
        {/* Left Card: Photo & Completion */}
        <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
          <div className="card" style={{ textAlign: "center", position: "relative" }}>
            <div style={{ position: "relative", display: "inline-block", margin: "16px auto" }}>
              <div
                onClick={handleAvatarClick}
                style={{
                  width: "140px",
                  height: "140px",
                  borderRadius: "50%",
                  border: "4px solid rgba(99, 102, 241, 0.15)",
                  cursor: "pointer",
                  overflow: "hidden",
                  background: "linear-gradient(135deg, var(--primary), var(--secondary))",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#fff",
                  fontSize: "3.5rem",
                  fontWeight: 700,
                  boxShadow: "var(--shadow-main)",
                  transition: "var(--transition-smooth)",
                }}
                className="profile-avatar-hover"
              >
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt="Profile Avatar"
                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                  />
                ) : (
                  user.name.substring(0, 2).toUpperCase()
                )}
              </div>
              <button
                onClick={handleAvatarClick}
                style={{
                  position: "absolute",
                  bottom: "4px",
                  right: "4px",
                  background: "var(--primary)",
                  border: "none",
                  width: "36px",
                  height: "36px",
                  borderRadius: "50%",
                  color: "#fff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                  boxShadow: "0 4px 10px rgba(0,0,0,0.3)",
                }}
                title="Upload Photo"
              >
                <Camera size={18} />
              </button>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                style={{ display: "none" }}
                accept="image/*"
              />
            </div>

            <h3 style={{ fontSize: "1.25rem", fontWeight: 700, marginBottom: "4px" }}>
              {user.name}
            </h3>
            <span style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>
              {user.email}
            </span>

            {/* Profile Completion visualizer */}
            <div style={{ marginTop: "32px", borderTop: "1px solid var(--border-color)", paddingTop: "24px" }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  fontSize: "0.85rem",
                  marginBottom: "8px",
                  fontWeight: 600,
                }}
              >
                <span>Profile Completion</span>
                <span style={{ color: "var(--primary)" }}>{completionPercentage}%</span>
              </div>
              <div className="progress-track" style={{ height: "10px" }}>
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
              <p
                style={{
                  fontSize: "0.75rem",
                  color: "var(--text-secondary)",
                  marginTop: "8px",
                  textAlign: "left",
                  display: "flex",
                  gap: "4px",
                  alignItems: "center",
                }}
              >
                <Info size={12} />
                <span>Fill all details to complete your profile structure.</span>
              </p>
            </div>
          </div>
        </div>

        {/* Right Card: Fields updates */}
        <div className="card">
          <h3 style={{ fontSize: "1.2rem", fontWeight: 700, marginBottom: "24px" }}>
            Personal Information
          </h3>
          <form onSubmit={handleProfileSubmit}>
            <div className="form-grid">
              {/* Full Name (Read-only) */}
              <div className="form-group">
                <label className="form-label">Full Name (Account Name)</label>
                <input
                  type="text"
                  className="form-input"
                  value={user.name}
                  disabled
                  style={{ opacity: 0.6 }}
                />
              </div>

              {/* Email (Read-only) */}
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input
                  type="text"
                  className="form-input"
                  value={user.email}
                  disabled
                  style={{ opacity: 0.6 }}
                />
              </div>

              {/* Phone */}
              <div className="form-group">
                <label className="form-label" htmlFor="phone">
                  Phone Number
                </label>
                <div style={{ position: "relative" }}>
                  <Phone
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
                    type="text"
                    id="phone"
                    className="form-input"
                    placeholder="+1 (555) 019-2834"
                    value={phone}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>): void =>
                      setPhone(e.target.value)
                    }
                    disabled={saving}
                    style={{ paddingLeft: "42px" }}
                  />
                </div>
              </div>

              {/* Gender */}
              <div className="form-group">
                <label className="form-label" htmlFor="gender">
                  Gender
                </label>
                <select
                  id="gender"
                  className="form-input"
                  value={gender}
                  onChange={(e: React.ChangeEvent<HTMLSelectElement>): void =>
                    setGender(e.target.value)
                  }
                  disabled={saving}
                  style={{ background: "var(--bg-app)", color: "#fff" }}
                >
                  <option value="">Select Gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                  <option value="Prefer not to say">Prefer not to say</option>
                </select>
              </div>

              {/* Date of Birth */}
              <div className="form-group">
                <label className="form-label" htmlFor="dob">
                  Date of Birth
                </label>
                <div style={{ position: "relative" }}>
                  <Calendar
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
                    type="date"
                    id="dob"
                    className="form-input"
                    value={dob}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>): void =>
                      setDob(e.target.value)
                    }
                    disabled={saving}
                    style={{ paddingLeft: "42px", colorScheme: "dark" }}
                  />
                </div>
              </div>

              {/* Course */}
              <div className="form-group">
                <label className="form-label" htmlFor="course">
                  Course
                </label>
                <div style={{ position: "relative" }}>
                  <BookOpen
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
                    type="text"
                    id="course"
                    className="form-input"
                    placeholder="Computer Science"
                    value={course}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>): void =>
                      setCourse(e.target.value)
                    }
                    disabled={saving}
                    style={{ paddingLeft: "42px" }}
                  />
                </div>
              </div>

              {/* Department */}
              <div className="form-group">
                <label className="form-label" htmlFor="department">
                  Department
                </label>
                <div style={{ position: "relative" }}>
                  <BookOpen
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
                    type="text"
                    id="department"
                    className="form-input"
                    placeholder="Engineering & Applied Sciences"
                    value={department}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>): void =>
                      setDepartment(e.target.value)
                    }
                    disabled={saving}
                    style={{ paddingLeft: "42px" }}
                  />
                </div>
              </div>

              {/* Address */}
              <div className="form-group-full">
                <label className="form-label" htmlFor="address">
                  Physical Address
                </label>
                <div style={{ position: "relative" }}>
                  <MapPin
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
                    type="text"
                    id="address"
                    className="form-input"
                    placeholder="123 Academic Way, University City, NY"
                    value={address}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>): void =>
                      setAddress(e.target.value)
                    }
                    disabled={saving}
                    style={{ paddingLeft: "42px" }}
                  />
                </div>
              </div>

              {/* Skills */}
              <div className="form-group-full">
                <label className="form-label" htmlFor="skills">
                  Skills (Comma Separated)
                </label>
                <div style={{ position: "relative" }}>
                  <Award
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
                    type="text"
                    id="skills"
                    className="form-input"
                    placeholder="Python, React, SQL, Technical Writing"
                    value={skills}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>): void =>
                      setSkills(e.target.value)
                    }
                    disabled={saving}
                    style={{ paddingLeft: "42px" }}
                  />
                </div>
              </div>

              {/* About */}
              <div className="form-group-full">
                <label className="form-label" htmlFor="about">
                  About Me
                </label>
                <div style={{ position: "relative" }}>
                  <AlignLeft
                    size={16}
                    style={{
                      position: "absolute",
                      left: "14px",
                      top: "16px",
                      color: "var(--text-secondary)",
                    }}
                  />
                  <textarea
                    id="about"
                    className="form-input"
                    placeholder="Tell us a little bit about yourself, interests and academic goals..."
                    rows={4}
                    value={about}
                    onChange={(e: React.ChangeEvent<HTMLTextAreaElement>): void =>
                      setAbout(e.target.value)
                    }
                    disabled={saving}
                    style={{ paddingLeft: "42px", resize: "none", fontFamily: "inherit" }}
                  />
                </div>
              </div>
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "16px" }}>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                <Save size={18} />
                <span>{saving ? "Saving..." : "Save Changes"}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Profile;
