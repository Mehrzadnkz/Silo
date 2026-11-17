// @Cspell:disable
import { applyTheme, getInitialTheme, toggleTheme } from "@/config/theme";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

export default function Home() {
  // Theme
  applyTheme(getInitialTheme());

  // Language's
  const { t, i18n } = useTranslation();
  const toggleLang = () => {
    i18n.changeLanguage(i18n.language === "en" ? "fa" : "en");
  };

  return (
    <>
      <div className="bg-neutral-200 dark:bg-neutral-800 p-8 flex justify-center flex-col gap-5 items-center h-screen w-screen">
        <h1 className="text-2xl font-bold">{t("home.title")}</h1>
        <p className="text-lg">{t("home.subtitle")}</p>
        <div className="flex justify-around items-center w-screen">
          <Link to="/about" className="text-blue-500 underline">
            {t("home.about")}
          </Link>
          <Link to="/login" className="text-blue-500 underline">
            {t("home.login")}
          </Link>
          <Link to="/register" className="text-blue-500 underline">
            {t("home.register")}
          </Link>
          <button
            onClick={toggleLang}
            className="ml-4 rounded bg-gray-200 px-3 py-1"
          >
            {i18n.language === "en" ? "🇮🇷 فارسی" : "🇬🇧 English"}
          </button>
          <button
            onClick={toggleTheme}
            className="ml-4 rounded bg-gray-200 px-3 py-1"
          >
            {document.documentElement.classList.contains("dark") === true
              ? "☀️"
              : "🌙"}
          </button>
        </div>
      </div>
    </>
  );
}
