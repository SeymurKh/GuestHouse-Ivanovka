// Structured data (schema.org) builders shared by the server-rendered pages.
// Pure functions only, so they can be unit-tested without a database.
import type { Review, Room, SiteData, SiteSettingsData } from '@/types'
import { getDictionary, type Locale } from './dictionaries'
import { getLocalizedValue } from './localize'
import { parseImages, parseLocalizedAmenities } from './parse'

export const SITE_URL = 'https://roomguesthouse.com'

// Stable @id anchors so the Organization / WebSite / LodgingBusiness nodes and the
// per-house pages can reference each other instead of repeating the whole payload.
export const ORGANIZATION_ID = `${SITE_URL}/#organization`
export const WEBSITE_ID = `${SITE_URL}/#website`
export const LODGING_ID = `${SITE_URL}/#lodging`

// Facts taken from the published house rules (Заезд 14:00 / Выезд 12:00).
export const CHECK_IN_TIME = '14:00'
export const CHECK_OUT_TIME = '12:00'

// Location-level address: the houses share one address in Ivanovka, no street number.
export const POSTAL_ADDRESS = {
  '@type': 'PostalAddress',
  addressCountry: 'AZ',
  addressRegion: 'İsmayıllı',
  addressLocality: 'İvanovka',
} as const

// Same map entry point the contact section links to.
export const MAP_URL =
  'https://www.google.com/maps/search/?api=1&query=Ivanovka,+Ismayilli,+Azerbaijan'

export function absoluteUrl(path: string): string {
  if (!path) return SITE_URL
  if (/^https?:\/\//i.test(path)) return path
  return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`
}

// SQLite stores 'YYYY-MM-DD HH:MM:SS' in UTC.
function toIsoDate(value?: string): string | undefined {
  if (!value) return undefined
  const parsed = new Date(value.replace(' ', 'T') + 'Z')
  return Number.isNaN(parsed.getTime()) ? undefined : parsed.toISOString()
}

function unique<T>(items: T[]): T[] {
  return Array.from(new Set(items))
}

function amenityFeatures(amenities: string[]) {
  return amenities.map((amenity) => ({
    '@type': 'LocationFeatureSpecification' as const,
    name: amenity,
    value: true,
  }))
}

export function averageRating(reviews: Review[]): { value: number; count: number } | null {
  const ratings = reviews
    .map((review) => Number(review.rating))
    .filter((rating) => Number.isFinite(rating) && rating >= 1 && rating <= 5)

  if (ratings.length === 0) return null

  const total = ratings.reduce((sum, rating) => sum + rating, 0)
  return { value: Math.round((total / ratings.length) * 10) / 10, count: ratings.length }
}

export function buildReviews(reviews: Review[], limit = 3) {
  return reviews.slice(0, limit).map((review) => ({
    '@type': 'Review' as const,
    author: { '@type': 'Person' as const, name: review.guestName },
    datePublished: toIsoDate(review.createdAt),
    reviewBody: review.comment,
    reviewRating: {
      '@type': 'Rating' as const,
      ratingValue: review.rating,
      bestRating: 5,
      worstRating: 1,
    },
  }))
}

export function buildBreadcrumbList(items: { name: string; url: string }[]) {
  return {
    '@type': 'BreadcrumbList' as const,
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem' as const,
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.url),
    })),
  }
}

/**
 * Landing page graph: Organization → WebSite → LodgingBusiness.
 * One JSON-LD block per page keeps the entities linked (knowledge panel, hotel rich data).
 */
export function buildLodgingGraph(data: SiteData, locale: Locale) {
  const dict = getDictionary(locale)
  const pageUrl = `${SITE_URL}/${locale}`

  const prices = data.rooms.map((room) => room.price).filter((price) => price > 0)
  const minPrice = prices.length ? Math.min(...prices) : undefined
  const maxPrice = prices.length ? Math.max(...prices) : undefined
  const priceRange =
    minPrice !== undefined && maxPrice !== undefined
      ? minPrice === maxPrice
        ? `${minPrice} AZN`
        : `${minPrice}–${maxPrice} AZN`
      : undefined

  const amenities = unique(
    data.rooms.flatMap((room) => parseLocalizedAmenities(room.amenities, locale))
  ).slice(0, 12)

  // Real photos instead of the generated OG route (which is served with X-Robots-Tag: noindex).
  const images = unique(data.rooms.flatMap((room) => parseImages(room.images).slice(0, 2)))
    .map(absoluteUrl)
    .slice(0, 6)

  const sameAs = unique(
    [data.settings.instagram, ...data.rooms.map((room) => room.bookingUrl)].filter(
      (url): url is string => typeof url === 'string' && url.length > 0
    )
  )

  const rating = averageRating(data.reviews)

  const organization = {
    '@type': 'Organization',
    '@id': ORGANIZATION_ID,
    name: 'ROOM Guest Houses',
    url: SITE_URL,
    logo: absoluteUrl('/vacationhomelogo.png'),
    ...(images.length > 0 ? { image: images[0] } : {}),
    description: dict.seo.description,
    telephone: data.settings.phone,
    ...(data.settings.email ? { email: data.settings.email } : {}),
    address: POSTAL_ADDRESS,
    sameAs,
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: data.settings.phone,
      contactType: 'reservations',
      availableLanguage: ['ru', 'az', 'en'],
    },
  }

  const website = {
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    url: pageUrl,
    name: 'ROOM Guest Houses',
    description: dict.seo.description,
    inLanguage: locale,
    publisher: { '@id': ORGANIZATION_ID },
  }

  const lodging = {
    '@type': 'LodgingBusiness',
    '@id': LODGING_ID,
    name: 'ROOM Guest Houses',
    description: dict.seo.description,
    url: pageUrl,
    inLanguage: locale,
    ...(images.length > 0 ? { image: images } : {}),
    telephone: data.settings.phone,
    ...(data.settings.email ? { email: data.settings.email } : {}),
    address: POSTAL_ADDRESS,
    hasMap: MAP_URL,
    priceRange,
    currenciesAccepted: 'AZN',
    checkinTime: CHECK_IN_TIME,
    checkoutTime: CHECK_OUT_TIME,
    numberOfRooms: data.rooms.length,
    sameAs,
    amenityFeature: amenityFeatures(amenities),
    ...(rating
      ? {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: rating.value,
            reviewCount: rating.count,
            bestRating: 5,
            worstRating: 1,
          },
        }
      : {}),
    ...(data.reviews.length > 0 ? { review: buildReviews(data.reviews) } : {}),
    makesOffer: data.rooms
      .filter((room) => room.slug)
      .map((room) => {
        const roomUrl = `${SITE_URL}/${locale}/rooms/${room.slug}`
        const name = getLocalizedValue(room.name, locale, 'Guest House')
        return {
          '@type': 'Offer' as const,
          name,
          url: roomUrl,
          price: room.price,
          priceCurrency: 'AZN',
          availability: 'https://schema.org/InStock',
          itemOffered: {
            '@type': 'HotelRoom' as const,
            name,
            url: roomUrl,
            occupancy: { '@type': 'QuantitativeValue' as const, maxValue: room.capacity },
          },
        }
      }),
  }

  return {
    '@context': 'https://schema.org',
    '@graph': [organization, website, lodging],
  }
}


/**
 * House page graph: the house itself (linked to the LodgingBusiness node) + breadcrumbs.
 */
export function buildRoomPageGraph(room: Room, locale: Locale, settings: SiteSettingsData) {
  const name = getLocalizedValue(room.name, locale, 'Guest House')
  const description = getLocalizedValue(room.description, locale, '')
  const amenities = parseLocalizedAmenities(room.amenities, locale)
  const images = parseImages(room.images).map(absoluteUrl)

  const slugPath = `/${locale}/rooms/${room.slug ?? room.id}`
  const pageUrl = `${SITE_URL}${slugPath}`

  const house = {
    '@type': 'Hotel',
    '@id': `${pageUrl}#house`,
    name,
    description,
    url: pageUrl,
    inLanguage: locale,
    ...(images.length > 0 ? { image: images.slice(0, 8) } : {}),
    containedInPlace: { '@id': LODGING_ID },
    telephone: settings.phone,
    ...(settings.email ? { email: settings.email } : {}),
    address: POSTAL_ADDRESS,
    hasMap: MAP_URL,
    checkinTime: CHECK_IN_TIME,
    checkoutTime: CHECK_OUT_TIME,
    priceRange: `${room.price} AZN`,
    currenciesAccepted: 'AZN',
    amenityFeature: amenityFeatures(amenities),
    makesOffer: {
      '@type': 'Offer' as const,
      price: room.price,
      priceCurrency: 'AZN',
      availability: 'https://schema.org/InStock',
      url: room.bookingUrl || pageUrl,
      itemOffered: {
        '@type': 'HotelRoom' as const,
        name,
        url: pageUrl,
        occupancy: { '@type': 'QuantitativeValue' as const, maxValue: room.capacity },
      },
    },
  }

  const breadcrumbs = buildBreadcrumbList([
    { name: 'ROOM Guest Houses', url: `/${locale}` },
    { name, url: slugPath },
  ])

  return {
    '@context': 'https://schema.org',
    '@graph': [house, breadcrumbs],
  }
}

