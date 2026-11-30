// @Cspell:disable
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { useLoginForm } from "../hooks/useLoginForm";
import PasswordInput from "@/components/PasswordInput";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

export default function Login() {
  const { t } = useTranslation();
  const form = useLoginForm();

  return (
    <div className="flex min-h-dvh items-center justify-center bg-neutral-100 px-4 text-neutral-800 dark:bg-neutral-900 dark:text-neutral-200">
      <div className="w-full max-w-md">
        <div className="mb-6 text-center sm:mb-8">
          <h1 className="text-2xl font-bold sm:text-3xl">{t("login.title")}</h1>
          <p className="mt-2 text-sm text-neutral-500 dark:text-neutral-400">
            {t("login.subtitle")}
          </p>
        </div>

        <form
          onSubmit={form.handleSubmit}
          className="space-y-5 rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-950/50"
        >
          <Field>
            <FieldLabel htmlFor="login-identifier">
              {t("login.identifier")}
            </FieldLabel>
            <Input
              id="login-identifier"
              type="text"
              value={form.identifier}
              onChange={(e) => form.setIdentifier(e.target.value)}
              placeholder={t("login.identifierPlaceholder")}
              dir="ltr"
              autoComplete="username"
              className={`rounded-xl text-base md:text-sm ${
                form.errors.identifier ? "border-red-500" : ""
              }`}
            />
            {form.errors.identifier && (
              <p className="mt-1 text-xs text-red-500">
                {form.errors.identifier}
              </p>
            )}
          </Field>

          <Field>
            <FieldLabel htmlFor="login-password">
              {t("login.password")}
            </FieldLabel>
            <PasswordInput
              id="login-password"
              value={form.password}
              onChange={(e) => form.setPassword(e.target.value)}
              placeholder="••••••••"
              show={form.showPassword}
              onToggle={() => form.setShowPassword(!form.showPassword)}
              className={`rounded-xl text-base md:text-sm ${
                form.errors.password ? "border-red-500" : ""
              }`}
            />
            {form.errors.password && (
              <p className="mt-1 text-xs text-red-500">
                {form.errors.password}
              </p>
            )}
          </Field>

          <button
            type="submit"
            disabled={form.loading}
            className="w-full rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 disabled:opacity-50 dark:bg-blue-500 dark:hover:bg-blue-600"
          >
            {form.loading ? t("login.loggingIn") : t("login.submit")}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-neutral-600 dark:text-neutral-400">
          {t("login.noAccount")}{" "}
          <Link
            to="/register"
            className="font-semibold text-blue-600 hover:underline dark:text-blue-400"
          >
            {t("login.register")}
          </Link>
        </p>
      </div>
    </div>
  );
}
