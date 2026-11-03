import i18n from 'i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import { initReactI18next } from 'react-i18next';
import en from './locales/en/translation.json';
import hi from './locales/hi/translation.json';
import hinglish from './locales/hinglish/translation.json';

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
      hi: { translation: hi },
      hinglish: { translation: hinglish }
    },
    fallbackLng: 'en',
    supportedLngs: ['en', 'hi', 'hinglish'],
    load: 'languageOnly',
    interpolation: {
      escapeValue: false
    },
    detection: {
      order: ['localStorage', 'navigator'],
      lookupLocalStorage: 'satark-language',
      caches: ['localStorage'],
      convertDetectedLanguage: (language) => language.split('-')[0].toLowerCase()
    },
    returnNull: false,
    returnEmptyString: false,
    react: {
      useSuspense: false
    }
  });

export default i18n;
