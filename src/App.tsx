// =====================================================================
// App.tsx
// Defines all routes of the application.
//
// IMPORTANT: <AuthProvider> must wrap <Routes> so that every component
// (including GuestRoute and ProtectedRoute) can use the useAuth hook.
// =====================================================================
import { Routes, Route } from "react-router-dom";
import { AuthProvider } from "./auth"; // or "./auth/components/AuthProvider"
import GuestRoute from "./auth/components/GuestRoute";
import ProtectedRoute from "./auth/components/ProtectedRoute";

// Pages
import Home from "./Pages/Home";
import Login from "./auth/pages/Login";
import Register from "./auth/pages/Register";
import Otp from "./auth/pages/Otp";
import Dashboard from "./Pages/Dashboard";
import Terms from "./Pages/Terms";
import Privacy from "./Pages/Privacy";
import NotFound from "./Pages/NotFound";

export default function App() {
  return (
    // AuthProvider MUST be the outermost wrapper.
    // Without it, useAuth() throws "must be used inside <AuthProvider>".
    <AuthProvider>
      <Routes>
        {/* PUBLIC ROUTES (guests only) */}
        <Route element={<GuestRoute />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Route>

        {/* OTP PAGE */}
        <Route path="/otp" element={<Otp />} />

        {/* PROTECTED ROUTES (logged-in users only) */}
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<Dashboard />} />
        </Route>

        {/* OPEN ROUTES (everyone) */}
        <Route path="/" element={<Home />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </AuthProvider>
  );
}
