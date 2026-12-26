import { useEffect, useState } from 'react'
import { useApp } from '../app/context'
import { categories, items, type Item } from '../lib/data'
import { matches, searchWords } from '../lib/search'

/** The menu page's behaviour: filters, search, open item, cart sheet and the "added" message. */
export function useMenu() {
  const { t, dispatch } = useApp()
  /** A category's id, or "all", or "top" for the best sellers. */
  const [category, setCategory] = useState('all')
  const [query, setQuery] = useState('')
  const [openItem, setOpenItem] = useState<Item | null>(null)
  const [cartOpen, setCartOpen] = useState(false)
  const [toast, setToast] = useState('')

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(''), 1800)
    return () => clearTimeout(timer)
  }, [toast])

  const announceAdded = () => setToast(t('added'))

  const words = searchWords(query)
  const sectionsFor = (filter: string) =>
    categories
      .filter((entry) => filter === 'all' || filter === 'top' || entry.id === filter)
      .map((entry) => ({
        ...entry,
        items: items.filter(
          (item) => item.category === entry.id && (filter !== 'top' || item.topSeller) && matches(item, words),
        ),
      }))
      .filter((section) => section.items.length > 0)
  const sections = sectionsFor(category)

  return {
    category,
    setCategory,
    query,
    setQuery,
    sections,
    hasTopSellers: items.some((item) => item.topSeller),
    /** Nothing here, but the whole menu has a match. */
    foundElsewhere: sections.length === 0 && category !== 'all' && sectionsFor('all').length > 0,
    openItem,
    setOpenItem,
    cartOpen,
    setCartOpen,
    toast,
    announceAdded,
    quickAdd: (item: Item) => {
      dispatch({ type: 'add', itemId: item.id, qty: 1, note: '' })
      announceAdded()
    },
  }
}
