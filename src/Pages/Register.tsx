// @Cspell:disable
import ICON from "@/assets/Images/register-bg.jpg"; //Icon

import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

// For Country
import { countrys } from "@/components/country's";
import { loadCountries } from "@/components/loadCountries";

// Sahdcn Componenet's
import { Field, FieldLabel, FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

export default function Register() {
  const { t, i18n } = useTranslation();

  // For Country Translate
  const [loadedLang, setLoadedLang] = useState<string | null>(null);
  useEffect(() => {
    let cancelled = false;
    loadCountries(i18n.language).then(() => {
      if (!cancelled) setLoadedLang(i18n.language);
    });
    return () => {
      cancelled = true;
    };
  }, [i18n.language]);
  const countriesReady = loadedLang === i18n.language;

  return (
    <div className="flex min-h-dvh w-full flex-col bg-neutral-100 text-neutral-800 dark:bg-neutral-900 dark:text-neutral-200 md:flex-row">
      {/* ───── Form Column───── */}
      <div className="flex w-full flex-col justify-center px-6 py-10 md:w-1/2 md:px-16 lg:px-24">
        <div className="mx-auto w-full max-w-md">
          {/* Title */}
          <div className="mb-8 text-center">
            <h1 className="text-3xl font-bold tracking-tight">
              {t("register.title")}
            </h1>
            <p className="mt-2 text-sm text-neutral-500 dark:text-neutral-400">
              {t("register.subtitle")}
            </p>
          </div>

          {/* Form */}
          <form
            onSubmit={(e) => e.preventDefault()}
            className="space-y-5 rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-950/50 md:p-8"
          >
            <FieldGroup className="space-y-5">
              {/* Email */}
              <Field>
                <FieldLabel htmlFor="Register-Email">
                  {t("register.email")}
                </FieldLabel>
                <Input
                  type="email"
                  id="Register-Email"
                  placeholder="you@example.com"
                  className="rounded-xl"
                />
              </Field>

              {/* Phone + Country*/}
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="form-phone">
                    {t("register.phone") ?? "Phone"}
                  </FieldLabel>
                  <Input
                    id="form-phone"
                    type="tel"
                    placeholder="+1 (555) 123-4567"
                    className="rounded-xl"
                  />
                </Field>

                <Field>
                  <FieldLabel htmlFor="form-country">
                    {t("register.country") ?? "Country"}
                  </FieldLabel>
                  <div className="relative">
                    <select defaultValue="IR" className="...">
                      {countrys.map((country) => (
                        <option key={country.code} value={country.code}>
                          {country.flag}{" "}
                          {countriesReady
                            ? t(`Country.${country.code}`, country.code)
                            : country.code}{" "}
                          ({country.value})
                        </option>
                      ))}
                    </select>
                  </div>
                </Field>
              </div>

              {/* دکمه ثبت‌نام */}
              <button
                type="submit"
                className="mt-2 w-full rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 focus:ring-2 focus:ring-blue-500/40 focus:outline-none active:bg-blue-800 dark:bg-blue-500 dark:hover:bg-blue-600"
              >
                {t("register.submit") ?? "Create account"}
              </button>
            </FieldGroup>
          </form>

          {/* لینک ورود */}
          <p className="mt-6 text-center text-sm text-neutral-600 dark:text-neutral-400">
            {t("register.haveAccount") ?? "Already have an account?"}{" "}
            <a
              href="/login"
              className="font-semibold text-blue-600 underline-offset-4 hover:underline dark:text-blue-400"
            >
              {t("register.login") ?? "Log in here."}
            </a>
          </p>
        </div>
      </div>

      {/* ───── ستون تصویر ───── */}
      <div className="relative hidden w-1/2 md:block">
        <img
          src={ICON}
          alt="Background"
          className="h-full w-full object-cover"
        />
        {/* اوورلی تیره برای خوانایی */}
        <div className="absolute inset-0 bg-linear-to-t from-black/40 to-transparent" />
      </div>
    </div>
  );
}
