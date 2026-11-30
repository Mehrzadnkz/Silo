// @Cspell:disable
// =====================================================================
// Otp.tsx
// The page where the user types the 6 digit code received by SMS.
// It only draws the UI. All logic lives in hooks/useOtpForm.ts.
// =====================================================================
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { useOtpForm } from "../hooks/useOtpForm";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

export default function Otp() {
  const { t } = useTranslation(); // t() = translate a text key
  const form = useOtpForm(); // all state and actions of this page

  return (
    <div className="flex min-h-dvh items-center justify-center bg-neutral-100 px-4 text-neutral-800 dark:bg-neutral-900 dark:text-neutral-200">
      <div className="w-full max-w-md">
        {/* Title and the phone number the code was sent to */}
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-bold sm:text-3xl">{t("otp.title")}</h1>
          <p className="mt-2 text-sm text-neutral-500 dark:text-neutral-400">
            {t("otp.subtitle")}{" "}
            <span className="font-mono font-semibold" dir="ltr">
              {form.phone}
            </span>
          </p>
        </div>

        {/* The form with the code input */}
        <form
          onSubmit={form.handleSubmit}
          className="space-y-5 rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-950/50"
        >
          <Field>
            <FieldLabel htmlFor="otp-code">{t("otp.code")}</FieldLabel>
            <Input
              id="otp-code"
              type="text"
              inputMode="numeric" // shows the number keyboard on phones
              autoComplete="one-time-code" // lets phones auto-fill the SMS code
              value={form.code}
              onChange={(e) => form.setCode(e.target.value)}
              placeholder="123456"
              dir="ltr"
              maxLength={6}
              autoFocus
              className={`rounded-xl text-center text-lg font-mono tracking-[0.5em] ${
                form.errors.code ? "border-red-500" : ""
              }`}
            />
            {/* Error message (wrong code, expired code, ...) */}
            {form.errors.code && (
              <p className="mt-1 text-xs text-red-500">{form.errors.code}</p>
            )}
          </Field>

          {/* Verify button */}
          <button
            type="submit"
            disabled={form.loading}
            className="w-full rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 disabled:opacity-50 dark:bg-blue-500 dark:hover:bg-blue-600"
          >
            {form.loading ? t("otp.verifying") : t("otp.verify")}
          </button>

          {/* Resend area: countdown first, then a button */}
          <div className="text-center">
            {form.resendTimer > 0 ? (
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                {t("otp.resendIn")} {form.resendTimer}s
              </p>
            ) : (
              <button
                type="button"
                onClick={form.handleResend}
                className="text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
              >
                {t("otp.resend")}
              </button>
            )}
          </div>
        </form>

        {/* Link back to the register page */}
        <p className="mt-6 text-center text-sm text-neutral-600 dark:text-neutral-400">
          <Link
            to="/register"
            className="font-semibold text-blue-600 hover:underline dark:text-blue-400"
          >
            {t("otp.back")}
          </Link>
        </p>
      </div>
    </div>
  );
}
