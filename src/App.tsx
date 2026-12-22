import { useEffect, useLayoutEffect, useReducer, useState, useSyncExternalStore } from 'react'
import { AppContext, useApp, type AppState, type Design } from './app/context'
import { cartReducer, loadCart, STORAGE_KEY } from './lib/cart'
import { restaurant, strings, type Lang } from './lib/data'
import { Landing } from './shared/Landing'
import { Menu } from './themes/Menu'

// Page addresses are plain names after the #, so they work on any static host and inside a
// Claude link:  #a  #a-menu  #b  #b-menu
const subscribe = (notify: () => void) => {
  window.addEventListener('hashchange', notify)
  return () => window.removeEventListener('hashchange', notify)
}

function useRoute() {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash)
  // "#/a/menu" (an older style) still works: slashes count as dashes.
  const words = hash.replace(/^#/, '').replace(/\//g, '-').split('-').filter(Boolean)
  const design: Design | null = words[0] === 'a' || words[0] === 'b' ? words[0] : null
  return { design, menu: words.includes('menu') }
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
  const design = route.design ?? 'b'

  useEffect(() => save(STORAGE_KEY, JSON.stringify(lines)), [lines])

  useLayoutEffect(() => {
    const root = document.documentElement
    root.lang = lang
    root.dir = lang === 'ar' ? 'rtl' : 'ltr'
    root.dataset.design = route.design ?? 'chooser'
    document.title = restaurant.name[lang]
    // The phone's address bar takes the page's own background colour.
    const bar = getComputedStyle(root).getPropertyValue('--bg').trim()
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', bar)
    save('lang', lang)
  }, [lang, route.design])

  useEffect(() => {
    // Braces matter: newer browsers return a promise here, which React would treat as a cleanup.
    window.scrollTo(0, 0)
  }, [route.design, route.menu])

  const homeHref = `#${design}`

  const state: AppState = {
    design,
    homeHref,
    menuHref: `${homeHref}-menu`,
    lang,
    setLang,
    toggleLang: () => setLang(lang === 'ar' ? 'en' : 'ar'),
    t: (key) => strings[lang][key],
    lines,
    dispatch,
  }

  return (
    <AppContext.Provider value={state}>
      {route.design === null ? <Chooser /> : route.menu ? <Menu key={design} /> : <Landing />}
    </AppContext.Provider>
  )
}

/** Only for showing the designs to the owner. It goes once he picks one. */
function Chooser() {
  const { lang, t, toggleLang } = useApp()
  return (
    <main className="chooser">
      <button type="button" className="lang-toggle" onClick={toggleLang} lang={lang === 'ar' ? 'en' : 'ar'}>
        {t('switchLanguage')}
      </button>
      <h1>{t('sampleChooser')}</h1>
      <ul>
        {(['a', 'b'] as const).map((id) => (
          <li key={id}>
            <a href={`#${id}`} className={`choice choice-${id}`}>
              <strong>{t(id === 'a' ? 'sampleA' : 'sampleB')}</strong>
              <span>{t(id === 'a' ? 'sampleAText' : 'sampleBText')}</span>
            </a>
          </li>
        ))}
      </ul>
    </main>
  )
}
