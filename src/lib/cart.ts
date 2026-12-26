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

export const STORAGE_KEY = 'restaurant-cart-v1'
const MAX_QTY = 50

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
  }
}

export function loadCart(): CartLine[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')
    if (!Array.isArray(saved)) return []
    return saved.filter(
      (line): line is CartLine =>
        typeof line?.key === 'string' &&
        typeof line.note === 'string' &&
        Number.isFinite(line.qty) &&
        line.qty > 0 &&
        findItem(line.itemId) !== undefined,
    )
  } catch {
    return []
  }
}

export const cartCount = (lines: CartLine[]) => lines.reduce((sum, line) => sum + line.qty, 0)

export const hasDailyPrice = (lines: CartLine[]) => lines.some((line) => findItem(line.itemId)?.dailyPrice)

export const cartTotal = (lines: CartLine[]) =>
  lines.reduce((sum, line) => sum + line.qty * (findItem(line.itemId)?.price ?? 0), 0)
