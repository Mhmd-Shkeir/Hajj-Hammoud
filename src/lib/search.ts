import { items, type Item } from './data'

/**
 * Both alphabets are compared without their marks: accents, Arabic vowel signs and the hamza,
 * so "امنتال" finds "إمنتال". Arabic-Indic digits count as the usual ones.
 */
const plain = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\p{M}\u0640]/gu, '')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x0660))

/** Each word may sit anywhere in a dish. "البطاطا" also finds "بطاطا". */
export const searchWords = (query: string) =>
  plain(query)
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => (word.length > 3 && word.startsWith('ال') ? word.slice(2) : word))

// Name and ingredients in both languages, whichever one the site is showing.
const searchable = new Map(
  items.map((item) => [
    item.id,
    plain([item.name.ar, item.name.en, item.ingredients.ar, item.ingredients.en].join(' ')),
  ]),
)

export const matches = (item: Item, words: string[]) => words.every((word) => searchable.get(item.id)!.includes(word))
