// URL-safe slugs for room pages (RU -> latin transliteration).
const TRANSLIT: Record<string, string> = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z', и: 'i',
  й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't',
  у: 'u', ф: 'f', х: 'kh', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'sch', ъ: '', ы: 'y', ь: '',
  э: 'e', ю: 'yu', я: 'ya', ә: 'e', ə: 'e', ğ: 'g', ı: 'i', ö: 'o', ş: 'sh', ü: 'u', ç: 'ch',
}

export function slugifyName(input: string): string {
  return input
    .toLowerCase()
    .replace(/['’`]/g, '')
    .split('')
    .map((ch) => TRANSLIT[ch] ?? ch)
    .join('')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
    .replace(/-+$/g, '')
}

export function uniqueSlug(base: string, taken: Set<string>): string {
  const root = base || 'room'
  if (!taken.has(root)) return root
  let i = 2
  while (taken.has(`${root}-${i}`)) i += 1
  return `${root}-${i}`
}
