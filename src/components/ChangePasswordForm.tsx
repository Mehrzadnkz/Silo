// =====================================================================
// ChangePasswordForm.tsx
// Changes the password of the signed-in account through PocketBase.
// A wrong current password is rejected by the server (400), so the form
// only checks the things the client can know: length and confirmation.
// =====================================================================
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { KeyRound } from "lucide-react";
import PasswordInput from "@/components/PasswordInput";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { changePassword } from "@/auth/services/auth.service";

const MIN_LENGTH = 8;

interface FieldErrors {
  current?: string;
  next?: string;
  confirm?: string;
  form?: string;
}

export default function ChangePasswordForm() {
  const { t } = useTranslation();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [errors, setErrors] = useState<FieldErrors>({});
  const [saving, setSaving] = useState(false);
  const [succeeded, setSucceeded] = useState(false);

  const resetMessages = () => {
    setErrors({});
    setSucceeded(false);
  };

  const validate = (): FieldErrors => {
    const next: FieldErrors = {};

    if (!currentPassword) {
      next.current = t("errors.required");
    }

    if (!newPassword) {
      next.next = t("errors.required");
    } else if (newPassword.length < MIN_LENGTH) {
      next.next = t("errors.passwordMinLength");
    } else if (newPassword === currentPassword) {
      next.next = t("settings.passwordSameAsCurrent");
    }

    if (!confirmPassword) {
      next.confirm = t("errors.required");
    } else if (confirmPassword !== newPassword) {
      next.confirm = t("errors.passwordMismatch");
    }

    return next;
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    resetMessages();

    const validation = validate();
    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      return;
    }

    setSaving(true);

    try {
      await changePassword({
        oldPassword: currentPassword,
        password: newPassword,
        passwordConfirm: confirmPassword,
      });

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setSucceeded(true);
    } catch (error) {
      const message = error instanceof Error ? error.message : "";

      if (message === "Invalid current password") {
        setErrors({ current: t("settings.invalidCurrentPassword") });
      } else if (message === "Not authenticated") {
        setErrors({ form: t("errors.serverError") });
      } else {
        setErrors({ form: t("errors.serverError") });
      }
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    "h-10 rounded-lg border-neutral-300 text-sm dark:border-neutral-700 dark:bg-neutral-800";

  return (
    <section className="rounded-2xl border border-neutral-200 bg-white p-6 dark:border-neutral-800 dark:bg-neutral-950/50">
      <div className="mb-5 flex items-start gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
          <KeyRound className="size-4" />
        </span>
        <div>
          <h2 className="text-lg font-semibold">
            {t("settings.changePasswordTitle")}
          </h2>
          <p className="mt-1 text-sm text-neutral-500">
            {t("settings.changePasswordSubtitle")}
          </p>
        </div>
      </div>

      {succeeded && (
        <p
          role="status"
          className="mb-4 rounded-lg bg-green-50 px-3 py-2 text-sm font-medium text-green-700 dark:bg-green-900/20 dark:text-green-400"
        >
          {t("settings.passwordChanged")}
        </p>
      )}

      {errors.form && (
        <p
          role="alert"
          className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-600 dark:bg-red-900/20 dark:text-red-400"
        >
          {errors.form}
        </p>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <Label
            htmlFor="current-password"
            className="mb-1.5 text-sm font-medium"
          >
            {t("settings.oldPassword")}
          </Label>
          <PasswordInput
            id="current-password"
            autoComplete="current-password"
            show={showCurrent}
            onToggle={() => setShowCurrent((value) => !value)}
            value={currentPassword}
            onChange={(event) => setCurrentPassword(event.target.value)}
            aria-invalid={Boolean(errors.current)}
            className={inputClass}
          />
          {errors.current && (
            <p className="mt-1 text-xs text-red-500">{errors.current}</p>
          )}
        </div>

        <div>
          <Label htmlFor="new-password" className="mb-1.5 text-sm font-medium">
            {t("settings.newPassword")}
          </Label>
          <PasswordInput
            id="new-password"
            autoComplete="new-password"
            show={showNew}
            onToggle={() => setShowNew((value) => !value)}
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
            aria-invalid={Boolean(errors.next)}
            className={inputClass}
          />
          {errors.next ? (
            <p className="mt-1 text-xs text-red-500">{errors.next}</p>
          ) : (
            <p className="mt-1 text-xs text-neutral-500">
              {t("settings.passwordRules")}
            </p>
          )}
        </div>

        <div>
          <Label
            htmlFor="confirm-password"
            className="mb-1.5 text-sm font-medium"
          >
            {t("settings.confirmPassword")}
          </Label>
          <PasswordInput
            id="confirm-password"
            autoComplete="new-password"
            show={showConfirm}
            onToggle={() => setShowConfirm((value) => !value)}
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            aria-invalid={Boolean(errors.confirm)}
            className={inputClass}
          />
          {errors.confirm && (
            <p className="mt-1 text-xs text-red-500">{errors.confirm}</p>
          )}
        </div>

        <Button
          type="submit"
          disabled={saving}
          className="h-10 rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white hover:bg-blue-700"
        >
          {saving ? t("common.saving") : t("settings.changePasswordButton")}
        </Button>
      </form>
    </section>
  );
}
