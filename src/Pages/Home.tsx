import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

export default function Home() {
  const { t, i18n } = useTranslation();

  const toggleLang = () => {
    i18n.changeLanguage(i18n.language === "en" ? "fa" : "en");
  };

  return (
    <>
      <div className="p-8">
        <h1 className="text-2xl font-bold">{t("home.title")}</h1>
        <Link to="/about" className="text-blue-500 underline">
          {t("about")}
        </Link>
        <button
          onClick={toggleLang}
          className="ml-4 rounded bg-gray-200 px-3 py-1"
        >
          {i18n.language === "en" ? "🇮🇷 فارسی" : "🇬🇧 English"}
        </button>
      </div>
    </>
  );
}
