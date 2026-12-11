
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";

function ProtectedRoute() {
  const { user, loading } = useAuth();

  // Wait until authentication is verified
  if (loading) {
    return <p>Checking login...</p>;
  }

  // Redirect if user is not logged in
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Allow logged-in users
  return <Outlet />;
}

export default ProtectedRoute;
