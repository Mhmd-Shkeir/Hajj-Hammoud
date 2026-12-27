import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useApp } from '../app/context'
import { categories } from '../lib/data'
import { BackIcon, CloseIcon, ForwardIcon, SearchIcon, StarIcon } from './icons'

interface FinderProps {
  category: string
  onCategory: (category: string) => void
  query: string
  onQuery: (query: string) => void
  hasTopSellers: boolean
}

/** The search box and the section tabs. They stay at the top of the screen while the menu scrolls. */
export function Finder({ category, onCategory, query, onQuery, hasTopSellers }: FinderProps) {
  const { lang, t } = useApp()
  // Marks where the bar sits before it sticks: the bar itself reads as "at the top" once stuck.
  const start = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const row = useRef<HTMLElement>(null)
  // Which ends of the tab row have more tabs past them: those ends fade out.
  const [more, setMore] = useState('')

  const measure = () => {
    const el = row.current!
    // Scroll positions count down from zero in right-to-left pages.
    const at = Math.abs(el.scrollLeft)
    setMore([at > 1 && 'start', at < el.scrollWidth - el.clientWidth - 1 && 'end'].filter(Boolean).join(' '))
  }

  // The tabs' widths change with the language and once the font arrives.
  useEffect(() => {
    measure()
    document.fonts.ready.then(() => row.current && measure())
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [lang])

  // New results begin right under the bar, not wherever the old list was scrolled to. While
  // searching the bar also goes to the top, to leave room above the phone's keyboard.
  useLayoutEffect(() => {
    const offset = start.current!.getBoundingClientRect().top
    if (offset < 0 || query) window.scrollTo(0, window.scrollY + offset)
  }, [category, query])

  const tabs = [
    { id: 'all', name: t('all') },
    ...(hasTopSellers ? [{ id: 'top', name: t('topSellers') }] : []),
    ...categories.map((entry) => ({ id: entry.id, name: entry.name[lang] })),
  ]

  return (
    <>
      <div ref={start} />
      <div className="finder">
        <div className="search" role="search">
          <SearchIcon />
          <input
            ref={input}
            type="search"
            enterKeyHint="search"
            autoComplete="off"
            // English typed into the Arabic page reads left to right.
            dir={query ? 'auto' : undefined}
            aria-label={t('search')}
            placeholder={t('search')}
            value={query}
            onChange={(event) => onQuery(event.target.value)}
            // The results are already there: Enter only puts the keyboard away.
            onKeyDown={(event) => event.key === 'Enter' && event.currentTarget.blur()}
          />
          {query && (
            <button
              type="button"
              aria-label={t('clearSearch')}
              onClick={() => {
                onQuery('')
                input.current?.focus()
              }}
            >
              <CloseIcon />
            </button>
          )}
        </div>

        <div className="tabs">
          <nav ref={row} className="categories" data-more={more} onScroll={measure} aria-label={t('categories')}>
            {tabs.map((tab) => (
              <button key={tab.id} type="button" aria-pressed={category === tab.id} onClick={() => onCategory(tab.id)}>
                {tab.id === 'top' && <StarIcon />}
                {tab.name}
              </button>
            ))}
          </nav>
          {/* An arrow at each end that has more tabs. It lets taps through to the tab under it. */}
          {more.includes('start') && (
            <span className="tabs-arrow before">
              <BackIcon />
            </span>
          )}
          {more.includes('end') && (
            <span className="tabs-arrow after">
              <ForwardIcon />
            </span>
          )}
        </div>
      </div>
    </>
  )
}
