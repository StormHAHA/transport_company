import i18n from 'i18next'
import LanguageDetector from 'i18next-browser-languagedetector'
import { initReactI18next } from 'react-i18next'
import en from './locales/en.json'
import ru from './locales/ru.json'

export const LANGUAGES = [
  ['ru', 'Русский'],
  ['en', 'English'],
]

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: { ru: { translation: ru }, en: { translation: en } },
    supportedLngs: ['ru', 'en'],
    nonExplicitSupportedLngs: true,
    fallbackLng: 'ru',
    interpolation: { escapeValue: false },
    detection: { order: ['localStorage', 'navigator'], caches: ['localStorage'] },
  })

const setHtmlLang = (lng) => typeof document !== 'undefined' && (document.documentElement.lang = lng)
setHtmlLang(i18n.resolvedLanguage)
i18n.on('languageChanged', setHtmlLang)

export const numberLocale = () => (i18n.resolvedLanguage === 'en' ? 'en-US' : 'ru-RU')

export default i18n
