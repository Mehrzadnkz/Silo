// =====================================================================
// SecuritySettings.tsx
// =====================================================================
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { getFullProfile } from "@/auth/services/auth.service";
import { mapUser } from "@/auth/lib/mapUser";
import { Smartphone, Monitor, Globe, Clock, ShieldCheck } from "lucide-react";
import type { UserDevice } from "@/auth/types/auth";

export default function SecuritySettings() {
  const { t } = useTranslation();

  const [devices, setDevices] = useState<UserDevice[]>([]);
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    getFullProfile().then((raw) => {
      const user = mapUser(raw);
      // Ensure it's an array, then sort by last_seen (newest first).
      const deviceList = Array.isArray(user.devices) ? user.devices : [];
      deviceList.sort(
        (a, b) =>
          new Date(b.last_seen).getTime() - new Date(a.last_seen).getTime(),
      );
      setDevices(deviceList);
    });
  }, []);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg("");
    try {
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

  // Helper to format the date safely
  const formatDate = (dateStr: string) => {
    if (!dateStr) return "-";
    const d = new Date(dateStr);
    return isNaN(d.getTime()) ? "-" : d.toLocaleString();
  };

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
          {devices.map((d, i) => (
            <li
              key={i}
              className="flex items-center justify-between border-b pb-3 last:border-0 dark:border-neutral-800"
            >
              <div className="flex items-center gap-3">
                {getDeviceIcon(d.os)}
                <div>
                  <p className="font-medium">
                    {d.os} · {d.browser}
                  </p>
                  <p className="text-xs text-neutral-500">{d.ip}</p>
                  <p className="text-xs text-neutral-500 flex items-center gap-1">
                    <Clock className="size-3" />
                    {t("settings.lastSeen")}: {formatDate(d.last_seen)}
                  </p>
                </div>
              </div>
              <button className="rounded-lg bg-red-50 px-3 py-1 text-xs font-semibold text-red-600 hover:bg-red-100 dark:bg-red-900/20 dark:text-red-400 dark:hover:bg-red-900/40">
                {t("settings.logoutDevice")}
              </button>
            </li>
          ))}
          {devices.length === 0 && (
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
