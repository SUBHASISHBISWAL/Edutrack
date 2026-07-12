import React, { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { Save, ArrowLeft, AlertCircle } from "lucide-react";
import studentService from "../services/studentService";
import type { StudentCreate, Student } from "../types/student";
import { Spinner } from "../components/Loader";
import { useToast } from "../components/Toast";

interface FormErrors {
  student_id?: string;
  name?: string;
  email?: string;
  course?: string;
  department?: string;
  age?: string;
  password?: string;
}

export const StudentForm: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const isEditMode: boolean = !!id;
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [formData, setFormData] = useState<StudentCreate>({
    student_id: "",
    name: "",
    email: "",
    course: "",
    department: "",
    age: 18,
    password: "",
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);

  useEffect(() => {
    if (!isEditMode) {
      return;
    }

    const fetchStudent = async (): Promise<void> => {
      try {
        setLoading(true);
        const student: Student = await studentService.getStudentById(Number(id));
        setFormData({
          student_id: student.student_id,
          name: student.name,
          email: student.email,
          course: student.course,
          department: student.department,
          age: student.age,
          password: "",
        });
      } catch (err: unknown) {
        showToast("Failed to fetch student details for editing", "error");
        navigate("/students");
      } finally {
        setLoading(false);
      }
    };

    fetchStudent();
  }, [id, isEditMode, navigate, showToast]);

  const validateForm = (): boolean => {
    const tempErrors: FormErrors = {};
    let isValid = true;

    if (!formData.student_id.trim()) {
      tempErrors.student_id = "Student ID is required";
      isValid = false;
    }

    if (!formData.name.trim()) {
      tempErrors.name = "Name is required";
      isValid = false;
    } else if (formData.name.length > 100) {
      tempErrors.name = "Name must be less than 100 characters";
      isValid = false;
    }

    const emailRegex: RegExp = /^[\w\.-]+@[\w\.-]+\.\w+$/;
    if (!formData.email.trim()) {
      tempErrors.email = "Email is required";
      isValid = false;
    } else if (!emailRegex.test(formData.email.trim())) {
      tempErrors.email = "Please enter a valid email address";
      isValid = false;
    }

    if (!formData.course.trim()) {
      tempErrors.course = "Course selection is required";
      isValid = false;
    }

    if (!formData.department.trim()) {
      tempErrors.department = "Department is required";
      isValid = false;
    }

    if (!formData.age) {
      tempErrors.age = "Age is required";
      isValid = false;
    } else if (formData.age < 1 || formData.age > 120) {
      tempErrors.age = "Age must be between 1 and 120";
      isValid = false;
    }

    if (!isEditMode && (!formData.password || !formData.password.trim())) {
      tempErrors.password = "Temporary password is required";
      isValid = false;
    } else if (!isEditMode && formData.password && formData.password.length < 8) {
      tempErrors.password = "Temporary password must be at least 8 characters";
      isValid = false;
    }

    setErrors(tempErrors);
    return isValid;
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === "age" ? (value ? Number(value) : "") : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    if (!validateForm()) {
      return;
    }

    try {
      setSubmitting(true);
      if (isEditMode) {
        await studentService.updateStudent(Number(id), formData);
        showToast("Student profile updated successfully", "success");
      } else {
        await studentService.createStudent(formData);
        showToast("Student registered successfully", "success");
      }
      navigate("/students");
    } catch (err: unknown) {
      let emailError = "An error occurred during submission";
      if (err && typeof err === "object" && "response" in err) {
        const axiosError = err as { response: { status: number; data?: { detail?: string } } };
        if (axiosError.response.status === 409) {
          setErrors((prev) => ({ ...prev, email: "This email is already registered" }));
          emailError = "Registration failed: Email already registered";
        } else if (axiosError.response.data?.detail) {
          emailError = axiosError.response.data.detail;
        }
      }
      showToast(emailError, "error");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <Spinner message="Fetching student information..." />;
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">
            {isEditMode ? "Edit Student Profile" : "Register New Student"}
          </h1>
          <p className="page-subtitle">
            {isEditMode
              ? "Update the profile details of the registered student."
              : "Enter details below to register a new student."}
          </p>
        </div>
        <Link to="/students" className="btn btn-secondary">
          <ArrowLeft size={18} />
          <span>Back to List</span>
        </Link>
      </div>

      <div className="card" style={{ maxWidth: "800px", margin: "0 auto" }}>
        <form onSubmit={handleSubmit} noValidate>
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label" htmlFor="student_id">
                Student ID
              </label>
              <input
                type="text"
                id="student_id"
                name="student_id"
                className="form-input"
                placeholder="STU1001"
                value={formData.student_id}
                onChange={handleInputChange}
                disabled={submitting}
              />
              {errors.student_id && (
                <span className="form-error-msg">
                  <AlertCircle size={14} />
                  {errors.student_id}
                </span>
              )}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="name">
                Full Name
              </label>
              <input
                type="text"
                id="name"
                name="name"
                className="form-input"
                placeholder="John Doe"
                value={formData.name}
                onChange={handleInputChange}
                disabled={submitting}
              />
              {errors.name && (
                <span className="form-error-msg">
                  <AlertCircle size={14} />
                  {errors.name}
                </span>
              )}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="email">
                Email Address
              </label>
              <input
                type="email"
                id="email"
                name="email"
                className="form-input"
                placeholder="john.doe@example.com"
                value={formData.email}
                onChange={handleInputChange}
                disabled={submitting}
              />
              {errors.email && (
                <span className="form-error-msg">
                  <AlertCircle size={14} />
                  {errors.email}
                </span>
              )}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="course">
                Course Enrolled
              </label>
              <input
                type="text"
                id="course"
                name="course"
                className="form-input"
                placeholder="Computer Science"
                value={formData.course}
                onChange={handleInputChange}
                disabled={submitting}
              />
              {errors.course && (
                <span className="form-error-msg">
                  <AlertCircle size={14} />
                  {errors.course}
                </span>
              )}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="department">
                Department
              </label>
              <input
                type="text"
                id="department"
                name="department"
                className="form-input"
                placeholder="Engineering"
                value={formData.department}
                onChange={handleInputChange}
                disabled={submitting}
              />
              {errors.department && (
                <span className="form-error-msg">
                  <AlertCircle size={14} />
                  {errors.department}
                </span>
              )}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="age">
                Age
              </label>
              <input
                type="number"
                id="age"
                name="age"
                className="form-input"
                placeholder="20"
                value={formData.age}
                onChange={handleInputChange}
                disabled={submitting}
              />
              {errors.age && (
                <span className="form-error-msg">
                  <AlertCircle size={14} />
                  {errors.age}
                </span>
              )}
            </div>

            {!isEditMode && (
              <div className="form-group">
                <label className="form-label" htmlFor="password">
                  Temporary Password
                </label>
                <input
                  type="text"
                  id="password"
                  name="password"
                  className="form-input"
                  placeholder="At least 8 characters"
                  value={formData.password || ""}
                  onChange={handleInputChange}
                  disabled={submitting}
                />
                {errors.password && (
                  <span className="form-error-msg">
                    <AlertCircle size={14} />
                    {errors.password}
                  </span>
                )}
              </div>
            )}
          </div>

          <div className="form-actions">
            <Link to="/students" className="btn btn-secondary">
              Cancel
            </Link>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              <Save size={18} />
              <span>{submitting ? "Saving..." : "Save Profile"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default StudentForm;
