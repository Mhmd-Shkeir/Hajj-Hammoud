import savedDishes from '../data/all-dishes'
import categoriesJson from '../data/categories.json'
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
  /** The price changes during the day, so none is shown; the restaurant confirms it on WhatsApp. */
  dailyPrice: boolean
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
  ar: value?.ar || value?.en || '',
  en: value?.en || value?.ar || '',
})

export const restaurant: Restaurant = {
  ...restaurantJson,
  deliveryFee: (restaurantJson as Partial<Restaurant>).deliveryFee ?? null,
}

/** Below this, thousands were left off: 590 typed for 590,000. */
const MIN_PRICE = 1000

// A dish without a full price is not shown yet, so nobody can order it for next to nothing, unless it is
// marked as priced by the day. One switched to sold out is left out until it is switched back:
// with that go its offer, and its line in an order saved on a customer's phone.
type SavedItem = Partial<Item> & { soldOut?: boolean }

/** Every dish's name, sold-out ones included, to tell a customer what left their order. */
const names = new Map((savedDishes as SavedItem[]).map((item) => [item.id || text(item.name).en, text(item.name)]))
export const dishName = (id: string) => names.get(id)

const dishes: Item[] = (savedDishes as SavedItem[])
  .filter((item) => item.soldOut !== true)
  .map((item) => ({
    id: item.id || text(item.name).en,
    category: item.category ?? '',
    price: item.dailyPrice === true ? 0 : Number(item.price) || 0,
    image: item.image ?? '',
    name: text(item.name),
    description: text(item.description),
    ingredients: text(item.ingredients),
    topSeller: item.topSeller === true,
    dailyPrice: item.dailyPrice === true,
  }))
  .filter((item) => item.dailyPrice || item.price >= MIN_PRICE)

export const strings: Record<Lang, Record<StringKey, string>> = stringsJson

const listed: Category[] = (categoriesJson as Partial<Category>[]).map((category) => ({
  id: category.id || text(category.name).en,
  name: text(category.name),
}))

// A dish whose section was deleted in the admin form moves to "Other" instead of vanishing.
const known = new Set(listed.map((category) => category.id))
export const items: Item[] = dishes.map((item) => (known.has(item.category) ? item : { ...item, category: 'other' }))
const other: Category = { id: 'other', name: { ar: strings.ar.otherCategory, en: strings.en.otherCategory } }

// A section with nothing to show is left out of the menu and its tabs.
export const categories: Category[] = [...listed, other].filter((category) =>
  items.some((item) => item.category === category.id),
)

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

/** Left-to-right marks keep "450,000 L.L." in that order inside Arabic text. */
export const formatPrice = (value: number) => `\u200E${value.toLocaleString('en-US')} ${restaurant.currency}\u200E`

/** What a dish shows where its price goes: nothing at all for one priced by the day. */
export const priceText = (item: Item, qty = 1) => (item.dailyPrice ? '' : formatPrice(item.price * qty))

/** A sum that leaves out dishes priced by the day ends in a plus, not to pass for the whole amount. */
export const totalText = (sum: number, daily: boolean, lang: Lang) => {
  if (!daily) return formatPrice(sum)
  return sum === 0 ? strings[lang].toConfirm : `${formatPrice(sum)} +`
}
