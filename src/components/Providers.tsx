'use client'

import { LanguageProvider } from '@/lib/LanguageContext'
import { Toaster } from '@/components/ui/toaster'
import type { Language } from '@/lib/i18n'

export function Providers({
  children,
  initialLang,
}: {
  children: React.ReactNode
  initialLang?: Language
}) {
  return (
    <LanguageProvider initialLang={initialLang}>
      {children}
      <Toaster />
    </LanguageProvider>
  )
}
