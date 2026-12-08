// =====================================================================
// AdminLayout.tsx
// Shell of the staff panel: side navigation, current section header and
// the session heartbeat. Navigation entries are filtered by the module
// permissions of the signed-in account, so an admin only ever sees the
// areas they can actually read.
// =====================================================================
import { useState } from "react";
import { Link, Navigate, Outlet, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowLeft, LogOut, Menu, ShieldCheck, X } from "lucide-react";
import { useAuth } from "@/auth";
import { usePermissions } from "@/auth/hooks/usePermissions";
import { useHeartbeat } from "@/hooks/useHeartbeat";
import { ADMIN_MODULES, findModuleByPath } from "@/config/adminModules";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { pb } from "@/auth/lib/pocketbase";
import { cn } from "@/lib/utils";

export default function AdminLayout() {
  const { hasAccess, loading, permissions } = usePermissions();
  const { logout, user } = useAuth();
  const { t } = useTranslation();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  // Staff browsing the panel count as online for the status indicator.
  useHeartbeat();

  if (loading) {
    return (
      <div className="flex min-h-dvh items-center justify-center text-sm text-neutral-500">
        {t("admin.loading")}
      </div>
    );
  }

  // Without read access to the panel itself this account is not staff.
  if (!hasAccess("admin_panel", "read")) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleLogout = () => {
    logout();
    window.location.href = "/login";
  };

  const visibleModules = ADMIN_MODULES.filter((module) =>
    hasAccess(module.key, "read"),
  );

  const currentModule = findModuleByPath(location.pathname);
  const fullName =
    `${user?.first_name ?? ""} ${user?.last_name ?? ""}`.trim() ||
    user?.username ||
    user?.email ||
    "";

  const avatarUrl = user?.avatar
    ? `${pb.baseUrl}/api/files/accounts/${user.id}/${user.avatar}`
    : undefined;

  return (
    <div className="flex min-h-dvh bg-neutral-100 dark:bg-neutral-900">
      {/* Small screens: dim the page behind the drawer. */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
          onClick={() => setMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-e border-neutral-200 bg-white transition-transform duration-300 md:static md:translate-x-0 dark:border-neutral-800 dark:bg-neutral-950",
          menuOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex items-center justify-between px-4 pt-5 pb-4">
          <div>
            <p className="text-xs font-semibold tracking-wide text-blue-600 uppercase dark:text-blue-400">
              {t("admin.panelTitle")}
            </p>
            <p className="text-sm font-semibold text-neutral-800 dark:text-neutral-100">
              {t("admin.panelSubtitle")}
            </p>
          </div>
          <Button
            variant="ghost"
            size="icon-sm"
            className="md:hidden"
            onClick={() => setMenuOpen(false)}
            aria-label={t("admin.closeMenu")}
          >
            <X />
          </Button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-2 pb-2">
          {visibleModules.map((module) => {
            const Icon = module.icon;
            // "/admin" must not look active on every nested page.
            const isActive =
              currentModule?.key === module.key &&
              (module.path === "/admin"
                ? location.pathname === "/admin"
                : location.pathname.startsWith(module.path));

            return (
              <Link
                key={module.key}
                to={module.path}
                onClick={() => setMenuOpen(false)}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300"
                    : "text-neutral-600 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800",
                )}
              >
                <Icon className="size-4 shrink-0" />
                <span className="truncate">{t(module.labelKey)}</span>
              </Link>
            );
          })}
        </nav>

        <div className="space-y-3 border-t border-neutral-200 p-3 dark:border-neutral-800">
          <div className="flex items-center gap-2.5 rounded-lg bg-neutral-50 p-2 dark:bg-neutral-900">
            <Avatar>
              {avatarUrl && <AvatarImage src={avatarUrl} alt="" />}
              <AvatarFallback>
                {fullName.slice(0, 1).toUpperCase() || "?"}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-neutral-800 dark:text-neutral-100">
                {fullName}
              </p>
              <p className="flex items-center gap-1 text-[11px] text-neutral-500">
                <ShieldCheck className="size-3" />
                {t("admin.rankLabel", { rank: permissions.rank })}
              </p>
            </div>
          </div>

          <Link
            to="/dashboard"
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-neutral-600 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800"
          >
            <ArrowLeft className="size-4" />
            {t("admin.backToDashboard")}
          </Link>

          <Button
            variant="ghost"
            onClick={handleLogout}
            className="w-full justify-start gap-3 rounded-lg px-3 text-sm font-medium text-red-600 hover:bg-red-50 hover:text-red-700 dark:text-red-400 dark:hover:bg-red-900/20"
          >
            <LogOut className="size-4" />
            {t("admin.logout")}
          </Button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center gap-3 border-b border-neutral-200 bg-white/80 px-4 py-3 backdrop-blur md:px-6 dark:border-neutral-800 dark:bg-neutral-950/70">
          <Button
            variant="outline"
            size="icon-sm"
            className="md:hidden"
            onClick={() => setMenuOpen(true)}
            aria-label={t("admin.openMenu")}
          >
            <Menu />
          </Button>

          <div className="min-w-0 flex-1">
            <h1 className="truncate text-sm font-semibold text-neutral-900 dark:text-neutral-100">
              {currentModule ? t(currentModule.labelKey) : t("admin.panelTitle")}
            </h1>
          </div>

          {permissions.full_access && (
            <Badge variant="secondary">{t("admin.fullAccessBadge")}</Badge>
          )}
        </header>

        <main className="min-w-0 flex-1 p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
