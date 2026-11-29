import { LandingPage } from '@/components/LandingPage'
import { getDictionary, isLocale, type Locale } from '@/lib/dictionaries'
import { getLocalizedValue } from '@/lib/localize'
import { parseLocalizedAmenities } from '@/lib/parse'
import type { SiteData } from '@/types'

// Server-rendered landing page per locale (content is present in the initial HTML for crawlers).
// Admin edits refresh it immediately via revalidatePath() in the API routes.
export const revalidate = 300

const SITE_URL = 'https://roomguesthouse.com'

function buildJsonLd(data: SiteData, locale: Locale) {
  const dict = getDictionary(locale)
  const prices = data.rooms.map((room) => room.price).filter((price) => price > 0)
  const min = prices.length ? Math.min(...prices) : undefined
  const max = prices.length ? Math.max(...prices) : undefined
  const amenities = Array.from(
    new Set(data.rooms.flatMap((room) => parseLocalizedAmenities(room.amenities, locale)))
  ).slice(0, 12)
  const sameAs = [data.settings.instagram, ...data.rooms.map((room) => room.bookingUrl)].filter(Boolean)

  return {
    '@context': 'https://schema.org',
    '@type': 'LodgingBusiness',
    name: 'ROOM Guest Houses',
    description: dict.seo.description,
    url: `${SITE_URL}/${locale}`,
    inLanguage: locale,
    telephone: data.settings.phone,
    email: data.settings.email || undefined,
    image: `${SITE_URL}/opengraph-image`,
    priceRange: min && max ? (min === max ? `${min} AZN` : `${min}–${max} AZN`) : undefined,
    address: {
      '@type': 'PostalAddress',
      addressCountry: 'AZ',
      addressRegion: 'İsmayıllı',
      addressLocality: 'İvanovka',
    },
    sameAs,
    amenityFeature: amenities.map((amenity) => ({
      '@type': 'LocationFeatureSpecification',
      name: amenity,
      value: true,
    })),
    makesOffer: data.rooms
      .filter((room) => room.slug)
      .map((room) => ({
        '@type': 'Offer',
        name: getLocalizedValue(room.name, locale, 'Guest House'),
        price: room.price,
        priceCurrency: 'AZN',
        url: `${SITE_URL}/${locale}/rooms/${room.slug}`,
      })),
  }
}

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params
  const locale: Locale = isLocale(lang) ? lang : 'ru'
  let data: SiteData

  // Demo deployments (Vercel) ship without SQLite — load static data instead.
  if (process.env.NEXT_PUBLIC_DEMO_MODE === 'true') {
    const { getDemoData } = await import('@/lib/demo-site-data')
    data = getDemoData()
  } else {
    const { getSiteData } = await import('@/lib/data')
    data = getSiteData()
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(buildJsonLd(data, locale)) }}
      />
      <LandingPage initialData={data} />
    </>
  )
}
