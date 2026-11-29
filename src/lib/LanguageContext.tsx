'use client'

import { createContext, useContext, useState, ReactNode } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { Language, translations, Translations } from '@/lib/i18n'

interface LanguageContextType {
  lang: Language
  setLang: (lang: Language) => void
  t: Translations
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined)

const LOCALE_PREFIX = /^\/(ru|az|en)(?=\/|$)/

export function LanguageProvider({
  children,
  initialLang = 'ru',
}: {
  children: ReactNode
  initialLang?: Language
}) {
  // The URL is the source of truth: /ru, /az, /en
  const [lang, setLangState] = useState<Language>(initialLang)
  const router = useRouter()
  const pathname = usePathname() ?? '/'

  const setLang = (newLang: Language) => {
    if (newLang === lang) return
    setLangState(newLang)
    document.cookie = `lang=${newLang}; path=/; max-age=31536000; samesite=lax`
    const rest = pathname.replace(LOCALE_PREFIX, '') || '/'
    router.push(`/${newLang}${rest === '/' ? '' : rest}`)
  }

  const t = translations[lang]

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (!context) {
    throw new Error('useLanguage must be used within LanguageProvider')
  }
  return context
}
