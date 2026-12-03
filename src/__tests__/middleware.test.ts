import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { verifyPassword, verifyAdminToken, generateAdminToken, validateInput, sanitize } from '../lib/middleware'

describe('middleware utilities', () => {
  const originalEnv = process.env

  beforeEach(() => {
    process.env = { ...originalEnv }
  })

  afterEach(() => {
    process.env = originalEnv
  })

  it('returns true for matching passwords', () => {
    expect(verifyPassword('secret', 'secret')).toBe(true)
  })

  it('returns false for different passwords', () => {
    expect(verifyPassword('secret', 'wrong')).toBe(false)
  })

  it('accepts ADMIN_TOKEN when provided', () => {
    process.env.ADMIN_TOKEN = 'token123'
    expect(verifyAdminToken('token123')).toBe(true)
  })

  it('accepts generated admin token when ADMIN_PASSWORD is configured', () => {
    process.env.ADMIN_PASSWORD = 'supersecret'
    const token = generateAdminToken()
    expect(verifyAdminToken(token)).toBe(true)
  })

  it('rejects invalid admin tokens', () => {
    process.env.ADMIN_TOKEN = 'token123'
    expect(verifyAdminToken('invalid')).toBe(false)
  })

  it('returns false when no admin environment variables exist', () => {
    delete process.env.ADMIN_TOKEN
    delete process.env.ADMIN_PASSWORD
    expect(verifyAdminToken('anything')).toBe(false)
  })
})

describe('sanitize.localized', () => {
  const long = 'я'.repeat(1500)
  const payload = JSON.stringify({ ru: long, az: 'Salam', en: 'Hello' })

  it('keeps localized JSON valid and does not cut it at 1000 chars', () => {
    const result = sanitize.localized(payload)
    const parsed = JSON.parse(result) as Record<string, string>
    expect(parsed.ru).toHaveLength(1500)
    expect(parsed.az).toBe('Salam')
    expect(parsed.en).toBe('Hello')
  })

  it('strips html and handlers inside each language', () => {
    const dirty = JSON.stringify({ ru: '<b>Дом</b> javascript:alert(1)', az: '', en: '' })
    const parsed = JSON.parse(sanitize.localized(dirty)) as Record<string, string>
    expect(parsed.ru).toBe('Дом alert(1)')
  })

  it('keeps legacy plain strings working', () => {
    expect(sanitize.localized('Просто текст')).toBe('Просто текст')
  })
})

describe('validateInput.settings', () => {
  it('accepts valid settings with instagram URL', () => {
    const result = validateInput.settings({
      phone: '+994508080069',
      instagram: 'https://www.instagram.com/roomguesthouses/',
    })
    expect(result.isValid).toBe(true)
  })

  it('rejects invalid instagram URL', () => {
    const result = validateInput.settings({
      phone: '+994508080069',
      instagram: 'not-a-url',
    })
    expect(result.isValid).toBe(false)
    expect(result.errors).toContain('Instagram URL must be a valid http(s) URL')
  })

  it('allows empty instagram', () => {
    const result = validateInput.settings({ phone: '+994508080069', instagram: '' })
    expect(result.isValid).toBe(true)
  })
})
