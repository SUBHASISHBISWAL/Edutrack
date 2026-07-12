import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { ArrowLeft, Edit, Trash2, Mail, Calendar, User } from "lucide-react";
import studentService from "../services/studentService";
import type { Student } from "../types/student";
import { Spinner } from "../components/Loader";
import { Modal } from "../components/Modal";
import { useToast } from "../components/Toast";

export const StudentDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [student, setStudent] = useState<Student | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [deleteModalOpen, setDeleteModalOpen] = useState<boolean>(false);

  useEffect(() => {
    const fetchStudent = async (): Promise<void> => {
      try {
        const fetchedStudent: Student = await studentService.getStudentById(Number(id));
        setStudent(fetchedStudent);
      } catch (err: unknown) {
        showToast("Failed to load student details", "error");
        navigate("/students");
      } finally {
        setLoading(false);
      }
    };
    fetchStudent();
  }, [id, navigate, showToast]);

  const handleDeleteConfirm = async (): Promise<void> => {
    if (!student) {
      return;
    }
    try {
      setLoading(true);
      await studentService.deleteStudent(student.id);
      showToast(`Student ${student.name} deleted successfully`, "success");
      navigate("/students");
    } catch (err: unknown) {
      showToast("Failed to delete student", "error");
    } finally {
      setDeleteModalOpen(false);
      setLoading(false);
    }
  };

  if (loading) {
    return <Spinner message="Loading student profile..." />;
  }
  if (!student) {
    return null;
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Student Profile</h1>
          <p className="page-subtitle">Detailed record profile for {student.name}.</p>
        </div>
        <Link to="/students" className="btn btn-secondary">
          <ArrowLeft size={18} />
          <span>Back to List</span>
        </Link>
      </div>

      <div className="card">
        <div className="student-profile">
          <div className="student-profile-avatar">
            {student.name.substring(0, 2).toUpperCase()}
          </div>
          <div className="student-profile-details">
            <h2 className="student-profile-name">{student.name}</h2>
            <div className="student-profile-course">{student.course}</div>

            <div className="student-info-grid">
              <div className="info-item">
                <span className="info-label">
                  <Mail
                    size={12}
                    style={{ marginRight: "6px", verticalAlign: "middle" }}
                  />
                  Email Address
                </span>
                <span className="info-value">{student.email}</span>
              </div>

              <div className="info-item">
                <span className="info-label">
                  <Calendar
                    size={12}
                    style={{ marginRight: "6px", verticalAlign: "middle" }}
                  />
                  Age
                </span>
                <span className="info-value">{student.age} years old</span>
              </div>

              <div className="info-item">
                <span className="info-label">
                  <User
                    size={12}
                    style={{ marginRight: "6px", verticalAlign: "middle" }}
                  />
                  Student ID
                </span>
                <span className="info-value">{student.student_id}</span>
              </div>

              <div className="info-item">
                <span className="info-label">
                  <User
                    size={12}
                    style={{ marginRight: "6px", verticalAlign: "middle" }}
                  />
                  Department
                </span>
                <span className="info-value">{student.department}</span>
              </div>
            </div>

            <div style={{ display: "flex", gap: "12px" }}>
              <Link to={`/students/edit/${student.id}`} className="btn btn-primary">
                <Edit size={18} />
                <span>Edit Profile</span>
              </Link>
              <button onClick={(): void => setDeleteModalOpen(true)} className="btn btn-danger">
                <Trash2 size={18} />
                <span>Delete Profile</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <Modal
        isOpen={deleteModalOpen}
        title="Confirm Student Deletion"
        description={`Are you sure you want to permanently delete the profile of ${student.name}? This action cannot be undone.`}
        confirmText="Confirm Delete"
        cancelText="Cancel"
        onConfirm={handleDeleteConfirm}
        onCancel={(): void => setDeleteModalOpen(false)}
      />
    </div>
  );
};

export default StudentDetails;
