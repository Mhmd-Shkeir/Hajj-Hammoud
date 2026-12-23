import { useEffect, useState } from 'react'
import { useApp } from '../app/context'
import { categories, items, type Item } from '../lib/data'

/** The behaviour both designs share: category filter, open item, cart sheet and the "added" message. */
export function useMenu() {
  const { t, dispatch } = useApp()
  const [category, setCategory] = useState('all')
  const [openItem, setOpenItem] = useState<Item | null>(null)
  const [cartOpen, setCartOpen] = useState(false)
  const [toast, setToast] = useState('')

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(''), 1800)
    return () => clearTimeout(timer)
  }, [toast])

  const announceAdded = () => setToast(t('added'))

  return {
    category,
    setCategory,
    sections: categories
      .filter((entry) => category === 'all' || entry.id === category)
      .map((entry) => ({ ...entry, items: items.filter((item) => item.category === entry.id) }))
      .filter((section) => section.items.length > 0),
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
