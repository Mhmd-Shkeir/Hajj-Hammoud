import categoriesJson from '../data/categories.json'
import itemsJson from '../data/items.json'
import offersJson from '../data/offers.json'
import restaurantJson from '../data/restaurant.json'
import stringsJson from '../data/strings.json'

export type Lang = 'ar' | 'en'
export type Localized = Record<Lang, string>
export type StringKey = keyof typeof stringsJson.ar

export interface Item {
  id: string
  category: string
  price: number
  image: string
  name: Localized
  description: Localized
  ingredients: Localized
  topSeller: boolean
}

export interface Category {
  id: string
  name: Localized
}

export interface Offer {
  id: string
  itemId: string
  title: Localized
  text: Localized
}

export interface Restaurant {
  name: Localized
  tagline: Localized
  area: Localized
  whatsappNumber: string
  whishNumber: string
  instagramUrl: string
  facebookUrl: string
  mapsUrl: string
  currency: string
  deliveryFee: number | null
}

// These files are edited through the admin form (.pages.yml), so nothing in them is taken for
// granted: an empty box must never leave customers with a blank page.
const text = (value?: Partial<Localized>): Localized => ({
  ar: value?.ar ?? value?.en ?? '',
  en: value?.en ?? value?.ar ?? '',
})

export const restaurant: Restaurant = {
  ...restaurantJson,
  deliveryFee: (restaurantJson as Partial<Restaurant>).deliveryFee ?? null,
}

// A dish without a price is not shown yet, so nobody can order it for nothing.
export const items: Item[] = (itemsJson as Partial<Item>[]).map((item) => ({
  id: item.id || text(item.name).en,
  category: item.category ?? '',
  price: Number(item.price) || 0,
  image: item.image ?? '',
  name: text(item.name),
  description: text(item.description),
  ingredients: text(item.ingredients),
  topSeller: item.topSeller === true,
})).filter((item) => item.price > 0)

// A section with nothing to show is left out of the menu and its tabs.
export const categories: Category[] = (categoriesJson as Partial<Category>[])
  .map((category) => ({
    id: category.id || text(category.name).en,
    name: text(category.name),
  }))
  .filter((category) => items.some((item) => item.category === category.id))

const itemsById = new Map(items.map((item) => [item.id, item]))
export const findItem = (id: string) => itemsById.get(id)

// An offer for a dish that has since been removed is left out.
export const offers: Offer[] = (offersJson as Partial<Offer>[])
  .filter((offer) => itemsById.has(offer.itemId ?? ''))
  .map((offer, index) => ({
    id: offer.id || String(index),
    itemId: offer.itemId!,
    title: text(offer.title),
    text: text(offer.text),
  }))

export const strings: Record<Lang, Record<StringKey, string>> = stringsJson

/** Left-to-right marks keep "450,000 L.L." in that order inside Arabic text. */
export const formatPrice = (value: number) => `\u200E${value.toLocaleString('en-US')} ${restaurant.currency}\u200E`
