// Пересжатие оригиналов фото в public/ (sharp):
// max 1920px, JPEG mozjpeg q78, strip metadata. Пути/имена файлов не меняются,
// поэтому ссылки в БД, манифестах и админке остаются валидными.
//
// Dry-run:  node scripts/optimize-images.mjs
// Запись:   node scripts/optimize-images.mjs --apply

import sharp from 'sharp'
import { readdirSync, readFileSync, statSync, writeFileSync } from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const apply = process.argv.includes('--apply')
const MAX = 1920
const EXTS = new Set(['.jpg', '.jpeg', '.png'])
const DIRS = ['public/images', 'public/uploads']

function walk(dir) {
  const full = path.join(root, dir)
  const out = []
  for (const entry of readdirSync(full, { withFileTypes: true })) {
    const rel = path.join(dir, entry.name)
    if (entry.isDirectory()) out.push(...walk(rel))
    else if (EXTS.has(path.extname(entry.name).toLowerCase())) out.push(rel)
  }
  return out
}

const kb = (bytes) => `${Math.round(bytes / 1024)} KB`

let beforeTotal = 0
let afterTotal = 0
let rewritten = 0
let kept = 0

for (const rel of DIRS.flatMap(walk)) {
  const file = path.join(root, rel)
  const before = statSync(file).size
  const ext = path.extname(file).toLowerCase()
  const input = readFileSync(file)

  let pipeline = sharp(input, { failOn: 'none' })
    .rotate()
    .resize({ width: MAX, height: MAX, fit: 'inside', withoutEnlargement: true })

  pipeline = ext === '.png'
    ? pipeline.png({ compressionLevel: 9, adaptiveFiltering: true })
    : pipeline.jpeg({ quality: 78, mozjpeg: true, progressive: true })

  const output = await pipeline.toBuffer()

  beforeTotal += before

  if (output.length < before) {
    afterTotal += output.length
    rewritten += 1
    console.log(`${apply ? '✓' : '·'} ${rel}: ${kb(before)} → ${kb(output.length)}`)
    if (apply) writeFileSync(file, output)
  } else {
    afterTotal += before
    kept += 1
    console.log(`= ${rel}: ${kb(before)} (already optimal)`)
  }
}

console.log(
  `\n${apply ? 'Готово' : 'Dry-run'}: пересжато ${rewritten}, без изменений ${kept}\n` +
    `Вес: ${kb(beforeTotal)} → ${kb(afterTotal)} ` +
    `(−${Math.round((1 - afterTotal / beforeTotal) * 100)}%)`
)
if (!apply) console.log('Для записи: node scripts/optimize-images.mjs --apply')
