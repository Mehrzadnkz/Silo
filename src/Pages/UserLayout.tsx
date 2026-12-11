// =====================================================================
// UserLayout.tsx
// The layout for regular users. It includes a responsive sidebar with
// nested menu items and a mobile header with a hamburger menu.
// =====================================================================
import { useState } from "react";
import { Outlet } from "react-router-dom";
import {
  Menu,
  User,
  ShieldLock,
  LifeBuoy,
  CreditCard,
  Settings,
  Shield,
  Mail,
  Car,
  Users,
  Globe,
} from "lucide-react";
import { usePermissions } from "@/auth/hooks/usePermissions";
import { useTranslation } from "react-i18next";
import { useHeartbeat } from "@/hooks/useHeartbeat";
import Sidebar, { type SidebarItem } from "@/components/Sidebar";

export default function UserLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { hasAccess } = usePermissions();
  const { t } = useTranslation();

  // Keeps the account marked as online while the tab is focused.
  useHeartbeat();

  // Define the nested menu structure.
  const menuItems: SidebarItem[] = [
    { name: t("dashboard.title"), path: "/dashboard", icon: User },
    {
      name: t("dashboard.profile"),
      icon: User,
      children: [
        {
          name: t("dashboard.accountSettings"),
          path: "/dashboard/account",
          icon: Settings,
        },
        {
          name: t("dashboard.security"),
          path: "/dashboard/security",
          icon: Shield,
        },
      ],
    },
    { name: t("dashboard.vpn"), path: "/dashboard/vpn", icon: ShieldLock },
    {
      name: t("dashboard.support"),
      path: "/dashboard/support",
      icon: LifeBuoy,
    },
    {
      name: t("dashboard.subscription"),
      path: "/dashboard/subscription",
      icon: CreditCard,
    },
    { name: t("dashboard.emails"), path: "/dashboard/emails", icon: Mail },
    { name: t("dashboard.vehicles"), path: "/dashboard/vehicles", icon: Car },
    { name: t("dashboard.persons"), path: "/dashboard/persons", icon: Users },
    {
      name: t("dashboard.socialMedia"),
      path: "/dashboard/social",
      icon: Globe,
    },

    // Admin Panel link (only if the user has admin access)
    ...(hasAccess("admin_panel", "read")
      ? [{ name: t("dashboard.adminPanel"), path: "/admin", icon: Menu }]
      : []),
  ];

  return (
    <div className="flex min-h-dvh bg-neutral-100 dark:bg-neutral-900">
      <Sidebar
        items={menuItems}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      <div className="flex flex-1 flex-col">
        {/* Mobile Header with Hamburger Menu */}
        <header className="flex items-center justify-between border-b border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-950 md:hidden">
          <h1 className="text-lg font-bold">{t("dashboard.title")}</h1>
          <button
            onClick={() => setIsSidebarOpen(true)}
            className="rounded-lg p-2 text-neutral-600 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800"
          >
            <Menu className="size-6" />
          </button>
        </header>

        <main className="flex-1 p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
