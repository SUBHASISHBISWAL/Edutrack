import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Search, UserPlus, Eye, Edit2, Trash2, Mail, Calendar, GraduationCap } from "lucide-react";
import studentService from "../services/studentService";
import type { Student } from "../types/student";
import { SkeletonGrid } from "../components/Loader";
import { Modal } from "../components/Modal";
import { useToast } from "../components/Toast";

export const StudentList: React.FC = () => {
  const [students, setStudents] = useState<Student[]>([]);
  const [search, setSearch] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(true);
  const [deleteModalOpen, setDeleteModalOpen] = useState<boolean>(false);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const { showToast } = useToast();

  const fetchStudents = async (query?: string): Promise<void> => {
    try {
      const fetchedStudents: Student[] = await studentService.getAllStudents(query);
      setStudents(fetchedStudents);
    } catch (err: unknown) {
      showToast("Failed to load students list", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout((): void => {
      fetchStudents(search);
    }, 300);

    return (): void => clearTimeout(timer);
  }, [search]);

  const handleDeleteClick = (student: Student): void => {
    setSelectedStudent(student);
    setDeleteModalOpen(true);
  };

  const handleDeleteConfirm = async (): Promise<void> => {
    if (!selectedStudent) {
      return;
    }
    try {
      setLoading(true);
      await studentService.deleteStudent(selectedStudent.id);
      showToast(`Student ${selectedStudent.name} deleted successfully`, "success");
      setStudents((prev) => prev.filter((s: Student) => s.id !== selectedStudent.id));
    } catch (err: unknown) {
      showToast("Failed to delete student", "error");
    } finally {
      setDeleteModalOpen(false);
      setSelectedStudent(null);
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Student Directory</h1>
          <p className="page-subtitle">Manage and search students registered in the system.</p>
        </div>
        <Link to="/students/add" className="btn btn-primary">
          <UserPlus size={18} />
          <span>Add Student</span>
        </Link>
      </div>

      <div className="actions-bar">
        <div className="search-container">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            className="search-input"
            placeholder="Search by name, email, or course..."
            value={search}
            onChange={(e: React.ChangeEvent<HTMLInputElement>): void => setSearch(e.target.value)}
          />
        </div>
      </div>

      {loading && students.length === 0 ? (
        <SkeletonGrid count={6} />
      ) : students.length === 0 ? (
        <div className="card empty-state">
          <div className="empty-state-icon">
            <GraduationCap size={32} />
          </div>
          <h3>No students found</h3>
          <p>We couldn't find any students matching your search criteria.</p>
          <Link to="/students/add" className="btn btn-primary" style={{ marginTop: "8px" }}>
            Register New Student
          </Link>
        </div>
      ) : (
        <div className="students-grid">
          {students.map((student: Student) => (
            <div key={student.id} className="card student-card">
              <div className="student-card-header">
                <div className="student-avatar">
                  {student.name.substring(0, 2).toUpperCase()}
                </div>
                <div className="student-meta-info">
                  <h3 className="student-name" title={student.name}>
                    {student.name}
                  </h3>
                  <span className="student-course">{student.course}</span>
                </div>
              </div>

              <div className="student-card-body">
                <div className="student-detail-row" style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ color: "var(--text-secondary)", fontSize: "0.8rem" }}>Student ID:</span>
                  <span style={{ fontWeight: 600 }}>{student.student_id}</span>
                </div>
                <div className="student-detail-row" style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ color: "var(--text-secondary)", fontSize: "0.8rem" }}>Department:</span>
                  <span>{student.department}</span>
                </div>
                <div className="student-detail-row" style={{ marginTop: "4px" }}>
                  <Mail size={14} style={{ color: "var(--primary)" }} />
                  <span style={{ textOverflow: "ellipsis", overflow: "hidden", whiteSpace: "nowrap" }}>
                    {student.email}
                  </span>
                </div>
                <div className="student-detail-row">
                  <Calendar size={14} style={{ color: "var(--secondary)" }} />
                  <span>Age: {student.age} years old</span>
                </div>
              </div>

              <div className="student-card-actions">
                <Link to={`/students/${student.id}`} className="btn-icon" title="View Profile">
                  <Eye size={16} />
                </Link>
                <Link to={`/students/edit/${student.id}`} className="btn-icon" title="Edit Student">
                  <Edit2 size={16} />
                </Link>
                <button
                  onClick={(): void => handleDeleteClick(student)}
                  className="btn-icon btn-icon-danger"
                  title="Delete Student"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        isOpen={deleteModalOpen}
        title="Confirm Student Deletion"
        description={`Are you sure you want to permanently delete the profile of ${selectedStudent?.name}? This action cannot be undone.`}
        confirmText="Confirm Delete"
        cancelText="Cancel"
        onConfirm={handleDeleteConfirm}
        onCancel={(): void => {
          setDeleteModalOpen(false);
          setSelectedStudent(null);
        }}
      />
    </div>
  );
};

export default StudentList;
