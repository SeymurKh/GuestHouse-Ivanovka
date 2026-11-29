import { demoReviews, demoRooms, demoSettings } from './demo-data'
import { galleryImages } from './content-manifest'
import type { SiteData } from '@/types'

// Static data for demo deployments (NEXT_PUBLIC_DEMO_MODE=true) — never touches SQLite.
export function getDemoData(): SiteData {
  return {
    rooms: demoRooms,
    reviews: demoReviews.slice(0, 5),
    settings: {
      phone: demoSettings.phone,
      email: demoSettings.email,
      address: demoSettings.address,
      instagram: demoSettings.instagram,
    },
    gallery: galleryImages,
  }
}
