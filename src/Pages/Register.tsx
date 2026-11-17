// @Cspell:disable
import ICON from "@/assets/Images/register-bg.jpg";
import { useTranslation } from "react-i18next";
import { useRegisterForm } from "@/hooks/useRegisterForm";
import SearchableCountrySelect from "@/components/SearchableCountrySelect";
import PasswordStrength from "@/components/PasswordStrength";
import PasswordInput from "@/components/passwordinput";

import {
  Field,
  FieldLabel,
  FieldGroup,
  FieldDescription,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Sparkles } from "lucide-react";
import { Link } from "react-router-dom";

export default function Register() {
  const { t } = useTranslation();
  const form = useRegisterForm();

  return (
    <div className="flex min-h-dvh w-full flex-col bg-neutral-100 text-neutral-800 dark:bg-neutral-900 dark:text-neutral-200 md:flex-row">
      <div className="flex w-full flex-col justify-center px-4 py-8 sm:px-6 md:w-1/2 md:px-10 lg:px-16 xl:px-24">
        <div className="mx-auto w-full max-w-md">
          {/* Title */}
          <div className="mb-6 text-center sm:mb-8">
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {t("register.title")}
            </h1>
            <p className="mt-2 text-xs text-neutral-500 sm:text-sm dark:text-neutral-400">
              {t("register.subtitle")}
            </p>
          </div>

          {/* Progress */}
          <div className="mb-6 flex items-center justify-center gap-2">
            <div
              className={`flex size-7 items-center justify-center rounded-full text-xs font-bold ${
                form.step === 1
                  ? "bg-blue-600 text-white"
                  : "bg-green-500 text-white"
              }`}
            >
              {form.step === 1 ? "1" : "✓"}
            </div>
            <div
              className={`h-0.5 w-12 ${
                form.step === 2
                  ? "bg-blue-600"
                  : "bg-neutral-300 dark:bg-neutral-700"
              }`}
            />
            <div
              className={`flex size-7 items-center justify-center rounded-full text-xs font-bold ${
                form.step === 2
                  ? "bg-blue-600 text-white"
                  : "bg-neutral-200 text-neutral-500 dark:bg-neutral-800 dark:text-neutral-500"
              }`}
            >
              2
            </div>
          </div>

          {/* ═══════ Step 1 ═══════ */}
          {form.step === 1 && (
            <form
              onSubmit={form.goToStep2}
              noValidate
              className="space-y-5 rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm sm:p-6 md:p-8 dark:border-neutral-800 dark:bg-neutral-950/50"
            >
              <FieldGroup className="space-y-5">
                {/* Phone + Country */}
                <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-2 sm:gap-5">
                  <Field>
                    <FieldLabel htmlFor="Register-phone">
                      {t("register.phone")}{" "}
                      <span className="text-red-500">*</span>
                    </FieldLabel>
                    <Input
                      id="Register-phone"
                      type="tel"
                      value={form.phone}
                      onChange={(e) => form.handlePhoneChange(e.target.value)}
                      placeholder={form.phonePlaceholder}
                      dir="ltr"
                      required
                      className={`rounded-xl text-base md:text-sm ${
                        form.errors.phone ? "border-red-500" : ""
                      }`}
                    />
                    {form.errors.phone && (
                      <p className="mt-1 text-xs text-red-500">
                        {form.errors.phone}
                      </p>
                    )}
                  </Field>

                  <Field>
                    <FieldLabel htmlFor="Register-country">
                      {t("register.country")}{" "}
                      <span className="text-red-500">*</span>
                    </FieldLabel>
                    <SearchableCountrySelect
                      id="Register-country"
                      value={form.selectedCountry}
                      onChange={form.handleCountryChange}
                      countriesReady={form.countriesReady}
                    />
                  </Field>
                </div>

                {/* Email */}
                <Field>
                  <FieldLabel htmlFor="Register-Email">
                    {t("register.email")}{" "}
                    <span className="text-xs text-neutral-400">
                      ({t("register.optional")})
                    </span>
                  </FieldLabel>
                  <Input
                    id="Register-Email"
                    type="email"
                    value={form.email}
                    onChange={(e) => form.setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className={`rounded-xl text-base md:text-sm ${
                      form.errors.email ? "border-red-500" : ""
                    }`}
                  />
                  {form.errors.email && (
                    <p className="mt-1 text-xs text-red-500">
                      {form.errors.email}
                    </p>
                  )}
                </Field>

                {/* Password + Generate button */}
                <Field>
                  <div className="flex items-center justify-between">
                    <FieldLabel htmlFor="Register-password">
                      {t("register.password.title")}{" "}
                      <span className="text-red-500">*</span>
                    </FieldLabel>
                    <button
                      type="button"
                      onClick={form.handleGeneratePassword}
                      className="flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
                    >
                      <Sparkles className="size-3.5" />
                      {t("register.generatePassword")}
                    </button>
                  </div>
                  <PasswordInput
                    id="Register-password"
                    value={form.password}
                    onChange={(e) => form.setPassword(e.target.value)}
                    onFocus={() => form.setPasswordTouched(false)}
                    onBlur={() => form.setPasswordTouched(true)}
                    placeholder={t("register.password.placeholder.password")}
                    show={form.showPassword}
                    onToggle={() => form.setShowPassword(!form.showPassword)}
                    required
                    className={`rounded-xl text-base md:text-sm ${
                      form.errors.password ? "border-red-500" : ""
                    }`}
                  />
                  {form.errors.password && (
                    <p className="mt-1 text-xs text-red-500">
                      {form.errors.password}
                    </p>
                  )}
                  {form.showPasswordChecklist && (
                    <PasswordStrength password={form.password} />
                  )}
                  <FieldDescription>
                    {t("register.password.description")}
                  </FieldDescription>
                </Field>

                {/* Confirm Password */}
                <Field>
                  <FieldLabel htmlFor="Register-Re-Password">
                    {t("register.password.confirmPassword")}{" "}
                    <span className="text-red-500">*</span>
                  </FieldLabel>
                  <PasswordInput
                    id="Register-Re-Password"
                    value={form.confirmPassword}
                    onChange={(e) => form.setConfirmPassword(e.target.value)}
                    placeholder={t("register.password.placeholder.re-password")}
                    show={form.showConfirmPassword}
                    onToggle={() =>
                      form.setShowConfirmPassword(!form.showConfirmPassword)
                    }
                    required
                    className={`rounded-xl text-base md:text-sm ${
                      form.errors.confirmPassword ? "border-red-500" : ""
                    }`}
                  />
                  {form.errors.confirmPassword && (
                    <p className="mt-1 text-xs text-red-500">
                      {form.errors.confirmPassword}
                    </p>
                  )}
                </Field>

                <button
                  type="submit"
                  className="mt-2 w-full rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 focus:ring-2 focus:ring-blue-500/40 focus:outline-none active:bg-blue-800 dark:bg-blue-500 dark:hover:bg-blue-600"
                >
                  {t("register.continue")}
                </button>
              </FieldGroup>
            </form>
          )}

          {/* ═══════ Step 2 ═══════ */}
          {form.step === 2 && (
            <form
              onSubmit={form.handleSubmit}
              noValidate
              className="space-y-5 rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm sm:p-6 md:p-8 dark:border-neutral-800 dark:bg-neutral-950/50"
            >
              <FieldGroup className="space-y-5">
                <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4 dark:border-neutral-800 dark:bg-neutral-900/50">
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">
                    {t("register.phone")}
                  </p>
                  <p className="mt-1 font-mono text-sm font-semibold" dir="ltr">
                    {form.phone}
                  </p>
                  <button
                    type="button"
                    onClick={form.goToStep1}
                    className="mt-2 text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
                  >
                    {t("register.edit")}
                  </button>
                </div>

                <div className="space-y-3">
                  <label className="flex cursor-pointer items-start gap-2.5">
                    <input
                      type="checkbox"
                      checked={form.acceptTerms}
                      onChange={(e) => form.setAcceptTerms(e.target.checked)}
                      className="mt-0.5 size-4 shrink-0 cursor-pointer rounded border-neutral-300 text-blue-600 focus:ring-2 focus:ring-blue-500/40 dark:border-neutral-600"
                    />
                    <span className="text-xs leading-relaxed text-neutral-700 sm:text-sm dark:text-neutral-300">
                      {t("register.acceptTerms")}{" "}
                      <Link
                        to="/terms"
                        target="_blank"
                        className="font-semibold text-blue-600 underline-offset-2 hover:underline dark:text-blue-400"
                      >
                        {t("register.termsLink")}
                      </Link>{" "}
                      {t("register.and")}{" "}
                      <Link
                        to="/privacy"
                        target="_blank"
                        className="font-semibold text-blue-600 underline-offset-2 hover:underline dark:text-blue-400"
                      >
                        {t("register.privacyLink")}
                      </Link>
                    </span>
                  </label>
                  {form.errors.terms && (
                    <p className="text-xs text-red-500">{form.errors.terms}</p>
                  )}

                  {form.hasEmail && (
                    <label className="flex cursor-pointer items-start gap-2.5">
                      <input
                        type="checkbox"
                        checked={form.newsletter}
                        onChange={(e) => form.setNewsletter(e.target.checked)}
                        className="mt-0.5 size-4 shrink-0 cursor-pointer rounded border-neutral-300 text-blue-600 focus:ring-2 focus:ring-blue-500/40 dark:border-neutral-600"
                      />
                      <span className="text-xs leading-relaxed text-neutral-700 sm:text-sm dark:text-neutral-300">
                        {t("register.newsletter")}
                      </span>
                    </label>
                  )}
                </div>

                <button
                  type="submit"
                  className="w-full rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 focus:ring-2 focus:ring-blue-500/40 focus:outline-none active:bg-blue-800 dark:bg-blue-500 dark:hover:bg-blue-600"
                >
                  {t("register.submit")}
                </button>
              </FieldGroup>
            </form>
          )}

          <p className="mt-6 text-center text-xs text-neutral-600 sm:text-sm dark:text-neutral-400">
            {t("register.haveAccount")}{" "}
            <a
              href="/login"
              className="font-semibold text-blue-600 underline-offset-4 hover:underline dark:text-blue-400"
            >
              {t("register.login")}
            </a>
          </p>
        </div>
      </div>

      <div className="relative hidden w-1/2 md:block">
        <img
          src={ICON}
          alt="Background"
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-linear-to-t from-black/40 to-transparent" />
      </div>
    </div>
  );
}
