import { LandingPage } from '@/components/LandingPage'

// Server-rendered landing page (content is present in the initial HTML for crawlers).
// Admin edits refresh it immediately via revalidatePath() in the API routes.
export const revalidate = 300

export default async function Home() {
  // Demo deployments (Vercel) ship without SQLite — load static data instead.
  if (process.env.NEXT_PUBLIC_DEMO_MODE === 'true') {
    const { getDemoData } = await import('@/lib/demo-site-data')
    return <LandingPage initialData={getDemoData()} />
  }

  const { getSiteData } = await import('@/lib/data')
  return <LandingPage initialData={getSiteData()} />
}

