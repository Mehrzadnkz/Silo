// =====================================================================
// AdminLayout.tsx
// =====================================================================
import { Navigate, Outlet, Link, useLocation } from "react-router-dom";
import { usePermissions } from "@/auth/hooks/usePermissions";
import { useAuth } from "@/auth";
import {
  LayoutDashboard,
  LogOut,
  ArrowLeft,
  Users,
  Contact,
  Car,
  Share2,
  Mail,
  Ticket,
  Shield,
  Globe,
} from "lucide-react";

export default function AdminLayout() {
  const { hasAccess, loading } = usePermissions();
  const { logout } = useAuth();
  const location = useLocation();

  if (loading) return <div className="p-8 text-center">Loading...</div>;

  // If the user has no admin-level access to the dashboard, redirect.
  if (!hasAccess("admin_panel", "read"))
    return <Navigate to="/dashboard" replace />;

  const handleLogout = () => {
    logout();
    window.location.href = "/login";
  };

  // All possible modules for the admin panel.
  const menuItems = [
    {
      name: "Overview",
      path: "/admin",
      icon: LayoutDashboard,
      module: "admin_panel",
    },
    {
      name: "Accounts",
      path: "/admin/accounts",
      icon: Users,
      module: "accounts",
    },
    {
      name: "Persons",
      path: "/admin/persons",
      icon: Contact,
      module: "persons",
    },
    {
      name: "Vehicles",
      path: "/admin/vehicles",
      icon: Car,
      module: "vehicles",
    },
    {
      name: "Social Media",
      path: "/admin/social",
      icon: Share2,
      module: "social_media",
    },
    { name: "Emails", path: "/admin/emails", icon: Mail, module: "emails" },
    {
      name: "Tickets",
      path: "/admin/tickets",
      icon: Ticket,
      module: "tickets",
    },
    {
      name: "Admins",
      path: "/admin/admins",
      icon: Shield,
      module: "admin_management",
    },
    { name: "VPN Manager", path: "/admin/vpn", icon: Globe, module: "vpn" },
  ];

  return (
    <div className="flex min-h-dvh bg-neutral-100 dark:bg-neutral-900">
      <aside className="w-64 border-r border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-950 flex flex-col">
        <h2 className="mb-6 text-xl font-bold text-blue-600 dark:text-blue-400">
          Admin Panel
        </h2>

        <nav className="space-y-2 flex-1">
          {menuItems
            .filter((item) => hasAccess(item.module, "read"))
            .map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"
                      : "text-neutral-600 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800"
                  }`}
                >
                  <Icon className="size-4" />
                  {item.name}
                </Link>
              );
            })}
        </nav>

        <div className="mt-auto border-t pt-4 dark:border-neutral-800 space-y-2">
          <Link
            to="/dashboard"
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-neutral-600 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800"
          >
            <ArrowLeft className="size-4" />
            Back to Dashboard
          </Link>
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20"
          >
            <LogOut className="size-4" />
            Logout
          </button>
        </div>
      </aside>

      <main className="flex-1 p-6">
        <Outlet />
      </main>
    </div>
  );
}
