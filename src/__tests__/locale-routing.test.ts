import { describe, it, expect } from 'vitest'
import { NextRequest } from 'next/server'
import { middleware } from '../middleware'

function makeRequest(path: string, cookieLocale?: string) {
  const headers: Record<string, string> = {}
  if (cookieLocale) headers.cookie = `lang=${cookieLocale}`
  return new NextRequest(`https://roomguesthouse.com${path}`, { headers })
}

const locationOf = (response: Response) => response.headers.get('location') ?? ''

describe('locale middleware', () => {
  it('permanently redirects / to the default locale', () => {
    const response = middleware(makeRequest('/'))
    expect(response.status).toBe(301)
    expect(locationOf(response)).toMatch(/\/ru$/)
  })

  it('sends a visitor with a language cookie to that locale temporarily', () => {
    const response = middleware(makeRequest('/', 'en'))
    expect(response.status).toBe(302)
    expect(locationOf(response)).toMatch(/\/en$/)
  })

  it('keeps the default locale on a permanent redirect', () => {
    const response = middleware(makeRequest('/', 'ru'))
    expect(response.status).toBe(301)
  })

  it('keeps legacy /rooms/<slug> urls pointing at the locale prefix', () => {
    const response = middleware(makeRequest('/rooms/house'))
    expect(response.status).toBe(301)
    expect(locationOf(response)).toMatch(/\/ru\/rooms\/house$/)
  })

  it('lets locale routes through untouched', () => {
    const response = middleware(makeRequest('/az/rooms/house'))
    expect(response.status).toBe(200)
    expect(locationOf(response)).toBe('')
  })

  it('does not turn unknown paths into redirects (they must 404)', () => {
    for (const path of ['/wp-config.php', '/.env', '/sitemap', '/foo/bar']) {
      const response = middleware(makeRequest(path))
      expect(response.status).toBe(200)
      expect(locationOf(response)).toBe('')
    }
  })
})
