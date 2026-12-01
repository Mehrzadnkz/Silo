// =====================================================================
// UserLayout.tsx
// =====================================================================
import { useState } from "react";
import { Outlet } from "react-router-dom";
import { Menu, User, ShieldLock, CreditCard, Users, Contact, Car } from "lucide-react";
import { usePermissions } from "@/auth/hooks/usePermissions";
import Sidebar, { type SidebarItem } from "@/components/sidebar";

export default function UserLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { hasAccess } = usePermissions();

  // Define the menu items for the regular user.
  // Some items may be hidden based on permissions, but for now we show them.
  const menuItems: SidebarItem[] = [
    { name: "پروفایل", path: "/dashboard", icon: User },
    { name: "خرید اشتراک", path: "/dashboard/subscription", icon: CreditCard },
    { name: "VPN", path: "/dashboard/VPN", icon: ShieldLock },
    { name: "اکانت‌های من", path: "/my/accounts", icon: Users },
    { name: "افراد", path: "/my/persons", icon: Contact },
    { name: "ماشین‌ها", path: "/my/vehicles", icon: Car },

    // Admin Panel link (only if the user has admin access)
    (hasAccess("admin_panel", "read")
      ? [{ name: "Admin Panel", path: "/admin", icon: Menu }]
      : []),
  ];

  return (
    <div className="flex min-h-dvh bg-neutral-100 dark:bg-neutral-900">
      {/* Sidebar */}
      <Sidebar
        items={menuItems}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        toggleLang={function (): void {
          throw new Error("Function not implemented.");
        }}
        toggleTheme={function (): void {
          throw new Error("Function not implemented.");
        }}
      />

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col">
        {/* Mobile Header with Hamburger Menu */}
        <header className="flex items-center justify-between border-b border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-950 md:hidden">
          <h1 className="text-lg font-bold">داشبورد</h1>
          <button
            onClick={() => setIsSidebarOpen(true)}
            className="rounded-lg p-2 text-neutral-600 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800"
          >
            <Menu className="size-6" />
          </button>
        </header>

        {/* The actual page content */}
        <main className="flex-1 p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
