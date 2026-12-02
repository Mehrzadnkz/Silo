// =====================================================================
// App.tsx
// Defines all routes of the application.
// =====================================================================
import { Routes, Route } from "react-router-dom";
import { AuthProvider } from "./auth";
import GuestRoute from "./auth/components/GuestRoute";
import ProtectedRoute from "./auth/components/ProtectedRoute";

import Home from "./Pages/Home";
import Login from "./auth/pages/Login";
import Register from "./auth/pages/Register";
import Otp from "./auth/pages/Otp";
import AdminLayout from "./Pages/AdminLayout";

import Dashboard from "./Pages/Dashboard";
import UserLayout from "./Pages/UserLayout";
import AccountSettings from "./Pages/User/AccountSettings";
import SecuritySettings from "./Pages/User/SecuritySettings";
import SupportTickets from "./Pages/User/SupportTickets";
import VPN from "./Pages/User/VPN";
import Subscription from "./Pages/User/Subscription";

import Terms from "./Pages/Terms";
import Privacy from "./Pages/Privacy";
import NotFound from "./Pages/NotFound";

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        {/* Public routes (guests only) */}
        <Route element={<GuestRoute />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Route>

        <Route path="/otp" element={<Otp />} />

        {/* Protected routes (logged-in users) */}
        <Route element={<ProtectedRoute />}>
          <Route element={<UserLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/dashboard/account" element={<AccountSettings />} />
            <Route path="/dashboard/security" element={<SecuritySettings />} />
            <Route path="/dashboard/support" element={<SupportTickets />} />
            <Route path="/dashboard/subscription" element={<Subscription />} />
            <Route path="/dashboard/vpn" element={<VPN />} />
          </Route>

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

        {/* Open routes (everyone) */}
        <Route path="/" element={<Home />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </AuthProvider>
  );
}
