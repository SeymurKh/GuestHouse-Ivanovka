import type { Metadata, Viewport } from 'next'
import { Montserrat } from 'next/font/google'
import '../globals.css'
import { Providers } from '@/components/Providers'
import { getDictionary, isLocale, locales, type Locale } from '@/lib/dictionaries'

const SITE_URL = 'https://roomguesthouse.com'

// Matches the page-wide overlay colour used by the landing (background slideshow + gradient).
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#261A0B',
  colorScheme: 'dark',
}

const montserrat = Montserrat({
  variable: '--font-montserrat',
  subsets: ['latin', 'cyrillic'],
})

const KEYWORDS = [
  'гостевой дом Ивановка',
  'гостевые дома Исмаиллы',
  'снять дом Исмаиллы',
  'дом с бассейном Исмаиллы',
  'отдых в горах Азербайджана',
  'ROOM Guest Houses',
  'İvanovka qonaq evi',
  'İsmayıllı qonaq evi',
  'guest house Ivanovka',
  'Ismayilli guest house',
]

const OG_LOCALES: Record<Locale, string> = {
  ru: 'ru_RU',
  az: 'az_AZ',
  en: 'en_GB',
}

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>
}): Promise<Metadata> {
  const { lang } = await params
  const locale: Locale = isLocale(lang) ? lang : 'ru'
  const dict = getDictionary(locale)

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: dict.seo.title,
      template: '%s | ROOM Guest Houses',
    },
    description: dict.seo.description,
    keywords: KEYWORDS,
    authors: [{ name: 'ROOM Guest Houses' }],
    alternates: {
      canonical: `/${locale}`,
      languages: {
        ru: '/ru',
        az: '/az',
        en: '/en',
        'x-default': '/ru',
      },
    },
    robots: {
      index: true,
      follow: true,
    },
    openGraph: {
      title: dict.seo.title,
      description: dict.seo.description,
      type: 'website',
      url: `${SITE_URL}/${locale}`,
      siteName: 'ROOM Guest Houses',
      locale: OG_LOCALES[locale],
      // The file-based app/opengraph-image.tsx is not inherited by the [lang]
      // segment, so the landing pages used to ship without any og:image.
      images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: dict.seo.title }],
    },
    twitter: {
      card: 'summary_large_image',
      title: dict.seo.title,
      description: dict.seo.description,
      images: ['/opengraph-image'],
    },
  }
}

export default async function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ lang: string }>
}) {
  const { lang } = await params
  const locale: Locale = isLocale(lang) ? lang : 'ru'

  return (
    <html lang={locale} suppressHydrationWarning>
      <body className={`${montserrat.variable} antialiased bg-background text-foreground`}>
        <Providers initialLang={locale}>{children}</Providers>
      </body>
    </html>
  )
}
