// =====================================================================
// ProtectedRoute.tsx
// Wraps pages that only logged-in users may open (for example the
// dashboard). Usage in App.tsx:
//   <Route element={<ProtectedRoute />}>
//     <Route path="/dashboard" element={<Dashboard />} />
//   </Route>
// =====================================================================
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "./useAuth";
import AuthLoader from "./AuthLoader.tsx";

export default function ProtectedRoute() {
  const { isAuthenticated, loading } = useAuth();

  // Wait until the server has confirmed the login
  if (loading) return <AuthLoader />;

  // Not logged in -> go to the login page
  if (!isAuthenticated) return <Navigate to="/login" replace />;

  // Logged in -> show the requested page
  return <Outlet />;
}
