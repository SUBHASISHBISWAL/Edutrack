import React, { useState } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import TopNavbar from "./components/TopNavbar";
import { ToastProvider } from "./components/Toast";
import { AuthProvider, useAuth } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import { Spinner } from "./components/Loader";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Dashboard from "./pages/Dashboard";
import StudentList from "./pages/StudentList";
import StudentForm from "./pages/StudentForm";
import StudentDetails from "./pages/StudentDetails";
import UserManagement from "./pages/UserManagement";
import Profile from "./pages/Profile";
import ChangePassword from "./pages/ChangePassword";
import NotFound from "./pages/NotFound";
import AcademicInfo from "./pages/AcademicInfo";
import Notifications from "./pages/Notifications";
import Settings from "./pages/Settings";

const LayoutWrapper: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(false);
  const { isAuthenticated, loading, user } = useAuth();

  if (loading) {
    return <Spinner message="Authenticating session..." />;
  }

  if (!isAuthenticated || !user) {
    return (
      <div className="app-container" style={{ display: "block", padding: 0 }}>
        <div style={{ padding: "24px" }}>
          <Routes>
            <Route path="/home" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="*" element={<Navigate to="/home" replace />} />
          </Routes>
        </div>
      </div>
    );
  }

  if (user.must_change_password) {
    return (
      <div className="app-container" style={{ display: "block", padding: 0 }}>
        <div style={{ padding: "24px" }}>
          <Routes>
            <Route path="/change-password" element={<ChangePassword />} />
            <Route path="*" element={<Navigate to="/change-password" replace />} />
          </Routes>
        </div>
      </div>
    );
  }

  return (
    <div className="app-container">
      <Sidebar isOpen={sidebarOpen} onClose={(): void => setSidebarOpen(false)} />
      <div className="main-content">
        <TopNavbar onToggleSidebar={(): void => setSidebarOpen(!sidebarOpen)} />
        <Routes>
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />

          {/* Admin Only routes */}
          <Route
            path="/students"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <StudentList />
              </ProtectedRoute>
            }
          />
          <Route
            path="/students/add"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <StudentForm />
              </ProtectedRoute>
            }
          />
          <Route
            path="/students/edit/:id"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <StudentForm />
              </ProtectedRoute>
            }
          />
          <Route
            path="/users"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <UserManagement />
              </ProtectedRoute>
            }
          />

          {/* Admin OR Student Owner details route */}
          <Route
            path="/students/:id"
            element={
              <ProtectedRoute>
                <StudentDetails />
              </ProtectedRoute>
            }
          />

          {/* Student Specific Routes */}
          <Route
            path="/academic"
            element={
              <ProtectedRoute allowedRoles={["student"]}>
                <AcademicInfo />
              </ProtectedRoute>
            }
          />
          <Route
            path="/notifications"
            element={
              <ProtectedRoute allowedRoles={["student"]}>
                <Notifications />
              </ProtectedRoute>
            }
          />
          <Route
            path="/settings"
            element={
              <ProtectedRoute allowedRoles={["student"]}>
                <Settings />
              </ProtectedRoute>
            }
          />

          {/* Redirect home/login/signup to dashboard if logged in */}
          <Route path="/home" element={<Navigate to="/" replace />} />
          <Route path="/login" element={<Navigate to="/" replace />} />
          <Route path="/signup" element={<Navigate to="/" replace />} />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <ToastProvider>
      <AuthProvider>
        <Router>
          <LayoutWrapper />
        </Router>
      </AuthProvider>
    </ToastProvider>
  );
};

export default App;
