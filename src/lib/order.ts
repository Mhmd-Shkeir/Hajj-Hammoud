import { cartTotal, hasDailyPrice, type CartLine } from './cart'
import { findItem, formatPrice, priceText, restaurant, totalText } from './data'

export type OrderType = 'pickup' | 'delivery'
export type Payment = 'cash' | 'whish'

export interface Coords {
  lat: number
  lng: number
}

export interface OrderDetails {
  name: string
  type: OrderType
  payment: Payment
  address: string
  coords: Coords | null
}

export const mapLink = ({ lat, lng }: Coords) =>
  `https://www.google.com/maps?q=${lat.toFixed(6)},${lng.toFixed(6)}`

/** A right-to-left mark at the start of a line keeps WhatsApp from flipping mixed lines. */
const RLM = '\u200F'

/** The restaurant reads the order in Arabic; item names carry Arabic first, then English. */
export function buildOrderMessage(lines: CartLine[], order: OrderDetails): string {
  const delivery = order.type === 'delivery'
  const out: string[] = [
    'طلب جديد',
    '',
    `الاسم: ${order.name.trim()}`,
    `نوع الطلب: ${delivery ? 'توصيل' : 'استلام من المطعم'}`,
    '',
  ]

  lines.forEach((line, index) => {
    const item = findItem(line.itemId)
    if (!item) return
    out.push(`${index + 1}. ${item.name.ar} | ${item.name.en}`)
    out.push(`الكمية: ${line.qty}`)
    if (line.note.trim()) out.push(`ملاحظات: ${line.note.trim()}`)
    out.push(`السعر: ${item.dailyPrice ? 'حسب اليوم' : priceText(item, 'ar', line.qty)}`, '')
  })

  const fee = delivery ? restaurant.deliveryFee : null
  if (fee !== null) out.push(`رسوم التوصيل: ${formatPrice(fee)}`)
  const daily = hasDailyPrice(lines)
  out.push(`المجموع: ${totalText(cartTotal(lines) + (fee ?? 0), daily, 'ar')}`)
  if (daily) out.push('أصناف «السعر حسب اليوم» غير محسوبة، يحدد المطعم سعرها')
  if (delivery && fee === null) out.push('رسوم التوصيل: يحددها المطعم')

  if (order.payment === 'whish') {
    // The number goes with the message: the site's copy of it leaves with the order.
    out.push('طريقة الدفع: Whish Money', `رقم Whish: ${restaurant.whishNumber}`, 'الدفع: بانتظار التأكيد')
  } else {
    out.push(`طريقة الدفع: ${delivery ? 'نقداً عند التوصيل' : 'نقداً عند الاستلام'}`)
  }

  if (delivery) {
    out.push('', `العنوان: ${order.address.trim()}`)
    if (order.coords) out.push(`الموقع: ${mapLink(order.coords)}`)
  }

  return out.map((text) => (text ? RLM + text : '')).join('\n')
}

export const whatsappUrl = (message?: string) =>
  `https://wa.me/${restaurant.whatsappNumber}` +
  (message ? `?text=${encodeURIComponent(message)}` : '')
