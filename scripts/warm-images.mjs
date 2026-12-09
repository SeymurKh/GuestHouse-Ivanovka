// Прогрев оптимизатора Next для всех фото (ширины 640/1080/1920).
// Запускается после деплоя, чтобы посетители сразу получали кэшированные WebP.
//   node scripts/warm-images.mjs                       (http://127.0.0.1:3000)
//   node scripts/warm-images.mjs --base=https://roomguesthouse.com

import Database from 'better-sqlite3'
import { readdirSync } from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const baseArg = process.argv.find((arg) => arg.startsWith('--base='))
const base = (baseArg ? baseArg.split('=')[1] : 'http://127.0.0.1:3000').replace(/\/$/, '')
const widths = [480, 640, 828, 1080, 1280, 1920]
// Gentle on the single Next process: warming must not starve real visitors
// (concurrency 3 measurably slowed image responses during the warm window).
const concurrency = 1
const PAUSE_MS = 50

async function fetchOnce(url) {
  const res = await fetch(url, { headers: { accept: 'image/webp' } })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  await res.arrayBuffer()
}

async function fetchWithRetry(url, attempts = 3) {
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      await fetchOnce(url)
      return
    } catch (error) {
      if (attempt === attempts) throw error
      await new Promise((resolve) => setTimeout(resolve, 300 * attempt))
    }
  }
}

const urls = new Set()

try {
  const db = new Database(path.join(root, 'data', 'guesthouse.db'), { readonly: true })
  for (const row of db.prepare('SELECT images FROM Room WHERE isAvailable = 1').all()) {
    try {
      for (const src of JSON.parse(row.images)) urls.add(src)
    } catch {
      // ignore malformed rows
    }
  }
  for (const row of db.prepare('SELECT url FROM GalleryImage').all()) urls.add(row.url)
  db.close()
} catch (error) {
  console.warn('DB недоступна, прогреваю только фоны:', error instanceof Error ? error.message : error)
}

try {
  for (const file of readdirSync(path.join(root, 'public', 'images', 'bg'))) {
    urls.add(`/images/bg/${file}`)
  }
} catch {
  // no bg folder
}

const queue = [...urls].flatMap((src) => widths.map((w) => ({ src, w })))
let ok = 0
let failed = 0

async function worker() {
  while (queue.length > 0) {
    const job = queue.shift()
    if (!job) return
    const url = `${base}/_next/image?url=${encodeURIComponent(job.src)}&w=${job.w}&q=75`
    try {
      await fetchWithRetry(url)
      ok += 1
    } catch (error) {
      failed += 1
      console.warn('fail', job.src, job.w, error instanceof Error ? error.message : error)
    }
    await new Promise((resolve) => setTimeout(resolve, PAUSE_MS))
  }
}

console.log(`warm: ${queue.length} requests (${urls.size} images × ${widths.length} widths)`)
await Promise.all(Array.from({ length: concurrency }, () => worker()))
console.log(`warm done: ${ok} ok, ${failed} failed`)
process.exit(failed > 0 ? 1 : 0)
