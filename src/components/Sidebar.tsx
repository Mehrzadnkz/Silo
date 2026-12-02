//@Cspell:disable
// =====================================================================
// Sidebar.tsx
// A responsive sidebar with nested menu items, theme and language toggles.
// =====================================================================
import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { X, LogOut, ChevronDown, Sun, Moon, Globe } from "lucide-react";
import { useAuth } from "@/auth";
import { useTranslation } from "react-i18next";
import { applyTheme, getInitialTheme, toggleTheme } from "@/config/theme";
import type { LucideIcon } from "lucide-react";

export interface SidebarItem {
  name: string;
  path?: string;
  icon: LucideIcon;
  children?: SidebarItem[];
}

interface Props {
  items: SidebarItem[];
  isOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({ items, isOpen, onClose }: Props) {
  const location = useLocation();
  const { logout } = useAuth();
  const { t, i18n } = useTranslation();

  // Theme setup
  applyTheme(getInitialTheme());

  // Language toggle
  const toggleLang = () => {
    i18n.changeLanguage(i18n.language === "en" ? "fa" : "en");
  };

  // Check if dark mode is active for the icon
  const isDark = document.documentElement.classList.contains("dark");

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
        <nav className="flex-1 space-y-1 overflow-y-auto">
          {items.map((item) => (
            <SidebarMenuItem
              key={item.name}
              item={item}
              currentPath={location.pathname}
              onClose={onClose}
            />
          ))}
        </nav>

        {/* Footer: Theme, Language and Logout */}
        <div className="mt-auto space-y-3 border-t pt-4 dark:border-neutral-800">
          {/* Language & Theme Toggles */}
          <div className="flex gap-2">
            <button
              onClick={toggleLang}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-neutral-100 px-2 py-2 text-xs font-semibold text-neutral-700 transition-colors hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-700"
            >
              <Globe className="size-3.5" />
              {i18n.language === "en" ? "FA" : "EN"}
            </button>
            <button
              onClick={toggleTheme}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-neutral-100 px-2 py-2 text-xs font-semibold text-neutral-700 transition-colors hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-700"
            >
              {isDark ? (
                <Sun className="size-3.5" />
              ) : (
                <Moon className="size-3.5" />
              )}
              {isDark ? "روشن" : "تاریک"}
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

// ---------------------------------------------------------------------
// SidebarMenuItem
// Recursive component to handle nested items. Uses Link for navigation.
// ---------------------------------------------------------------------
function SidebarMenuItem({
  item,
  currentPath,
  onClose,
}: {
  item: SidebarItem;
  currentPath: string;
  onClose: () => void;
}) {
  const [isExpanded, setIsExpanded] = useState(false);
  const Icon = item.icon;

  // Check if this item or any of its children is the active route.
  const isActive = item.path === currentPath;
  const hasActiveChild = item.children?.some(
    (child) => child.path === currentPath,
  );

  // If the item has children, toggle expansion on click.
  const handleToggle = () => {
    if (item.children) {
      setIsExpanded(!isExpanded);
    }
  };

  // Style for the item container
  const baseClass = `flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors`;
  const activeClass = `bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400`;
  const inactiveClass = `text-neutral-600 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800`;

  return (
    <div>
      {/* If the item has a path, wrap it in a Link for navigation */}
      {item.path ? (
        <Link
          to={item.path}
          onClick={onClose}
          className={`${baseClass} ${
            isActive || hasActiveChild ? activeClass : inactiveClass
          }`}
        >
          <div className="flex items-center gap-3">
            <Icon className="size-4" />
            <span>{item.name}</span>
          </div>
        </Link>
      ) : (
        /* If the item has no path (only children), just a clickable div */
        <div
          onClick={handleToggle}
          className={`${baseClass} cursor-pointer ${
            hasActiveChild ? activeClass : inactiveClass
          }`}
        >
          <div className="flex items-center gap-3">
            <Icon className="size-4" />
            <span>{item.name}</span>
          </div>
          {item.children && (
            <ChevronDown
              className={`size-4 transition-transform ${
                isExpanded ? "rotate-180" : ""
              }`}
            />
          )}
        </div>
      )}

      {/* Children Items */}
      {item.children && isExpanded && (
        <div className="ml-4 mt-1 space-y-1 border-l border-neutral-200 pl-2 dark:border-neutral-800">
          {item.children.map((child) => (
            <SidebarMenuItem
              key={child.name}
              item={child}
              currentPath={currentPath}
              onClose={onClose}
            />
          ))}
        </div>
      )}
    </div>
  );
}
