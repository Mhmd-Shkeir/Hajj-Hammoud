import menuJson from '../data/menu.json'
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

export const restaurant: Restaurant = restaurantJson
export const categories: Category[] = menuJson.categories
export const items: Item[] = menuJson.items
export const offers: Offer[] = menuJson.offers
export const strings: Record<Lang, Record<StringKey, string>> = stringsJson

const itemsById = new Map(items.map((item) => [item.id, item]))
export const findItem = (id: string) => itemsById.get(id)

/** Left-to-right marks keep "$5.00" from turning into "5.00$" inside Arabic text. */
export const formatPrice = (value: number) => `\u200E${restaurant.currency}${value.toFixed(2)}\u200E`
