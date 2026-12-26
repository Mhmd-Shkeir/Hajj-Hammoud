import { useRef, useState } from 'react'
import { useApp } from '../app/context'
import { cartTotal, hasDailyPrice } from '../lib/cart'
import { restaurant, totalText } from '../lib/data'
import { buildOrderMessage, mapLink, whatsappUrl, type OrderDetails } from '../lib/order'
import { PinIcon } from './icons'

interface CheckoutProps {
  order: OrderDetails
  onChange: (order: OrderDetails) => void
  /** The order has gone to WhatsApp. */
  onSent: () => void
}

type LocationState = 'idle' | 'locating' | 'denied'

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    // The clipboard API needs HTTPS; this older path still works on a local network.
    const area = document.createElement('textarea')
    area.value = text
    ;(document.querySelector('dialog[open]') ?? document.body).append(area)
    area.select()
    const ok = document.execCommand('copy')
    area.remove()
    return ok
  }
}

export function Checkout({ order, onChange, onSent }: CheckoutProps) {
  const { lang, t, lines } = useApp()
  const [location, setLocation] = useState<LocationState>('idle')
  const [copied, setCopied] = useState(false)
  const [tried, setTried] = useState(false)
  const nameRef = useRef<HTMLInputElement>(null)
  const addressRef = useRef<HTMLTextAreaElement>(null)
  // The location answer can arrive after the customer has typed more.
  const latest = useRef(order)
  latest.current = order

  const delivery = order.type === 'delivery'
  const set = (patch: Partial<OrderDetails>) => onChange({ ...latest.current, ...patch })
  const nameMissing = order.name.trim() === ''
  const addressMissing = delivery && order.address.trim() === ''
  const total = cartTotal(lines) + (delivery ? (restaurant.deliveryFee ?? 0) : 0)
  const daily = hasDailyPrice(lines)
  // Nothing is transferred before the restaurant has said what the order comes to.
  const whishSteps = daily
    ? 'whishStepsConfirm'
    : delivery && restaurant.deliveryFee === null
      ? 'whishStepsDelivery'
      : 'whishSteps'

  const locate = () => {
    if (!navigator.geolocation) return setLocation('denied')
    setLocation('locating')
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        set({ coords: { lat: coords.latitude, lng: coords.longitude } })
        setLocation('idle')
      },
      () => setLocation('denied'),
      { enableHighAccuracy: true, timeout: 15000 },
    )
  }

  return (
    <div className="checkout">
      <label className="field">
        <span>{t('yourName')}</span>
        <input
          ref={nameRef}
          type="text"
          autoComplete="name"
          maxLength={60}
          value={order.name}
          aria-invalid={tried && nameMissing}
          onChange={(event) => set({ name: event.target.value })}
        />
        {tried && nameMissing && <em role="alert">{t('needName')}</em>}
      </label>

      <fieldset className="choices">
        <legend>{t('orderType')}</legend>
        {(['pickup', 'delivery'] as const).map((type) => (
          <label key={type}>
            <input type="radio" name="order-type" checked={order.type === type} onChange={() => set({ type })} />
            <span>{t(type)}</span>
          </label>
        ))}
      </fieldset>

      {delivery && (
        <>
          <label className="field">
            <span>{t('address')}</span>
            <textarea
              ref={addressRef}
              rows={2}
              maxLength={240}
              autoComplete="street-address"
              placeholder={t('addressPlaceholder')}
              value={order.address}
              aria-invalid={tried && addressMissing}
              onChange={(event) => set({ address: event.target.value })}
            />
            {tried && addressMissing && <em role="alert">{t('needAddress')}</em>}
          </label>

          <div className="location" aria-live="polite">
            {order.coords ? (
              <>
                <p>{t('locationAdded')}</p>
                <a href={mapLink(order.coords)} target="_blank" rel="noreferrer">
                  {t('checkLocation')}
                </a>
                <button type="button" className="button-text" onClick={() => set({ coords: null })}>
                  {t('removeLocation')}
                </button>
              </>
            ) : (
              <button type="button" className="button-quiet" onClick={locate} disabled={location === 'locating'}>
                <PinIcon />
                <span>{location === 'locating' ? t('locating') : t('shareLocation')}</span>
              </button>
            )}
            {location === 'denied' && !order.coords && <em role="alert">{t('locationDenied')}</em>}
          </div>
        </>
      )}

      <fieldset className="choices">
        <legend>{t('payment')}</legend>
        <label>
          <input type="radio" name="payment" checked={order.payment === 'cash'} onChange={() => set({ payment: 'cash' })} />
          <span>{delivery ? t('cashDelivery') : t('cashPickup')}</span>
        </label>
        <label>
          <input type="radio" name="payment" checked={order.payment === 'whish'} onChange={() => set({ payment: 'whish' })} />
          <span>{t('whish')}</span>
        </label>
      </fieldset>

      {order.payment === 'whish' && (
        <div className="whish">
          <p>{t(whishSteps)}</p>
          <p className="whish-number" dir="ltr">
            {restaurant.whishNumber}
          </p>
          <button
            type="button"
            className="button-quiet"
            onClick={async () => {
              // Digits only, so it pastes straight into the Whish app.
              if (!(await copyText(restaurant.whishNumber.replace(/\s/g, '')))) return
              setCopied(true)
              setTimeout(() => setCopied(false), 2500)
            }}
          >
            <span aria-live="polite">{copied ? t('copied') : t('copy')}</span>
          </button>
        </div>
      )}

      {daily && <p className="hint">{t('dailyNote')}</p>}
      {delivery && restaurant.deliveryFee === null && <p className="hint">{t('deliveryExtra')}</p>}

      {/* The total and the send button stay in reach however long the form grows. */}
      <div className="cart-foot checkout-foot">
        <div className="total-row">
          <span>{t('total')}</span>
          <strong>{totalText(total, daily, lang)}</strong>
        </div>
        <a
          className="button-primary send"
          href={whatsappUrl(buildOrderMessage(lines, order))}
          target="_blank"
          rel="noreferrer"
          onClick={(event) => {
            // Once WhatsApp has the order it leaves this one. Not before the link has opened: it
            // reads the order from the cart, and it goes away with the last line. With no
            // connection nothing can reach WhatsApp, so the order stays.
            if (!nameMissing && !addressMissing) return void (navigator.onLine && setTimeout(onSent))
            event.preventDefault()
            setTried(true)
            ;(nameMissing ? nameRef : addressRef).current?.focus()
          }}
        >
          {t('send')}
        </a>
        <p className="hint">{t('sendHint')}</p>
      </div>
    </div>
  )
}
