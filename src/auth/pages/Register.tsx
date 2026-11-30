// @Cspell:disable
// =====================================================================
// Register.tsx
// The register page. It only draws the UI.
// All logic (validation, API calls) lives in hooks/useRegisterForm.ts.
//
// Layout: form on the left (or full width on mobile), picture on the
// right (hidden on mobile).
// There are 2 steps:
//   Step 1: phone, country, username, email, password
//   Step 2: accept terms and create the account
// =====================================================================
import ICON from "@/assets/Images/register-bg.jpg";
import { useTranslation } from "react-i18next";
import { useRegisterForm } from "../hooks/useRegisterForm";
import SearchableCountrySelect from "@/components/SearchableCountrySelect";
import PasswordStrength from "@/components/PasswordStrength";
import PasswordInput from "@/components/PasswordInput";

import {
  Field,
  FieldLabel,
  FieldGroup,
  FieldDescription,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Sparkles } from "lucide-react";

export default function Register() {
  const { t } = useTranslation(); // t() = translate a text key
  const form = useRegisterForm(); // all state and actions of this page

  return (
    <div className="flex min-h-dvh w-full flex-col bg-neutral-100 text-neutral-800 dark:bg-neutral-900 dark:text-neutral-200 md:flex-row">
      {/* ---------- Left side: the form ---------- */}
      <div className="flex w-full flex-col justify-center px-4 py-8 sm:px-6 md:w-1/2 md:px-10 lg:px-16 xl:px-24">
        <div className="mx-auto w-full max-w-md">
          {/* Page title and subtitle */}
          <div className="mb-6 text-center sm:mb-8">
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {t("register.title")}
            </h1>
            <p className="mt-2 text-xs text-neutral-500 sm:text-sm dark:text-neutral-400">
              {t("register.subtitle")}
            </p>
          </div>

          {/* Step indicator: circle 1 - line - circle 2 */}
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

          {/* ================= STEP 1: account information ================= */}
          {form.step === 1 && (
            <form
              onSubmit={form.goToStep2} // only validates, then shows step 2
              noValidate
              className="space-y-5 rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm sm:p-6 md:p-8 dark:border-neutral-800 dark:bg-neutral-950/50"
            >
              <FieldGroup className="space-y-5">
                {/* Phone number + country, side by side on bigger screens */}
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
                        form.errors.phone_number ? "border-red-500" : ""
                      }`}
                    />
                    {form.errors.phone_number && (
                      <p className="mt-1 text-xs text-red-500">
                        {form.errors.phone_number}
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

                {/* Username (optional) */}
                <Field>
                  <FieldLabel htmlFor="Register-Username">
                    {t("register.username")}{" "}
                    <span className="text-xs text-neutral-400">
                      ({t("register.optional")})
                    </span>
                  </FieldLabel>
                  <Input
                    id="Register-Username"
                    type="text"
                    value={form.username}
                    onChange={(e) => form.setUsername(e.target.value)}
                    placeholder="john_doe"
                    dir="ltr"
                    autoComplete="username"
                    className={`rounded-xl text-base md:text-sm ${
                      form.errors.username ? "border-red-500" : ""
                    }`}
                  />
                  {form.errors.username && (
                    <p className="mt-1 text-xs text-red-500">
                      {form.errors.username}
                    </p>
                  )}
                </Field>

                {/* Email (optional) */}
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

                {/* Password + "auto generate" button + strength checklist */}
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

                {/* Repeat password */}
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

                {/* Continue button (goes to step 2) */}
                <button
                  type="submit"
                  disabled={form.loading}
                  className="mt-2 w-full rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 disabled:opacity-50 dark:bg-blue-500 dark:hover:bg-blue-600"
                >
                  {form.loading
                    ? t("register.creating")
                    : t("register.continue")}
                </button>
              </FieldGroup>
            </form>
          )}

          {/* ================= STEP 2: terms and create account ================= */}
          {form.step === 2 && (
            <form
              onSubmit={form.handleSubmit} // creates the account and opens /otp
              noValidate
              className="space-y-5 rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm sm:p-6 md:p-8 dark:border-neutral-800 dark:bg-neutral-950/50"
            >
              <FieldGroup className="space-y-5">
                {/* Summary box: the phone number with an "edit" button */}
                <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4 dark:border-neutral-800 dark:bg-neutral-900/50">
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">
                    {t("register.phone")}
                  </p>
                  <p className="mt-1 font-mono text-sm font-semibold" dir="ltr">
                    {form.phoneInternational}
                  </p>
                  <button
                    type="button"
                    onClick={form.goToStep1}
                    className="mt-2 text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
                  >
                    {t("register.edit")}
                  </button>
                </div>

                {/* Terms and privacy checkbox */}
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
                      <a
                        href="/terms"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-blue-600 underline-offset-2 hover:underline dark:text-blue-400"
                      >
                        {t("register.termsLink")}
                      </a>{" "}
                      {t("register.and")}{" "}
                      <a
                        href="/privacy"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-blue-600 underline-offset-2 hover:underline dark:text-blue-400"
                      >
                        {t("register.privacyLink")}
                      </a>
                    </span>
                  </label>
                  {/* Error shown when the checkbox is not ticked */}
                  {form.errors.terms && (
                    <p className="text-xs text-red-500">{form.errors.terms}</p>
                  )}
                </div>

                {/* General error (server problem, SMS problem, ...) */}
                {form.errors.form && (
                  <p className="text-center text-xs text-red-500">
                    {form.errors.form}
                  </p>
                )}

                {/* Create account button */}
                <button
                  type="submit"
                  disabled={form.loading}
                  className="w-full rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 disabled:opacity-50 dark:bg-blue-500 dark:hover:bg-blue-600"
                >
                  {form.loading ? t("register.creating") : t("register.submit")}
                </button>
              </FieldGroup>
            </form>
          )}

          {/* Link to the login page */}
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

      {/* ---------- Right side: background picture (desktop only) ---------- */}
      <div className="relative hidden w-1/2 md:block">
        <img
          src={ICON}
          alt="Background"
          className="h-full w-full object-cover"
        />
        {/* Dark gradient on top of the picture */}
        <div className="absolute inset-0 bg-linear-to-t from-black/40 to-transparent" />
      </div>
    </div>
  );
}
