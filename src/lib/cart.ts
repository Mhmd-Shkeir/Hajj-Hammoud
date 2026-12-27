import { findItem } from './data'

/** Prices are never stored: they are read from the menu, so a saved cart cannot go stale. */
export interface CartLine {
  key: string
  itemId: string
  qty: number
  note: string
}

export type CartAction =
  | { type: 'add'; itemId: string; qty: number; note: string }
  | { type: 'qty'; key: string; qty: number }
  | { type: 'note'; key: string; note: string }
  | { type: 'split'; key: string }
  | { type: 'clear' }
  | { type: 'restore'; lines: CartLine[] }

export const STORAGE_KEY = 'restaurant-cart-v1'
/** The most of one line. The + buttons stop here, so what is shown is what is ordered. */
export const MAX_QTY = 50

const newKey = () => Math.random().toString(36).slice(2, 10)
const clampQty = (qty: number) => Math.min(MAX_QTY, Math.max(0, Math.round(qty)))

export function cartReducer(lines: CartLine[], action: CartAction): CartLine[] {
  switch (action.type) {
    case 'add': {
      const note = action.note.trim()
      // Same item with the same note adds up; a different note stays a separate line.
      const same = lines.find((line) => line.itemId === action.itemId && line.note.trim() === note)
      if (same) {
        return lines.map((line) =>
          line.key === same.key ? { ...line, qty: clampQty(line.qty + action.qty) } : line,
        )
      }
      return [...lines, { key: newKey(), itemId: action.itemId, qty: clampQty(action.qty), note }]
    }
    case 'qty':
      return lines
        .map((line) => (line.key === action.key ? { ...line, qty: clampQty(action.qty) } : line))
        .filter((line) => line.qty > 0)
    case 'note':
      return lines.map((line) => (line.key === action.key ? { ...line, note: action.note } : line))
    case 'split':
      return lines.flatMap((line) =>
        line.key === action.key && line.qty > 1
          ? [
              { ...line, qty: line.qty - 1 },
              { key: newKey(), itemId: line.itemId, qty: 1, note: '' },
            ]
          : [line],
      )
    case 'clear':
      return []
    case 'restore':
      return action.lines
  }
}

/** The lines of a saved order that still make sense: a dish can be gone from the menu since. */
const validLines = (saved: unknown): CartLine[] =>
  Array.isArray(saved)
    ? saved.filter(
        (line): line is CartLine =>
          typeof line?.key === 'string' &&
          typeof line.note === 'string' &&
          Number.isFinite(line.qty) &&
          line.qty > 0 &&
          findItem(line.itemId) !== undefined,
      )
    : []

const stored = (key: string): unknown => {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null')
  } catch {
    return null
  }
}

export const loadCart = () => validLines(stored(STORAGE_KEY))

/** Dishes in the saved order that have left the menu since, so the customer can be told. */
export function goneFromCart(): string[] {
  const saved = stored(STORAGE_KEY)
  if (!Array.isArray(saved)) return []
  const ids = saved.map((line) => line?.itemId).filter((id) => typeof id === 'string' && findItem(id) === undefined)
  return [...new Set<string>(ids)]
}

/**
 * The order last sent to WhatsApp. It leaves the cart when "send" is tapped, but WhatsApp may
 * not have opened, so it can be brought back for a while.
 */
export interface SentOrder {
  at: number
  lines: CartLine[]
}

export const SENT_KEY = 'restaurant-sent-v1'
export const RESTORE_FOR = 60 * 60 * 1000

export function loadSentOrder(): SentOrder | null {
  const saved = stored(SENT_KEY) as Partial<SentOrder> | null
  const lines = validLines(saved?.lines)
  return lines.length > 0 && Number.isFinite(saved?.at) ? { at: saved!.at!, lines } : null
}

export const cartCount = (lines: CartLine[]) => lines.reduce((sum, line) => sum + line.qty, 0)

export const hasDailyPrice = (lines: CartLine[]) => lines.some((line) => findItem(line.itemId)?.dailyPrice)

export const cartTotal = (lines: CartLine[]) =>
  lines.reduce((sum, line) => sum + line.qty * (findItem(line.itemId)?.price ?? 0), 0)
