// @Cspell:disable
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

export default function Terms() {
  const { t } = useTranslation();

  const sections = [
    {
      key: "acceptance",
      title: t("terms.sections.acceptance.title"),
      body: t("terms.sections.acceptance.body"),
    },
    {
      key: "account",
      title: t("terms.sections.account.title"),
      body: t("terms.sections.account.body"),
    },
    {
      key: "content",
      title: t("terms.sections.content.title"),
      body: t("terms.sections.content.body"),
    },
    {
      key: "prohibited",
      title: t("terms.sections.prohibited.title"),
      body: t("terms.sections.prohibited.body"),
    },
    {
      key: "termination",
      title: t("terms.sections.termination.title"),
      body: t("terms.sections.termination.body"),
    },
    {
      key: "changes",
      title: t("terms.sections.changes.title"),
      body: t("terms.sections.changes.body"),
    },
    {
      key: "contact",
      title: t("terms.sections.contact.title"),
      body: t("terms.sections.contact.body"),
    },
  ];

  return (
    <div className="min-h-dvh w-full bg-neutral-100 text-neutral-800 dark:bg-neutral-900 dark:text-neutral-200">
      <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 sm:py-14 md:px-8">
        {/* Header */}
        <div className="mb-8 text-center sm:mb-12">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            {t("terms.title")}
          </h1>
          <p className="mt-2 text-sm text-neutral-500 dark:text-neutral-400">
            {t("terms.lastUpdated")}: {t("terms.lastUpdatedDate")}
          </p>
        </div>

        {/* Intro */}
        <p className="mb-8 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400 sm:text-base">
          {t("terms.intro")}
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
            {t("terms.backHome")}
          </Link>
        </div>
      </div>
    </div>
  );
}
