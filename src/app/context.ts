import { createContext, useContext, type Dispatch } from 'react'
import type { CartAction, CartLine } from '../lib/cart'
import type { Lang, StringKey } from '../lib/data'

export interface AppState {
  /** Page addresses: plain names after the #. */
  homeHref: string
  menuHref: string
  lang: Lang
  setLang: (lang: Lang) => void
  toggleLang: () => void
  t: (key: StringKey) => string
  lines: CartLine[]
  dispatch: Dispatch<CartAction>
  /** Empties the cart once its order has gone to WhatsApp, and keeps a copy. */
  markSent: () => void
  /** Brings that copy back. Null when there is none to bring, or the cart is in use. */
  restoreSent: (() => void) | null
  /** Dishes taken out of the saved order because they left the menu, until the notice is closed. */
  gone: string[]
  dismissGone: () => void
}

export const AppContext = createContext<AppState | null>(null)

export function useApp() {
  const state = useContext(AppContext)
  if (!state) throw new Error('useApp must be used inside AppContext')
  return state
}
