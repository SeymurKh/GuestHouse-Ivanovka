import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { defaultLocale, isLocale } from '@/lib/dictionaries'

// Locale the visitor picked explicitly (the language switcher writes this cookie).
function cookieLocale(request: NextRequest): string | null {
  const cookie = request.cookies.get('lang')?.value
  return cookie && isLocale(cookie) ? cookie : null
}

// Only legacy paths keep a redirect: /rooms/<slug> → /<locale>/rooms/<slug>.
// Unknown paths must 404 — rewriting every miss into a 301 turned scanner probes
// (/.env, /wp-config.php, …) into "pages with redirect" and wasted crawl budget.
const LEGACY_PREFIXES = ['/rooms/']

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const firstSegment = pathname.split('/')[1]

  if (isLocale(firstSegment)) return NextResponse.next()

  // Home page: exactly one URL serves the landing (/ru). Visitors who explicitly
  // picked a language get a temporary redirect so their choice sticks; everyone
  // else — including crawlers — gets a permanent 301. The previous config rewrite
  // returned 200 on / with the same bytes as /ru, creating a duplicate.
  if (pathname === '/') {
    const chosen = cookieLocale(request)
    const url = request.nextUrl.clone()
    url.pathname = `/${chosen ?? defaultLocale}`
    return NextResponse.redirect(url, chosen && chosen !== defaultLocale ? 302 : 301)
  }

  // Old URLs (/rooms/<slug>) keep their SEO value: permanent redirect to the locale prefix.
  if (LEGACY_PREFIXES.some((prefix) => pathname.startsWith(prefix))) {
    const url = request.nextUrl.clone()
    url.pathname = `/${defaultLocale}${pathname}`
    return NextResponse.redirect(url, 301)
  }

  // Everything else is a genuine 404 (Next renders the not-found page).
  return NextResponse.next()
}

export const config = {
  // Skip Next internals, API routes, generated OG images and any request with a file extension
  matcher: ['/((?!_next/|api/|opengraph-image|twitter-image|.*\\..*).*)'],
}
