// src/hooks/useLoadCountries.ts
import { useEffect, useState } from "react";
import i18n from "@/config/i18n";

const loadedLangs = new Set<string>();

async function loadCountries(lang: string): Promise<void> {
  if (loadedLangs.has(lang)) return;

  try {
    const module = await import(`@/assets/locales/countries-${lang}.json`);
    i18n.addResourceBundle(
      lang,
      "translation",
      { Country: module.default },
      true,
      true,
    );
    loadedLangs.add(lang);
  } catch (err) {
    console.warn(`Countries not found for lang: ${lang}`, err);
  }
}

export function useLoadCountries(lang: string): boolean {
  const [loadedLang, setLoadedLang] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    loadCountries(lang).then(() => {
      if (!cancelled) setLoadedLang(lang);
    });
    return () => {
      cancelled = true;
    };
  }, [lang]);

  return loadedLang === lang;
}
