// Server-side content readers (used by React Server Components).
// Direct SQLite access — no HTTP round-trip, so the first paint already contains content.
import { db } from './db'
import { mapGalleryImageRow, mapReviewRow, mapRoomRow, mapSettingsRow } from './schema'
import type { Review, Room, SiteData, SiteSettingsData } from '@/types'

const FALLBACK_SETTINGS: SiteSettingsData = {
  phone: '+994508080069',
  email: 'book@roomguesthouse.com',
  address: '',
  instagram: '',
}

export function getRooms(): Room[] {
  try {
    const rows = db
      .prepare('SELECT * FROM Room WHERE isAvailable = 1 ORDER BY createdAt ASC')
      .all() as Record<string, unknown>[]
    return rows.map(mapRoomRow) as unknown as Room[]
  } catch (error) {
    console.error('[Data] getRooms failed', error)
    return []
  }
}

export function getReviews(limit = 5): Review[] {
  try {
    const rows = db
      .prepare('SELECT * FROM Review WHERE isApproved = 1 ORDER BY createdAt DESC LIMIT ?')
      .all(limit) as Record<string, unknown>[]
    return rows.map(mapReviewRow)
  } catch (error) {
    console.error('[Data] getReviews failed', error)
    return []
  }
}

export function getSettings(): SiteSettingsData {
  try {
    const row = db.prepare('SELECT * FROM SiteSettings LIMIT 1').get() as
      | Record<string, unknown>
      | undefined
    if (!row) return FALLBACK_SETTINGS
    const mapped = mapSettingsRow(row)
    return {
      phone: mapped.phone || FALLBACK_SETTINGS.phone,
      email: mapped.email ?? '',
      address: mapped.address ?? '',
      instagram: mapped.instagram || '',
    }
  } catch (error) {
    console.error('[Data] getSettings failed', error)
    return FALLBACK_SETTINGS
  }
}

export function getGallery(): string[] {
  try {
    const rows = db
      .prepare('SELECT * FROM GalleryImage ORDER BY sortOrder ASC, createdAt ASC')
      .all() as Record<string, unknown>[]
    return rows.map(mapGalleryImageRow).map((row) => row.url)
  } catch (error) {
    console.error('[Data] getGallery failed', error)
    return []
  }
}

export function getSiteData(): SiteData {
  return {
    rooms: getRooms(),
    reviews: getReviews(5),
    settings: getSettings(),
    gallery: getGallery(),
  }
}

// Latest content change — used for sitemap lastModified.
export function getLastModified(): Date {
  try {
    const row = db
      .prepare(
        `SELECT MAX(updatedAt) AS updatedAt FROM (
           SELECT MAX(updatedAt) AS updatedAt FROM Room
           UNION ALL SELECT MAX(createdAt) AS updatedAt FROM Review
           UNION ALL SELECT MAX(createdAt) AS updatedAt FROM GalleryImage
         )`
      )
      .get() as { updatedAt: string | null } | undefined
    if (row?.updatedAt) {
      const parsed = new Date(row.updatedAt.replace(' ', 'T') + 'Z')
      if (!Number.isNaN(parsed.getTime())) return parsed
    }
  } catch (error) {
    console.error('[Data] getLastModified failed', error)
  }
  return new Date()
}
