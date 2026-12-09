import type { MetadataRoute } from 'next'
import { loadLastModified, loadRooms } from '@/lib/content'
import { locales } from '@/lib/dictionaries'

const SITE_URL = 'https://roomguesthouse.com'

function languageAlternates(path: string) {
  return {
    languages: Object.fromEntries([
      ...locales.map((lang) => [lang, `${SITE_URL}/${lang}${path}`]),
      ['x-default', `${SITE_URL}/ru${path}`],
    ]),
  }
}

// SQLite stores 'YYYY-MM-DD HH:MM:SS' in UTC.
function toDate(value?: string): Date | null {
  if (!value) return null
  const parsed = new Date(value.replace(' ', 'T') + 'Z')
  return Number.isNaN(parsed.getTime()) ? null : parsed
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteLastModified = await loadLastModified()
  const rooms = (await loadRooms()).filter((room) => room.slug)

  const home = locales.map((lang) => ({
    url: `${SITE_URL}/${lang}`,
    lastModified: siteLastModified,
    changeFrequency: 'weekly' as const,
    priority: 1,
    alternates: languageAlternates(''),
  }))

  const roomUrls = rooms.flatMap((room) => {
    const slug = room.slug as string
    const alternates = languageAlternates(`/rooms/${slug}`)
    // Each room reports its own change date — a single shared lastmod is ignored by Google.
    const lastModified = toDate(room.updatedAt) ?? siteLastModified
    return locales.map((lang) => ({
      url: `${SITE_URL}/${lang}/rooms/${slug}`,
      lastModified,
      changeFrequency: 'weekly' as const,
      priority: 0.8,
      alternates,
    }))
  })

  return [...home, ...roomUrls]
}
