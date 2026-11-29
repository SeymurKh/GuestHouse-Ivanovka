import type { MetadataRoute } from 'next'
import { getLastModified } from '@/lib/data'

const SITE_URL = 'https://roomguesthouse.com'

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = getLastModified()

  return [
    {
      url: SITE_URL,
      lastModified,
      changeFrequency: 'weekly',
      priority: 1,
    },
  ]
}
