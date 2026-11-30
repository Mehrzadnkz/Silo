// =====================================================================
// GuestRoute.tsx
// The opposite of ProtectedRoute: wraps pages that only visitors who
// are NOT logged in should see (login, register, OTP).
// A logged-in user who opens them is sent to the dashboard.
// =====================================================================
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "./useAuth";
import AuthLoader from "./AuthLoader.tsx";

export default function GuestRoute() {
  const { isAuthenticated, loading } = useAuth();

  // Wait until the server has confirmed the login
  if (loading) return <AuthLoader />;

  // Already logged in -> the dashboard
  if (isAuthenticated) return <Navigate to="/dashboard" replace />;

  // Not logged in -> show the requested page
  return <Outlet />;
}
