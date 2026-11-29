import type { MetadataRoute } from 'next'
import { getLastModified, getRooms } from '@/lib/data'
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

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = getLastModified()
  const rooms = getRooms().filter((room) => room.slug)

  const home = locales.map((lang) => ({
    url: `${SITE_URL}/${lang}`,
    lastModified,
    changeFrequency: 'weekly' as const,
    priority: 1,
    alternates: languageAlternates(''),
  }))

  const roomUrls = rooms.flatMap((room) => {
    const slug = room.slug as string
    const alternates = languageAlternates(`/rooms/${slug}`)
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
