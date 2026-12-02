// =====================================================================
// AccountSettings.tsx
// =====================================================================
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/auth";
import EditProfileModal from "../EditProfileModal";

export default function AccountSettings() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [isEditing, setIsEditing] = useState(false);

  if (!user) return null;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{t("settings.accountTitle")}</h1>

      <div className="rounded-2xl border border-neutral-200 bg-white p-6 dark:border-neutral-800 dark:bg-neutral-950/50">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">{t("dashboard.profile")}</h2>
          <button
            onClick={() => setIsEditing(true)}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            {t("dashboard.edit")}
          </button>
        </div>

        <dl className="grid gap-4 sm:grid-cols-2">
          <div>
            <dt className="text-sm text-neutral-500">
              {t("dashboard.firstName")}
            </dt>
            <dd className="font-medium">{user.first_name || "-"}</dd>
          </div>
          <div>
            <dt className="text-sm text-neutral-500">
              {t("dashboard.lastName")}
            </dt>
            <dd className="font-medium">{user.last_name || "-"}</dd>
          </div>
          <div>
            <dt className="text-sm text-neutral-500">
              {t("dashboard.username")}
            </dt>
            <dd className="font-medium">{user.username || "-"}</dd>
          </div>
          <div>
            <dt className="text-sm text-neutral-500">{t("dashboard.email")}</dt>
            <dd className="font-medium" dir="ltr">
              {user.email || "-"}
            </dd>
          </div>
          <div>
            <dt className="text-sm text-neutral-500">{t("dashboard.phone")}</dt>
            <dd className="font-medium" dir="ltr">
              {user.phone_number}
            </dd>
          </div>
        </dl>
      </div>

      {isEditing && <EditProfileModal onClose={() => setIsEditing(false)} />}
    </div>
  );
}
