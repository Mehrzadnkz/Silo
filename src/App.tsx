// =====================================================================
// App.tsx
// =====================================================================
import { Routes, Route } from "react-router-dom";
import { AuthProvider } from "./auth";
import GuestRoute from "./auth/components/GuestRoute";
import ProtectedRoute from "./auth/components/ProtectedRoute";
import AdminLayout from "./Pages/AdminLayout";

import Home from "./Pages/Home";
import Login from "./auth/pages/Login";
import Register from "./auth/pages/Register";
import Otp from "./auth/pages/Otp";
import Dashboard from "./Pages/Dashboard";
import Terms from "./Pages/Terms";
import Privacy from "./Pages/Privacy";
import NotFound from "./Pages/NotFound";
import UserLayout from "./Pages/UserLayout";

export default function App() {
  return (
    // AuthProvider MUST wrap all routes
    <AuthProvider>
      <Routes>
        <Route element={<GuestRoute />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Route>

        <Route path="/otp" element={<Otp />} />

        <Route element={<ProtectedRoute />}>
          {/* User Routes (wrapped in UserLayout) */}
          <Route element={<UserLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route
              path="/dashboard/subscription"
              element={<div>خرید اشتراک</div>}
            />
            <Route path="/my/accounts" element={<div>اکانت‌های من</div>} />
            <Route path="/my/persons" element={<div>افراد</div>} />
            <Route path="/my/vehicles" element={<div>ماشین‌ها</div>} />
          </Route>

          {/* Admin Routes */}
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<div>Admin Overview</div>} />
            <Route path="accounts" element={<div>Manage Accounts</div>} />
            <Route path="persons" element={<div>Manage Persons</div>} />
            <Route path="vehicles" element={<div>Manage Vehicles</div>} />
            <Route path="social" element={<div>Social Media</div>} />
            <Route path="emails" element={<div>Emails</div>} />
            <Route path="tickets" element={<div>Tickets</div>} />
            <Route path="admins" element={<div>Admins</div>} />
            <Route path="vpn" element={<div>VPN Manager</div>} />
          </Route>
        </Route>

        <Route path="/" element={<Home />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </AuthProvider>
  );
}
