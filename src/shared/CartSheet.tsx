import { useState } from 'react'
import { useApp } from '../app/context'
import { cartTotal } from '../lib/cart'
import { findItem, formatPrice } from '../lib/data'
import type { OrderDetails } from '../lib/order'
import { Checkout } from './Checkout'
import { BackIcon, TrashIcon } from './icons'
import { Photo } from './Photo'
import { Sheet } from './Sheet'
import { Stepper } from './Stepper'

const emptyOrder: OrderDetails = { name: '', type: 'pickup', payment: 'cash', address: '', coords: null }

export function CartSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { lang, t, lines, dispatch } = useApp()
  const [step, setStep] = useState<'cart' | 'checkout'>('cart')
  const [order, setOrder] = useState<OrderDetails>(emptyOrder)
  // Note fields stay closed until asked for, so the cart stays short.
  const [noting, setNoting] = useState<string[]>([])
  const empty = lines.length === 0
  const checkout = step === 'checkout' && !empty
  const title = checkout ? t('checkout') : t('cart')

  const close = () => {
    setStep('cart')
    onClose()
  }

  return (
    <Sheet open={open} onClose={close} label={title} className="cart-sheet">
      <header className="sheet-header">
        {checkout && (
          <button type="button" className="icon-button" onClick={() => setStep('cart')} aria-label={t('backToCart')}>
            <BackIcon />
          </button>
        )}
        <h2>{title}</h2>
      </header>

      {checkout ? (
        <Checkout order={order} onChange={setOrder} />
      ) : empty ? (
        <div className="empty">
          <p>{t('emptyCart')}</p>
          <button type="button" className="button-primary" onClick={close}>
            {t('backToMenu')}
          </button>
        </div>
      ) : (
        <>
          <ul className="cart-lines">
            {lines.map((line) => {
              const item = findItem(line.itemId)!
              const noteOpen = line.note !== '' || noting.includes(line.key)
              return (
                <li key={line.key}>
                  <Photo id={item.image} alt="" small />
                  <div className="cart-line-main">
                    <div className="cart-line-top">
                      <h3>{item.name[lang]}</h3>
                      <span className="price">{formatPrice(item.price * line.qty)}</span>
                    </div>
                    <Stepper
                      value={line.qty}
                      label={item.name[lang]}
                      removeIcon={<TrashIcon />}
                      onChange={(qty) => dispatch({ type: 'qty', key: line.key, qty })}
                    />
                  </div>
                  {noteOpen && (
                    <label className="field cart-note">
                      <span className="visually-hidden">{t('note')}</span>
                      <input
                        type="text"
                        maxLength={200}
                        autoFocus={noting.includes(line.key)}
                        value={line.note}
                        placeholder={t('notePlaceholder')}
                        onChange={(event) => {
                          // Stays open while being typed in, even when emptied.
                          if (!noting.includes(line.key)) setNoting([...noting, line.key])
                          dispatch({ type: 'note', key: line.key, note: event.target.value })
                        }}
                      />
                    </label>
                  )}
                  {(!noteOpen || line.qty > 1) && (
                    <div className="cart-extra">
                      {!noteOpen && (
                        <button type="button" className="button-text" onClick={() => setNoting([...noting, line.key])}>
                          {t('addNote')}
                        </button>
                      )}
                      {line.qty > 1 && (
                        <button
                          type="button"
                          className="button-text split"
                          onClick={() => dispatch({ type: 'split', key: line.key })}
                        >
                          {t('splitOne')}
                        </button>
                      )}
                    </div>
                  )}
                </li>
              )
            })}
          </ul>

          <button type="button" className="button-text clear" onClick={() => dispatch({ type: 'clear' })}>
            {t('clearCart')}
          </button>

          <div className="cart-foot">
            <div className="total-row">
              <span>{t('total')}</span>
              <strong>{formatPrice(cartTotal(lines))}</strong>
            </div>
            <button type="button" className="button-primary cart-next" onClick={() => setStep('checkout')}>
              {t('toCheckout')}
            </button>
          </div>
        </>
      )}
    </Sheet>
  )
}
