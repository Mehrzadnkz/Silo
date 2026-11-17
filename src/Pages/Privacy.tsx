// @Cspell:disable
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

export default function Privacy() {
  const { t } = useTranslation();

  const sections = [
    {
      key: "collect",
      title: t("privacy.sections.collect.title"),
      body: t("privacy.sections.collect.body"),
    },
    {
      key: "use",
      title: t("privacy.sections.use.title"),
      body: t("privacy.sections.use.body"),
    },
    {
      key: "share",
      title: t("privacy.sections.share.title"),
      body: t("privacy.sections.share.body"),
    },
    {
      key: "security",
      title: t("privacy.sections.security.title"),
      body: t("privacy.sections.security.body"),
    },
    {
      key: "rights",
      title: t("privacy.sections.rights.title"),
      body: t("privacy.sections.rights.body"),
    },
    {
      key: "cookies",
      title: t("privacy.sections.cookies.title"),
      body: t("privacy.sections.cookies.body"),
    },
    {
      key: "contact",
      title: t("privacy.sections.contact.title"),
      body: t("privacy.sections.contact.body"),
    },
  ];

  return (
    <div className="min-h-dvh w-full bg-neutral-100 text-neutral-800 dark:bg-neutral-900 dark:text-neutral-200">
      <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 sm:py-14 md:px-8">
        {/* Header */}
        <div className="mb-8 text-center sm:mb-12">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            {t("privacy.title")}
          </h1>
          <p className="mt-2 text-sm text-neutral-500 dark:text-neutral-400">
            {t("privacy.lastUpdated")}: {t("privacy.lastUpdatedDate")}
          </p>
        </div>

        {/* Intro */}
        <p className="mb-8 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400 sm:text-base">
          {t("privacy.intro")}
        </p>

        {/* Sections */}
        <div className="space-y-6">
          {sections.map((s, i) => (
            <section key={s.key}>
              <h2 className="mb-2 text-lg font-semibold sm:text-xl">
                {i + 1}. {s.title}
              </h2>
              <p className="text-sm leading-relaxed text-neutral-600 dark:text-neutral-400 sm:text-base">
                {s.body}
              </p>
            </section>
          ))}
        </div>

        {/* Footer link */}
        <div className="mt-10 border-t border-neutral-200 pt-6 text-center dark:border-neutral-800">
          <Link
            to="/"
            className="text-sm font-semibold text-blue-600 underline-offset-4 hover:underline dark:text-blue-400"
          >
            {t("privacy.backHome")}
          </Link>
        </div>
      </div>
    </div>
  );
}
