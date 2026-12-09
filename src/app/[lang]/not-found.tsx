'use client'

import Link from 'next/link'
import { Compass } from 'lucide-react'
import { useLanguage } from '@/lib/LanguageContext'

// Localised 404 for every /ru, /az, /en path. Rendered inside [lang]/layout.tsx,
// so the language context is available and the page keeps the site chrome.
export default function NotFound() {
  const { t, lang } = useLanguage()

  return (
    <main className="relative z-10 flex min-h-screen items-center justify-center bg-[#1b1208] px-4 py-16 text-center text-white">
      <div>
        <p className="text-5xl font-bold text-[#b8ad9a]">404</p>
        <h1 className="mt-4 text-2xl font-semibold text-[#b8ad9a] md:text-3xl">{t.notFound.title}</h1>
        <p className="mx-auto mt-3 max-w-md text-white/70">{t.notFound.description}</p>
        <Link
          href={`/${lang}`}
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-3 font-medium text-white transition-colors hover:bg-primary/90"
        >
          <Compass className="h-5 w-5" />
          {t.notFound.back}
        </Link>
      </div>
    </main>
  )
}
