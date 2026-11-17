// @Cspell:disable
import { useTranslation } from "react-i18next";

interface PasswordStrengthProps {
  password: string;
}

export default function PasswordStrength({ password }: PasswordStrengthProps) {
  const { t } = useTranslation();

  const rules = [
    {
      key: "minLength",
      label: t("errors.passwordMinLength"),
      valid: password.length >= 8,
    },
    {
      key: "uppercase",
      label: t("errors.passwordUppercase"),
      valid: /[A-Z]/.test(password),
    },
    {
      key: "lowercase",
      label: t("errors.passwordLowercase"),
      valid: /[a-z]/.test(password),
    },
    {
      key: "number",
      label: t("errors.passwordNumber"),
      valid: /\d/.test(password),
    },
    {
      key: "special",
      label: t("errors.passwordSpecial"),
      valid: /[!@#$%^&*(),.?":{}|<>_\\-]/.test(password),
    },
  ];

  const passed = rules.filter((r) => r.valid).length;
  const strength = passed / rules.length;

  // رنگ نوار بر اساس قدرت
  const barColor =
    strength <= 0.4
      ? "bg-red-500"
      : strength <= 0.8
        ? "bg-yellow-500"
        : "bg-green-500";

  const barWidth =
    strength <= 0.4 ? "w-1/3" : strength <= 0.8 ? "w-2/3" : "w-full";

  return (
    <div className="mt-2 space-y-2">
      {/* نوار قدرت */}
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800">
        <div
          className={`h-full rounded-full transition-all duration-300 ${barWidth} ${barColor}`}
        />
      </div>

      {/* چک‌لیست */}
      <ul className="grid grid-cols-1 gap-1 sm:grid-cols-2">
        {rules.map((rule) => (
          <li
            key={rule.key}
            className={`flex items-center gap-1.5 text-xs transition-colors ${
              rule.valid
                ? "text-green-600 dark:text-green-400"
                : "text-neutral-500 dark:text-neutral-400"
            }`}
          >
            {rule.valid ? (
              <svg
                className="size-3.5 shrink-0"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2.5}
                  d="M5 13l4 4L19 7"
                />
              </svg>
            ) : (
              <svg
                className="size-3.5 shrink-0"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <circle cx="12" cy="12" r="9" strokeWidth={2} />
              </svg>
            )}
            {rule.label}
          </li>
        ))}
      </ul>
    </div>
  );
}
