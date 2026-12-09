import { LandingPage } from '@/components/LandingPage'
import { notFound } from 'next/navigation'
import { isLocale, type Locale } from '@/lib/dictionaries'
import { loadSiteData } from '@/lib/content'
import { buildLodgingGraph } from '@/lib/seo'

// Server-rendered landing page per locale (content is present in the initial HTML for crawlers).
// Admin edits refresh it immediately via revalidatePath() in the API routes.
export const revalidate = 300

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params
  // The [lang] segment matches any single path (/wp-config.php, /sitemap, …).
  // Without this guard those URLs rendered the RU landing with HTTP 200 and
  // created an unbounded pile of duplicate pages.
  if (!isLocale(lang)) notFound()

  const locale: Locale = lang
  const data = await loadSiteData()

  const jsonLd = buildLodgingGraph(data, locale)

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <LandingPage initialData={data} />
    </>
  )
}
