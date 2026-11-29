// Заполняет AZ/EN переводы контента домов, сохраняя RU как есть.
// По умолчанию — dry-run (ничего не пишет). Запись: node scripts/seed-translations.mjs --apply
// Тексты — перевод существующего RU-контента, без добавления новых фактов.

import Database from 'better-sqlite3'
import path from 'path'
import { fileURLToPath } from 'url'

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const dbPath = path.join(root, 'data', 'guesthouse.db')
const apply = process.argv.includes('--apply')

const translations = {
  micheli: {
    description: {
      az: 'İvanovkada istirahət üçün geniş ev: şəxsi ərazi, hovuz və rahat yaşayış üçün tam infrastruktur.\nAilələr, dost qrupları və təbiətdə sakit həftəsonları üçün idealdır.',
      en: 'A spacious holiday house in Ivanovka with private grounds, a pool and everything you need for a comfortable stay.\nIdeal for families, groups of friends and quiet weekends in nature.',
    },
    conditions: {
      az: '• Giriş: 14:00\n• Çıxış: 12:00\n• Evdə siqaret çəkmək qadağandır',
      en: '• Check-in: 2:00 pm\n• Check-out: 12:00 pm\n• No smoking indoors',
    },
    advantages: {
      az: ['2 yataq otağı', 'Qonaq otağı', 'Tam təchiz edilmiş mətbəx', 'Yemək zonası', 'Şəxsi hovuz', 'Teras və bağ', 'Cakuzi'],
      en: ['2 bedrooms', 'Living area', 'Fully equipped kitchen', 'Dining area', 'Private pool', 'Terrace and garden', 'Hot tub'],
    },
    amenities: {
      az: ['Səhər yeməyi daxildir', 'Cakuzi', 'Pulsuz Wi-Fi', 'Cakuzi', 'Şəxsi parkinq', 'Manqal zonası', 'Stolüstü oyunlar', 'Ev heyvanları ilə qalmaq'],
      en: ['Breakfast included', 'Hot tub', 'Free Wi-Fi', 'Hot tub', 'Private parking', 'BBQ area', 'Board games', 'Pet friendly'],
    },
  },
  miran: {
    description: {
      az: 'İvanovkada sakitlik, məxfilik və təbiətdə tam istirahət atmosferi olan rahat bağ evi.\nAilə istirahəti və kiçik qruplar üçün uyğundur.',
      en: 'A cosy countryside house in Ivanovka with a calm, private atmosphere and complete relaxation in nature.\nSuitable for family holidays and small groups.',
    },
    conditions: {
      az: '• Giriş: 14:00\n• Çıxış: 12:00\n• Evdə siqaret çəkmək qadağandır',
      en: '• Check-in: 2:00 pm\n• Check-out: 12:00 pm\n• No smoking indoors',
    },
    advantages: {
      az: ['2 yataq otağı', 'Qonaq otağı', 'Mətbəx', 'Teras', 'Bağ', 'Sauna'],
      en: ['2 bedrooms', 'Living room', 'Kitchen', 'Terrace', 'Garden', 'Sauna'],
    },
    amenities: {
      az: ['Səhər yeməyi daxildir', 'Sauna', 'Pulsuz Wi-Fi', 'Pulsuz parkinq', 'Manqal zonası', 'Səhər yeməyi', 'Stolüstü oyunlar', 'Ev heyvanları ilə qalmaq', 'Sauna (əlavə ödənişlə)'],
      en: ['Breakfast included', 'Sauna', 'Free Wi-Fi', 'Free parking', 'BBQ area', 'Breakfast', 'Board games', 'Pet friendly', 'Sauna (extra charge)'],
    },
  },
}

function safeJson(value) {
  if (typeof value !== 'string') return value
  try {
    return JSON.parse(value)
  } catch {
    return null
  }
}

function asObject(value) {
  const parsed = safeJson(value)
  return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {}
}

function asLocalizedArray(value) {
  const parsed = safeJson(value)
  if (Array.isArray(parsed)) return { ru: parsed }
  return parsed && typeof parsed === 'object' ? parsed : {}
}

function roomKey(name) {
  const data = safeJson(name)
  const ru = (data && typeof data === 'object' && !Array.isArray(data) && data.ru) || name
  if (typeof ru !== 'string') return null
  if (ru.includes('Micheli')) return 'micheli'
  if (ru.includes('Miran')) return 'miran'
  return null
}

const db = new Database(dbPath)
const rows = db.prepare('SELECT id, name, description, conditions, advantages, amenities FROM Room').all()
let changed = 0

for (const row of rows) {
  const key = roomKey(row.name)
  if (!key) continue
  const t = translations[key]

  const description = { ...asObject(row.description), ...t.description }
  const conditions = { ...asObject(row.conditions), ...t.conditions }
  const advantages = { ...asLocalizedArray(row.advantages), ...t.advantages }
  const amenities = { ...asLocalizedArray(row.amenities), ...t.amenities }

  console.log(`\n[${key}] ${row.id}`)
  console.log('  description.az:', description.az?.slice(0, 60) + '...')
  console.log('  advantages.az:', advantages.az?.length, '| amenities.en:', amenities.en?.length)

  if (apply) {
    db.prepare(
      `UPDATE Room SET description = ?, conditions = ?, advantages = ?, amenities = ?, updatedAt = datetime('now') WHERE id = ?`
    ).run(
      JSON.stringify(description),
      JSON.stringify(conditions),
      JSON.stringify(advantages),
      JSON.stringify(amenities),
      row.id
    )
    changed += 1
  }
}

db.close()
console.log(
  apply
    ? `\n✅ Обновлено домов: ${changed}`
    : '\nℹ️  Dry-run. Для записи запустите: node scripts/seed-translations.mjs --apply'
)
