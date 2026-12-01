// =====================================================================
// Sidebar.tsx
// A responsive sidebar that can be toggled on mobile.
// =====================================================================
import { Link, useLocation } from "react-router-dom";
import { X, LogOut } from "lucide-react";
import { useAuth } from "@/auth";
import { useTranslation } from "react-i18next";
import type { LucideIcon } from "lucide-react";

export interface SidebarItem {
  name: string;
  path: string;
  icon: LucideIcon;
}

interface Props {
  items: SidebarItem[];
  isOpen: boolean;
  onClose: () => void;
  toggleLang: () => void;
  toggleTheme: () => void;
}

export default function Sidebar({
  items,
  isOpen,
  onClose,
  toggleLang,
  toggleTheme,
}: Props) {
  const location = useLocation();
  const { logout } = useAuth();
  const { t, i18n } = useTranslation();

  const handleLogout = () => {
    logout();
    window.location.href = "/login";
  };

  return (
    <>
      {/* Dark overlay for mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar container */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-white p-4 shadow-xl transition-transform duration-300 dark:bg-neutral-950 md:static md:z-auto md:translate-x-0 md:shadow-none border-r border-neutral-200 dark:border-neutral-800 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl font-bold text-blue-600 dark:text-blue-400">
            {t("dashboard.sidebarTitle")}
          </h2>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-neutral-500 hover:bg-neutral-100 md:hidden dark:hover:bg-neutral-800"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-2 overflow-y-auto">
          {items.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={onClose}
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

        {/* Footer: Theme, Language and Logout */}
        <div className="mt-auto space-y-3 border-t pt-4 dark:border-neutral-800">
          {/* Language & Theme Toggles - Exact code you provided */}
          <div className="flex flex-col gap-2">
            <button
              onClick={toggleLang}
              className="ml-4 rounded bg-gray-200 px-3 py-1 text-sm font-medium text-gray-800 dark:bg-neutral-800 dark:text-neutral-200"
            >
              {i18n.language === "en" ? "🇮🇷 فارسی" : "🇬🇧 English"}
            </button>
            <button
              onClick={toggleTheme}
              className="ml-4 rounded bg-gray-200 px-3 py-1 text-sm font-medium text-gray-800 dark:bg-neutral-800 dark:text-neutral-200"
            >
              {document.documentElement.classList.contains("dark") === true
                ? "☀️"
                : "🌙"}
            </button>
          </div>

          {/* Logout Button */}
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20"
          >
            <LogOut className="size-4" />
            {t("dashboard.logout")}
          </button>
        </div>
      </aside>
    </>
  );
}
