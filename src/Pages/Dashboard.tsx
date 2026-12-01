// @Cspell:disable
// =====================================================================
// Dashboard.tsx
// The page a user sees after logging in.
// It shows a welcome message, the profile information, and a security
// section with the last device, IP history, and all known devices.
// Only logged-in users can reach it (see ProtectedRoute in App.tsx).
// =====================================================================
// @Cspell:disable
// =====================================================================
// Dashboard.tsx
// =====================================================================
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/auth";
import { getFullProfile } from "@/auth/services/auth.service";
import type { PBAccount } from "@/auth/lib/mapUser";
import { mapUser } from "@/auth/lib/mapUser";
import {
  LogOut,
  ShieldCheck,
  User,
  Edit,
  Smartphone,
  LayoutDashboard,
} from "lucide-react";
import EditProfileModal from "./EditProfileModal";
import { usePermissions } from "@/auth/hooks/usePermissions";

export default function Dashboard() {
  const { t } = useTranslation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [security, setSecurity] = useState<PBAccount | null>(null);
  const [isEditing, setIsEditing] = useState(false); // State for the modal

  const hasFetchedSecurity = useRef(false);

  const { hasAccess } = usePermissions();

  useEffect(() => {
    if (hasFetchedSecurity.current) return;
    hasFetchedSecurity.current = true;

    const timer = setTimeout(() => {
      getFullProfile().then((raw) =>
        setSecurity(mapUser(raw) as unknown as PBAccount),
      );
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  if (!user) return null;

  const fullName = `${user.first_name} ${user.last_name}`.trim();
  const displayName = fullName || user.username || user.phone_number;

  // Build the avatar URL (if an avatar exists)
  const avatarUrl =
    user?.id && user?.avatar
      ? `http://127.0.0.1:8090/api/files/accounts/${user.id}/${user.avatar}`
      : null;

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const devices = Array.isArray(security?.devices) ? security.devices : [];
  const lastDevice = devices.length > 0 ? devices[devices.length - 1] : null;

  const ipHistory: Record<string, number> =
    security?.ip_history &&
    typeof security.ip_history === "object" &&
    !Array.isArray(security.ip_history)
      ? (security.ip_history as Record<string, number>)
      : {};

  return (
    <div className="min-h-dvh bg-neutral-100 text-neutral-800 dark:bg-neutral-900 dark:text-neutral-200">
      {/* ---------- Top bar ---------- */}
      <header className="border-b border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-950/50">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 sm:px-6">
          <h1 className="text-lg font-bold sm:text-xl">
            {t("dashboard.title")}
          </h1>
          {hasAccess("admin_panel", "read") && (
            <button
              onClick={() => navigate("/admin")}
              className="flex items-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 transition-colors hover:bg-blue-100 dark:border-blue-900/50 dark:bg-blue-900/20 dark:text-blue-400"
            >
              <LayoutDashboard className="size-4" />
              Admin Panel
            </button>
          )}
          <button onClick={handleLogout} className="...">
            <LogOut className="size-4" />
            {t("dashboard.logout")}
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
        {/* Welcome card */}
        <section className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm sm:p-6 dark:border-neutral-800 dark:bg-neutral-950/50">
          <h2 className="text-xl font-bold sm:text-2xl">
            {t("dashboard.welcome")} {displayName}
          </h2>
          <p className="mt-2 text-sm text-neutral-500 dark:text-neutral-400">
            {t("dashboard.welcomeSubtitle")}
          </p>
        </section>

        {/* Profile card */}
        <section className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm sm:p-6 dark:border-neutral-800 dark:bg-neutral-950/50">
          <div className="mb-4 flex items-center justify-between gap-2">
            <h3 className="text-base font-semibold sm:text-lg">
              {t("dashboard.profile")}
            </h3>
            <button
              onClick={() => setIsEditing(true)}
              className="flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
            >
              <Edit className="size-3.5" /> {t("dashboard.edit")}
            </button>
          </div>

          {/* Avatar + Basic Info */}
          <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt="Avatar"
                className="size-20 rounded-full object-cover border border-neutral-200 dark:border-neutral-700"
                onError={(e) => {
                  // اگر عکس لود نشد، آن را مخفی کن
                  e.currentTarget.style.display = "none";
                }}
              />
            ) : (
              <div className="flex size-20 items-center justify-center rounded-full bg-neutral-200 text-neutral-500 dark:bg-neutral-800">
                <User className="size-10" />
              </div>
            )}

            <dl className="w-full space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-neutral-500">{t("dashboard.fullName")}</dt>
                <dd className="font-medium">
                  {fullName || t("dashboard.notSet")}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-neutral-500">{t("dashboard.username")}</dt>
                <dd className="font-medium">
                  {user.username || t("dashboard.notSet")}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-neutral-500">{t("dashboard.phone")}</dt>
                <dd className="font-medium" dir="ltr">
                  {user.phone_number}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-neutral-500">{t("dashboard.email")}</dt>
                <dd className="font-medium" dir="ltr">
                  {user.email || t("dashboard.notSet")}
                </dd>
              </div>

              {/* Role Badge */}
              <div className="flex justify-between items-center pt-2 border-t dark:border-neutral-800">
                <dt className="text-neutral-500">{t("dashboard.role")}</dt>
                <dd>
                  <span className="inline-flex items-center gap-1 rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-semibold text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
                    <ShieldCheck className="size-3" />
                    {hasAccess("admin_panel", "read") ? "Admin" : "Member"}
                  </span>
                </dd>
              </div>
            </dl>
          </div>
        </section>

        {/* Security card */}
        {security && (
          <section className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm sm:p-6 dark:border-neutral-800 dark:bg-neutral-950/50">
            <h3 className="mb-4 text-base font-semibold sm:text-lg">
              {t("dashboard.security")}
            </h3>

            <div className="mb-4">
              <p className="text-xs text-neutral-500">
                {t("dashboard.lastLogin")}
              </p>
              {lastDevice ? (
                <p className="text-sm">
                  <Smartphone className="inline size-4 mr-1" />
                  {lastDevice.os} · {lastDevice.browser} · {lastDevice.ip}
                  <br />
                  <span className="text-xs text-neutral-500">
                    {new Date(lastDevice.last_seen).toLocaleString()}
                  </span>
                </p>
              ) : (
                <p className="text-sm text-neutral-500">
                  {t("dashboard.noDevices")}
                </p>
              )}
            </div>

            <div className="mb-4">
              <p className="text-xs text-neutral-500">
                {t("dashboard.ipHistory")}
              </p>
              <ul className="text-sm">
                {Object.entries(ipHistory).map(([ip, count]) => (
                  <li key={ip}>
                    {ip} — {count}{" "}
                    {count === 1 ? t("dashboard.login") : t("dashboard.logins")}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="text-xs text-neutral-500">
                {t("dashboard.allDevices")}
              </p>
              <ul className="space-y-2 text-sm">
                {devices.map((d, i) => (
                  <li key={i} className="border-b pb-2 dark:border-neutral-800">
                    <strong>{d.os}</strong> · {d.browser} · {d.ip}
                    <br />
                    <span className="text-xs text-neutral-500">
                      {t("dashboard.firstSeen")}:{" "}
                      {new Date(d.first_seen).toLocaleString()}
                      <br />
                      {t("dashboard.lastSeen")}:{" "}
                      {new Date(d.last_seen).toLocaleString()}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}
      </main>

      {/* Modal for editing profile */}
      {isEditing && <EditProfileModal onClose={() => setIsEditing(false)} />}
    </div>
  );
}
