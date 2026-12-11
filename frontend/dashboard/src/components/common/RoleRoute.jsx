
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";

function RoleRoute({ allowedRole }) {
  const { user, loading } = useAuth();

  // Wait until authentication is verified
  if (loading) {
    return <p>Checking permissions...</p>;
  }

  // Redirect if not logged in
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Check user role
  if (user.role !== allowedRole) {
    return <Navigate to="/forbidden" replace />;
  }

  // Allow access if role matches
  return <Outlet />;
}

export default RoleRoute;
