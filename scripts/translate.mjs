// Fills in the English the restaurant left empty in the admin form. GitHub runs it before publishing
// and saves what it wrote, so it shows in the form, where it can be corrected.
//
// A word is looked up in the menu's own English first (so a correction is reused), then in
// food-words.json, and only then asked of MyMemory, a free online translator. If that fails, the box
// stays empty, the site shows the Arabic, and the next publish tries again.
//
// English somebody typed is never touched. English written here is redone when its Arabic changes:
// auto-english.json remembers which is which.
// Usage:  node scripts/translate.mjs
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { readDishes } from './dishes.mjs'

const words = JSON.parse(readFileSync(new URL('./food-words.json', import.meta.url), 'utf8'))
const arabic = /[\u0621-\u064A]/
const clean = (value) => (value ?? '').trim()
const parts = (value) => clean(value).split(/[،,]/).map(clean).filter(Boolean)
/** The same word typed with other hamzas, vowel marks or spacing still matches. */
const key = (value) =>
  clean(value).replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة(?=\s|$)/g, 'ه').replace(/\s+/g, ' ')
const digits = (value) => value.replace(/[٠-٩]/g, (digit) => '٠١٢٣٤٥٦٧٨٩'.indexOf(digit))
const capital = (value) => value.charAt(0).toUpperCase() + value.slice(1)
// "BBQ sauce" keeps its capitals; "Garlic" inside a list does not.
const lower = (value) => (/^[A-Z][a-z]/.test(value) ? value.charAt(0).toLowerCase() + value.slice(1) : value)
const small = new Set(['with', 'and', 'or', 'in', 'on', 'of', 'the', 'a'])
const title = (value) =>
  value.split(' ').map((word, index) => (index > 0 && small.has(word.toLowerCase()) ? word.toLowerCase() : capital(word))).join(' ')

/** Arabic phrase -> the English the menu uses for it most often. */
function learn(pairs) {
  const votes = new Map()
  for (const { ar, en } of pairs) {
    const [from, to] = [parts(ar), parts(en)]
    if (from.length !== to.length) continue
    from.forEach((phrase, index) => {
      const found = votes.get(key(phrase)) ?? new Map()
      const english = lower(to[index])
      votes.set(key(phrase), found.set(english, (found.get(english) ?? 0) + 1))
    })
  }
  return new Map([...votes].map(([phrase, found]) => [phrase, [...found].sort((a, b) => b[1] - a[1])[0][0]]))
}

async function ask(phrase) {
  const address = `https://api.mymemory.translated.net/get?mt=1&langpair=ar|en&q=${encodeURIComponent(phrase)}`
  const reply = await (await fetch(address, { signal: AbortSignal.timeout(15000) })).json()
  if (Number(reply.responseStatus) !== 200) throw new Error(`the translator answered ${reply.responseStatus}`)
  // Its other answers are typed by strangers and can be anything, so the machine's own comes first.
  const machine = reply.matches?.find((match) => /^MT/i.test(match['created-by'] ?? ''))
  const english = clean(machine?.translation ?? reply.responseData?.translatedText).replace(/[.*]+$/, '')
  if (!/[a-z]/i.test(english) || arabic.test(english)) throw new Error('the translator had no answer')
  return english === english.toUpperCase() ? english.toLowerCase() : lower(english)
}

/**
 * Fills the empty English of every entry, in place.
 * @param entries [{ id, text: { ar, en }, name: true for a title }]
 * @param made what earlier runs wrote, by id; updated in place
 * @returns the ids that changed, and those that could not be translated
 */
export async function fillEnglish(entries, made, online = ask) {
  const known = new Map(Object.entries(words).map(([ar, en]) => [key(ar), en]))
  for (const [ar, en] of learn(entries.filter((entry) => !entry.name && clean(entry.text.en)).map((entry) => entry.text)))
    known.set(ar, en)

  const translate = async (phrase) => {
    if (!arabic.test(phrase)) return digits(phrase)
    if (known.has(key(phrase))) return known.get(key(phrase))
    // "٢٥٠ غرام رز" is an amount and a known word.
    const amount = digits(phrase).match(/^(\d+)\s*(غرام|غ)?\s+(.+)$/)
    if (amount && known.has(key(amount[3]))) return `${amount[1]}${amount[2] ? ' g' : ''} ${known.get(key(amount[3]))}`
    const english = await online(phrase)
    known.set(key(phrase), english)
    return english
  }

  const changed = []
  const failed = []
  for (const { id, text, name } of entries) {
    const [ar, en] = [clean(text.ar), clean(text.en)]
    const before = made[id]
    const ours = before && before.en === en
    if (!ar || (en && !(ours && before.ar !== ar))) {
      if (before && !ours) delete made[id]
      continue
    }
    try {
      const english = []
      for (const phrase of parts(ar)) english.push(await translate(phrase))
      text.en = name ? title(english.join(', ')) : capital(english.join(', '))
      made[id] = { ar, en: text.en }
      changed.push(id)
    } catch (error) {
      // Old English for a new Arabic text would mislead, so the site shows the Arabic meanwhile.
      if (en) {
        text.en = ''
        changed.push(id)
      }
      failed.push({ id, ar, reason: error.message })
    }
  }
  return { changed, failed }
}

async function main() {
  const madeFile = 'src/data/auto-english.json'
  const made = existsSync(madeFile) ? JSON.parse(readFileSync(madeFile, 'utf8')) : {}
  const save = (file, data) => writeFileSync(file, `${JSON.stringify(data, null, 2)}\n`)

  const files = readDishes().map(({ file, dish }) => ({ file, data: dish, rows: [dish] }))
  for (const file of ['src/data/categories.json', 'src/data/offers.json']) {
    const data = JSON.parse(readFileSync(file, 'utf8'))
    files.push({ file, data, rows: data })
  }
  const entries = files.flatMap(({ file, rows }) =>
    rows.flatMap((row) =>
      ['name', 'title', 'ingredients', 'description', 'text']
        .filter((field) => clean(row[field]?.ar))
        .map((field) => ({ id: `${row.id || file} ${field}`, file, text: row[field], name: field === 'name' || field === 'title' })),
    ),
  )
  const { changed, failed } = await fillEnglish(entries, made)

  const touched = new Set(entries.filter((entry) => changed.includes(entry.id)).map((entry) => entry.file))
  for (const { file, data } of files) if (touched.has(file)) save(file, data)
  // Forget dishes that were deleted.
  const present = new Set(entries.map((entry) => entry.id))
  const kept = Object.fromEntries(Object.entries(made).filter(([id]) => present.has(id)))
  if (JSON.stringify(kept) !== (existsSync(madeFile) ? JSON.stringify(JSON.parse(readFileSync(madeFile, 'utf8'))) : '{}'))
    save(madeFile, kept)

  for (const entry of entries) if (changed.includes(entry.id) && entry.text.en) console.log(`${entry.text.ar} -> ${entry.text.en}`)
  for (const { ar, reason } of failed) console.log(`::warning::No English yet for "${ar}": ${reason}`)
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) await main()
