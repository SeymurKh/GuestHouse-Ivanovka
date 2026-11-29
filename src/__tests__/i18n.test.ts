import { describe, it, expect } from 'vitest'
import { dictionaries, locales } from '../lib/dictionaries'

function flatten(value: unknown, prefix = ''): string[] {
  if (typeof value !== 'object' || value === null) return [prefix]
  return Object.entries(value as Record<string, unknown>).flatMap(([key, child]) =>
    flatten(child, prefix ? `${prefix}.${key}` : key)
  )
}

function read(locale: 'ru' | 'az' | 'en', path: string): unknown {
  return path.split('.').reduce<unknown>((acc, part) => {
    if (acc && typeof acc === 'object') return (acc as Record<string, unknown>)[part]
    return undefined
  }, dictionaries[locale])
}

describe('i18n dictionaries', () => {
  const ruKeys = flatten(dictionaries.ru).sort()

  for (const locale of locales) {
    it(`${locale}: same keys as ru`, () => {
      expect(flatten(dictionaries[locale]).sort()).toEqual(ruKeys)
    })

    it(`${locale}: no empty strings`, () => {
      const empty = flatten(dictionaries[locale]).filter((path) => {
        const value = read(locale, path)
        return typeof value === 'string' && value.trim() === ''
      })
      expect(empty).toEqual([])
    })
  }

  it('ru is the source dictionary and has content', () => {
    expect(dictionaries.ru.seo.title.length).toBeGreaterThan(10)
    expect(dictionaries.ru.rooms.details.trim().length).toBeGreaterThan(0)
  })
})
