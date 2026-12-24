import { useEffect, useLayoutEffect, useReducer, useState, useSyncExternalStore } from 'react'
import { AppContext, type AppState } from './app/context'
import { cartReducer, loadCart, STORAGE_KEY } from './lib/cart'
import { restaurant, strings, type Lang } from './lib/data'
import { Landing } from './shared/Landing'
import { Menu } from './themes/Menu'

// Page addresses are plain names after the #, so they work on any static host:  #  #menu
// Older links (#b, #b-menu) still open the same pages.
const subscribe = (notify: () => void) => {
  window.addEventListener('hashchange', notify)
  return () => window.removeEventListener('hashchange', notify)
}

function useRoute() {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash)
  return { menu: hash.includes('menu') }
}

/** Storage can be unavailable (private browsing, blocked cookies): the site still has to work. */
const save = (key: string, value: string) => {
  try {
    localStorage.setItem(key, value)
  } catch {
    // Nothing to do: the choice just will not survive a refresh.
  }
}

const savedLang = (): Lang => {
  try {
    return localStorage.getItem('lang') === 'en' ? 'en' : 'ar'
  } catch {
    return 'ar'
  }
}

export function App() {
  const route = useRoute()
  const [lang, setLang] = useState<Lang>(savedLang)
  const [lines, dispatch] = useReducer(cartReducer, undefined, loadCart)

  useEffect(() => save(STORAGE_KEY, JSON.stringify(lines)), [lines])

  useLayoutEffect(() => {
    const root = document.documentElement
    root.lang = lang
    root.dir = lang === 'ar' ? 'rtl' : 'ltr'
    document.title = restaurant.name[lang]
    // The phone's address bar takes the page's own background colour.
    const bar = getComputedStyle(root).getPropertyValue('--bg').trim()
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', bar)
    save('lang', lang)
  }, [lang])

  useEffect(() => {
    // Braces matter: newer browsers return a promise here, which React would treat as a cleanup.
    window.scrollTo(0, 0)
  }, [route.menu])

  const state: AppState = {
    homeHref: '#',
    menuHref: '#menu',
    lang,
    setLang,
    toggleLang: () => setLang(lang === 'ar' ? 'en' : 'ar'),
    t: (key) => strings[lang][key],
    lines,
    dispatch,
  }

  return (
    <AppContext.Provider value={state}>
      {route.menu ? <Menu /> : <Landing />}
    </AppContext.Provider>
  )
}
