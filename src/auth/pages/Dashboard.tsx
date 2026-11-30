// @Cspell:disable
// =====================================================================
// Dashboard.tsx
// The page a user sees after logging in.
// It shows a welcome message and the profile information of the user.
// Only logged-in users can reach it (see ProtectedRoute in App.tsx).
// =====================================================================
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/auth";
import { LogOut, ShieldCheck } from "lucide-react";

export default function Dashboard() {
  const { t } = useTranslation(); // t() = translate a text key
  const { user, logout } = useAuth(); // current user + logout function
  const navigate = useNavigate(); // used to change the page

  // ProtectedRoute already guarantees a user, this keeps TypeScript happy
  if (!user) return null;

  // Show the real name if there is one, otherwise username, otherwise phone
  const fullName = `${user.first_name} ${user.last_name}`.trim();
  const displayName = fullName || user.username || user.phone_number;

  // Log out and go to the login page
  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  // The rows of the profile card (label + value)
  const rows = [
    { label: t("dashboard.fullName"), value: fullName },
    { label: t("dashboard.username"), value: user.username },
    { label: t("dashboard.phone"), value: user.phone_number, ltr: true },
    { label: t("dashboard.email"), value: user.email, ltr: true },
  ];

  return (
    <div className="min-h-dvh bg-neutral-100 text-neutral-800 dark:bg-neutral-900 dark:text-neutral-200">
      {/* ---------- Top bar: page title + logout button ---------- */}
      <header className="border-b border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-950/50">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 sm:px-6">
          <h1 className="text-lg font-bold sm:text-xl">
            {t("dashboard.title")}
          </h1>
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-2 rounded-xl border border-neutral-200 px-3 py-2 text-xs font-semibold text-neutral-700 transition-colors hover:bg-neutral-100 sm:text-sm dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
          >
            <LogOut className="size-4" />
            {t("dashboard.logout")}
          </button>
        </div>
      </header>

      {/* ---------- Page content ---------- */}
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
            {/* Green badge: the phone number was confirmed with the OTP code */}
            <span className="flex items-center gap-1 rounded-full bg-green-100 px-2.5 py-1 text-xs font-semibold text-green-700 dark:bg-green-900/30 dark:text-green-400">
              <ShieldCheck className="size-3.5" />
              {t("dashboard.verified")}
            </span>
          </div>

          <dl className="divide-y divide-neutral-200 dark:divide-neutral-800">
            {rows.map((row) => (
              <div
                key={row.label}
                className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <dt className="text-xs text-neutral-500 sm:text-sm dark:text-neutral-400">
                  {row.label}
                </dt>
                <dd
                  className="text-sm font-medium break-all"
                  dir={row.ltr ? "ltr" : undefined}
                >
                  {row.value || t("dashboard.notSet")}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      </main>
    </div>
  );
}
