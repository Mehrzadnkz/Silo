// src/config/i18n.ts
import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import en from "@/assets/locales/en.json";
import fa from "@/assets/locales/fa.json";

const savedLang = localStorage.getItem("lang");
const browserLang = navigator.language.startsWith("fa") ? "fa" : "en";
const initialLang =
  savedLang === "fa" || savedLang === "en" ? savedLang : browserLang;

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    fa: { translation: fa },
  },
  lng: initialLang,
  fallbackLng: "en",
  interpolation: { escapeValue: false },
});

i18n.on("languageChanged", (lng) => {
  localStorage.setItem("lang", lng);
  document.documentElement.lang = lng;
  document.documentElement.dir = lng === "fa" ? "rtl" : "ltr";
});

document.documentElement.lang = initialLang;
document.documentElement.dir = initialLang === "fa" ? "rtl" : "ltr";

export default i18n;
