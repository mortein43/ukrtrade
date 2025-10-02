import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";

import translationEn from "./locales/en/translation.json";
import translationUk from "./locales/uk/translation.json";
import translationRo from "./locales/ro/translation.json";

const supportedLangs = ["en", "uk", "ro"];

const normalizeLang = (lng) => {
  const short = lng?.split("-")[0];
  return supportedLangs.includes(short) ? short : "en";
};

const resolvedLang = normalizeLang(
  localStorage.getItem("lng") || navigator.language
);

const resources = {
  en: { translation: translationEn },
  uk: { translation: translationUk },
  ro: { translation: translationRo },
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: "en",
    lng: resolvedLang,
    supportedLngs: supportedLangs,
    detection: {
      order: ["localStorage", "navigator"],
      caches: ["localStorage"],
    },
    interpolation: {
      escapeValue: false,
    },
  });

export default i18n;
