import i18n from "./i18n";

const loadedLangs = new Set<string>();

export async function loadCountries(lang: string): Promise<void> {
  if (loadedLangs.has(lang)) return;

  try {
    const module = await import(`@/assets/locales/countries-${lang}.json`);
    i18n.addResourceBundle(
      lang,
      "translation",
      { Country: module.default },
      true, // deep merge
      true, // overwrite
    );
    loadedLangs.add(lang);
  } catch (err) {
    console.warn(`Countries not found for lang: ${lang}`, err);
  }
}
