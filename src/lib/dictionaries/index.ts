import { ru, type Dictionary } from './ru'
import { az } from './az'
import { en } from './en'

export type { Dictionary }

export const locales = ['ru', 'az', 'en'] as const
export type Locale = (typeof locales)[number]

export const defaultLocale: Locale = 'ru'

export const dictionaries: Record<Locale, Dictionary> = { ru, az, en }

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value)
}

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale]
}
