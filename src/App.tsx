// =====================================================================
// App.tsx
// Defines all routes of the application.
// Admin routes are wrapped in ModuleGuard so a bookmarked URL cannot open
// a section the signed-in role has no read permission for.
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
import AdminOverview from "./Pages/Admin/Overview";
import AdminAccounts from "./Pages/Admin/Accounts";
import AdminAccountDetail from "./Pages/Admin/AccountDetail";
import AdminPersons from "./Pages/Admin/Persons";
import AdminPersonDetail from "./Pages/Admin/PersonDetail";
import AdminRoles from "./Pages/Admin/Roles";
import AdminTickets from "./Pages/Admin/Tickets";
import AdminVpn from "./Pages/Admin/Vpn";
import AdminRecords from "./Pages/Admin/Records";
import ModuleGuard from "./components/admin/ModuleGuard";
import {
  EMAILS_CONFIG,
  SOCIAL_CONFIG,
  VEHICLES_CONFIG,
} from "./config/adminRecords";
import UserLayout from "./Pages/UserLayout";
import AccountSettings from "./Pages/User/AccountSettings";
import SecuritySettings from "./Pages/User/SecuritySettings";
import SupportTickets from "./Pages/User/SupportTickets";
import VPN from "./Pages/User/VPN";
import Subscription from "./Pages/User/Subscription";

import Terms from "./Pages/Terms";
import Privacy from "./Pages/Privacy";
import NotFound from "./Pages/NotFound";
import EmailManager from "./Pages/User/EmailManager";
import SocialMedia from "./Pages/User/SocialMedia";
import Persons from "./Pages/User/Persons";
import Vehicles from "./Pages/User/Vehicles";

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
            <Route path="/dashboard/emails" element={<EmailManager />} />
            <Route path="/dashboard/support" element={<SupportTickets />} />
            <Route path="/dashboard/subscription" element={<Subscription />} />
            <Route path="/dashboard/vpn" element={<VPN />} />
            <Route path="/dashboard/emails" element={<EmailManager />} />
            <Route path="/dashboard/vehicles" element={<Vehicles />} />
            <Route path="/dashboard/persons" element={<Persons />} />
            <Route path="/dashboard/social" element={<SocialMedia />} />
          </Route>

          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminOverview />} />

            <Route
              path="accounts"
              element={
                <ModuleGuard module="accounts">
                  <AdminAccounts />
                </ModuleGuard>
              }
            />
            <Route
              path="accounts/:id"
              element={
                <ModuleGuard module="accounts">
                  <AdminAccountDetail />
                </ModuleGuard>
              }
            />

            <Route
              path="persons"
              element={
                <ModuleGuard module="persons">
                  <AdminPersons />
                </ModuleGuard>
              }
            />
            <Route
              path="persons/:id"
              element={
                <ModuleGuard module="persons">
                  <AdminPersonDetail />
                </ModuleGuard>
              }
            />

            <Route
              path="vehicles"
              element={
                <ModuleGuard module="vehicles">
                  <AdminRecords config={VEHICLES_CONFIG} />
                </ModuleGuard>
              }
            />
            <Route
              path="social"
              element={
                <ModuleGuard module="social_media">
                  <AdminRecords config={SOCIAL_CONFIG} />
                </ModuleGuard>
              }
            />
            <Route
              path="emails"
              element={
                <ModuleGuard module="emails">
                  <AdminRecords config={EMAILS_CONFIG} />
                </ModuleGuard>
              }
            />

            <Route
              path="tickets"
              element={
                <ModuleGuard module="tickets">
                  <AdminTickets />
                </ModuleGuard>
              }
            />
            <Route
              path="admins"
              element={
                <ModuleGuard module="admin_management">
                  <AdminRoles />
                </ModuleGuard>
              }
            />
            <Route
              path="vpn"
              element={
                <ModuleGuard module="vpn">
                  <AdminVpn />
                </ModuleGuard>
              }
            />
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
