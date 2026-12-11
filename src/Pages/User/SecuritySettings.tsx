// =====================================================================
// SecuritySettings.tsx
// =====================================================================
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  listSessions,
  revokeSession,
  type UserSession,
} from "@/services/sessions.service";
import { Smartphone, Monitor, Globe, Clock, ShieldCheck } from "lucide-react";

export default function SecuritySettings() {
  const { t } = useTranslation();
  const [sessions, setSessions] = useState<UserSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    listSessions()
      .then((items) => setSessions(items))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleLogoutDevice = async (sessionId: string) => {
    try {
      await revokeSession(sessionId);
      setSessions((prev) => prev.filter((s) => s.id !== sessionId));
    } catch {
      alert(t("errors.serverError"));
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg("");
    try {
      // Password change logic goes here.
      setMsg(t("settings.passwordChanged"));
    } catch {
      setMsg(t("errors.serverError"));
    }
  };

  const getDeviceIcon = (os: string) => {
    if (os.toLowerCase().includes("windows"))
      return <Monitor className="size-5 text-blue-500" />;
    if (os.toLowerCase().includes("apple") || os.toLowerCase().includes("ios"))
      return <Smartphone className="size-5 text-neutral-500" />;
    return <Globe className="size-5 text-neutral-500" />;
  };

  const formatDate = (dateStr: string) => {
    if (!dateStr) return "-";
    const d = new Date(dateStr.replace(" ", "T"));
    return isNaN(d.getTime()) ? "-" : d.toLocaleString();
  };

  if (loading) return <div className="p-4">{t("common.loading")}</div>;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{t("settings.securityTitle")}</h1>

      {/* Devices List */}
      <div className="rounded-2xl border border-neutral-200 bg-white p-6 dark:border-neutral-800 dark:bg-neutral-950/50">
        <div className="mb-4 flex items-center gap-2">
          <ShieldCheck className="size-5 text-green-500" />
          <h2 className="text-lg font-semibold">
            {t("settings.devicesTitle")}
          </h2>
        </div>
        <ul className="space-y-4">
          {sessions.map((s) => (
            <li
              key={s.id}
              className="flex items-center justify-between border-b pb-3 last:border-0 dark:border-neutral-800"
            >
              <div className="flex items-center gap-3">
                {getDeviceIcon(s.os)}
                <div>
                  <p className="font-medium">
                    {s.os} · {s.browser}
                  </p>
                  <p className="text-xs text-neutral-500">
                    {s.ip} {s.location && `· ${s.location}`}
                  </p>
                  <p className="text-xs text-neutral-500 flex items-center gap-1">
                    <Clock className="size-3" />
                    {t("settings.lastSeen")}: {formatDate(s.last_seen)}
                  </p>
                </div>
              </div>
              <button
                onClick={() => handleLogoutDevice(s.id)}
                className="rounded-lg bg-red-50 px-3 py-1 text-xs font-semibold text-red-600 hover:bg-red-100 dark:bg-red-900/20 dark:text-red-400"
              >
                {t("settings.logoutDevice")}
              </button>
            </li>
          ))}
          {sessions.length === 0 && (
            <p className="text-sm text-neutral-500">
              {t("settings.noDevices")}
            </p>
          )}
        </ul>
      </div>

      {/* Change Password Form */}
      <div className="rounded-2xl border border-neutral-200 bg-white p-6 dark:border-neutral-800 dark:bg-neutral-950/50">
        <h2 className="mb-4 text-lg font-semibold">
          {t("settings.changePasswordTitle")}
        </h2>
        {msg && <p className="mb-4 text-sm text-blue-600">{msg}</p>}
        <form onSubmit={handleChangePassword} className="space-y-4">
          <div>
            <label className="text-sm font-medium">
              {t("settings.oldPassword")}
            </label>
            <input
              type="password"
              value={oldPassword}
              onChange={(e) => setOldPassword(e.target.value)}
              className="mt-1 w-full rounded-lg border border-neutral-300 p-2 dark:border-neutral-700 dark:bg-neutral-800"
              required
            />
          </div>
          <div>
            <label className="text-sm font-medium">
              {t("settings.newPassword")}
            </label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="mt-1 w-full rounded-lg border border-neutral-300 p-2 dark:border-neutral-700 dark:bg-neutral-800"
              required
            />
          </div>
          <button
            type="submit"
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            {t("settings.changePasswordButton")}
          </button>
        </form>
      </div>
    </div>
  );
}
