import type { MetadataRoute } from 'next'
import { getLastModified, getRooms } from '@/lib/data'

const SITE_URL = 'https://roomguesthouse.com'

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = getLastModified()
  const rooms = getRooms()

  return [
    {
      url: SITE_URL,
      lastModified,
      changeFrequency: 'weekly',
      priority: 1,
    },
    ...rooms
      .filter((room) => room.slug)
      .map((room) => ({
        url: `${SITE_URL}/rooms/${room.slug}`,
        lastModified,
        changeFrequency: 'weekly' as const,
        priority: 0.8,
      })),
  ]
}

