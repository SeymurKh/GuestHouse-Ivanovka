// Internationalization adapter.
// Keeps the public API used across components (translations / languages / Language)
// while the actual strings live in ./dictionaries.
import { dictionaries, locales, type Locale } from './dictionaries'

export type Language = Locale

export const languages: { code: Language; name: string; flag: string }[] = [
  { code: 'az', name: 'Azərbaycan', flag: '/flags/az.png' },
  { code: 'ru', name: 'Русский', flag: '/flags/ru.svg' },
  { code: 'en', name: 'English', flag: '/flags/en.svg' },
]

export const translations = dictionaries
export type Translations = typeof dictionaries.ru

export { locales }
