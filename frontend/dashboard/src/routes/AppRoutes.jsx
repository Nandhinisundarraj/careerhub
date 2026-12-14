
import { Routes, Route, Navigate } from "react-router-dom";

// Authentication pages
import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";
import VerifyOtp from "../pages/auth/VerifyOtp";

// Candidate pages
import CandidateLayout from "../layouts/CandidateLayout";
import Dashboard from "../pages/candidate/Dashboard";
import FindJobs from "../pages/candidate/FindJobs";
import MyApplications from "../pages/candidate/MyApplications";
import SavedJobs from "../pages/candidate/SavedJobs";
import Profile from "../pages/candidate/Profile";
import JobDetails from "../pages/candidate/JobDetails";

// Employer pages
import EmployerLayout from "../layouts/EmployerLayout";
import EmployerDashboard from "../pages/employer/EmployerDashboard";
import EmployerJobs from "../pages/employer/EmployerJobs";
import PostJob from "../pages/employer/PostJob";
import Applicants from "../pages/employer/Applicants";
import ApplicantProfile from "../pages/employer/ApplicantProfile";
import EmployerProfile from "../pages/employer/EmployerProfile";

// Common pages
import Forbidden from "../pages/common/Forbidden";

// Route protection
import ProtectedRoute from "../components/common/ProtectedRoute";
import RoleRoute from "../components/common/RoleRoute";

function AppRoutes() {
  return (
    <Routes>
      {/* Default route */}
      <Route path="/" element={<Navigate to="/login" replace />} />

      {/* Authentication routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/verify-otp" element={<VerifyOtp />} />
      {/* Candidate routes */}
      <Route element={<ProtectedRoute />}>
        <Route element={<RoleRoute allowedRole="CANDIDATE" />}>
          <Route path="/candidate" element={<CandidateLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="jobs" element={<FindJobs />} />
            <Route path="jobs/:jobId" element={<JobDetails />} />
            <Route path="applications" element={<MyApplications />} />
            <Route path="saved-jobs" element={<SavedJobs />} />
            <Route path="profile" element={<Profile />} />
          </Route>
        </Route>
      </Route>

      {/* Employer routes */}
      <Route element={<ProtectedRoute />}>
        <Route element={<RoleRoute allowedRole="EMPLOYER" />}>
          <Route path="/employer" element={<EmployerLayout />}>
            <Route index element={<EmployerDashboard />} />
            <Route path="jobs" element={<EmployerJobs />} />
            <Route path="post-job" element={<PostJob />} />
            <Route path="applicants" element={<Applicants />} />
            <Route
              path="applicants/:applicationId"
              element={<ApplicantProfile />}
            />
            <Route path="profile" element={<EmployerProfile />} />
          </Route>
        </Route>
      </Route>

      {/* Forbidden page */}
      <Route path="/forbidden" element={<Forbidden />} />

      {/* Page not found */}
      <Route path="*" element={<h1>404 - Page Not Found</h1>} />
    </Routes>
  );
}

export default AppRoutes;
