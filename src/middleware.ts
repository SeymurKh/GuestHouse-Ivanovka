import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { defaultLocale, isLocale } from '@/lib/dictionaries'

// Locale the visitor picked explicitly (the language switcher writes this cookie).
function cookieLocale(request: NextRequest): string | null {
  const cookie = request.cookies.get('lang')?.value
  return cookie && isLocale(cookie) ? cookie : null
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const firstSegment = pathname.split('/')[1]

  if (isLocale(firstSegment)) return NextResponse.next()

  // Home page: serve the default locale in place instead of redirecting.
  //
  // A 301 from / to /ru made Google treat /ru as a duplicate of / while / itself
  // redirected to /ru — a loop in which neither URL could be indexed. A rewrite
  // keeps a single indexable URL (/ru, the declared canonical) and lets / return 200.
  if (pathname === '/') {
    const url = request.nextUrl.clone()

    const chosen = cookieLocale(request)
    if (chosen && chosen !== defaultLocale) {
      // Explicit visitor choice — temporary redirect, so it is never cached as permanent.
      url.pathname = `/${chosen}`
      return NextResponse.redirect(url, 302)
    }

    url.pathname = `/${defaultLocale}`
    return NextResponse.rewrite(url)
  }

  // Old URLs (/rooms/<slug>) keep their SEO value: permanent redirect to the locale prefix.
  const url = request.nextUrl.clone()
  url.pathname = `/${defaultLocale}${pathname}`
  return NextResponse.redirect(url, 301)
}

export const config = {
  // Skip Next internals, API routes, generated OG images and any request with a file extension
  matcher: ['/((?!_next/|api/|opengraph-image|twitter-image|.*\\..*).*)'],
}
