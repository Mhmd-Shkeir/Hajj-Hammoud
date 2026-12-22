import { createContext, useContext, type Dispatch } from 'react'
import type { CartAction, CartLine } from '../lib/cart'
import type { Lang, StringKey } from '../lib/data'

export type Design = 'a' | 'b'

export interface AppState {
  design: Design
  /** Page addresses. They are plain names (#a, #a-menu) so they also work inside a Claude link. */
  homeHref: string
  menuHref: string
  lang: Lang
  setLang: (lang: Lang) => void
  toggleLang: () => void
  t: (key: StringKey) => string
  lines: CartLine[]
  dispatch: Dispatch<CartAction>
}

export const AppContext = createContext<AppState | null>(null)

export function useApp() {
  const state = useContext(AppContext)
  if (!state) throw new Error('useApp must be used inside AppContext')
  return state
}
