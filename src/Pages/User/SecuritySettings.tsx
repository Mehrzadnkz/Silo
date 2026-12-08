// =====================================================================
// SecuritySettings.tsx
// Device sessions and password change for the signed-in account.
// =====================================================================
import { useTranslation } from "react-i18next";
import SessionList from "@/components/SessionList";
import ChangePasswordForm from "@/components/ChangePasswordForm";

export default function SecuritySettings() {
  const { t } = useTranslation();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{t("settings.securityTitle")}</h1>
        <p className="mt-1 text-sm text-neutral-500">
          {t("settings.securitySubtitle")}
        </p>
      </div>

      <SessionList />

      <ChangePasswordForm />
    </div>
  );
}
