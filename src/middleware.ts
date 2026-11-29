import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { defaultLocale, isLocale, locales } from '@/lib/dictionaries'

function pickLocale(request: NextRequest): string {
  const cookie = request.cookies.get('lang')?.value
  if (cookie && isLocale(cookie)) return cookie

  const header = request.headers.get('accept-language') ?? ''
  const preferred = header
    .split(',')
    .map((part) => part.split(';')[0].trim().toLowerCase().slice(0, 2))
    .find((code) => isLocale(code))
  return preferred ?? defaultLocale
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const firstSegment = pathname.split('/')[1]

  if (isLocale(firstSegment)) return NextResponse.next()

  // Old URLs (/rooms/<slug>, /) keep their SEO value: permanent redirect to the locale prefix.
  const locale = pathname === '/' ? pickLocale(request) : defaultLocale
  const url = request.nextUrl.clone()
  url.pathname = `/${locale}${pathname === '/' ? '' : pathname}`
  return NextResponse.redirect(url, 301)
}

export const config = {
  // Skip Next internals, API routes, generated OG images and any request with a file extension
  matcher: ['/((?!_next/|api/|opengraph-image|twitter-image|.*\\..*).*)'],
}

export { locales }
