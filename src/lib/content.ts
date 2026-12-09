// Single entry point for public content.
// Keeps SQLite out of the module graph when NEXT_PUBLIC_DEMO_MODE=true (Vercel /
// static hosting), so page modules never open a database that does not exist there.
import type { Room, SiteData, SiteSettingsData } from '@/types'

const isDemoMode = () => process.env.NEXT_PUBLIC_DEMO_MODE === 'true'

export async function loadSiteData(): Promise<SiteData> {
  if (isDemoMode()) {
    const { getDemoData } = await import('./demo-site-data')
    return getDemoData()
  }
  const { getSiteData } = await import('./data')
  return getSiteData()
}

export async function loadRooms(): Promise<Room[]> {
  if (isDemoMode()) {
    const { demoRooms } = await import('./demo-data')
    return demoRooms
  }
  const { getRooms } = await import('./data')
  return getRooms()
}

export async function loadSettings(): Promise<SiteSettingsData> {
  if (isDemoMode()) {
    const { demoSettings } = await import('./demo-data')
    return {
      phone: demoSettings.phone,
      email: demoSettings.email,
      address: demoSettings.address,
      instagram: demoSettings.instagram,
    }
  }
  const { getSettings } = await import('./data')
  return getSettings()
}

// Latest content change — used for sitemap lastModified. Demo data has no timestamps.
export async function loadLastModified(): Promise<Date | undefined> {
  if (isDemoMode()) return undefined
  const { getLastModified } = await import('./data')
  return getLastModified()
}
