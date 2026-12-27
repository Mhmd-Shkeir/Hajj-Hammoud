import { useState } from 'react'
import { useApp } from '../app/context'
import { cartTotal, hasDailyPrice, MAX_QTY } from '../lib/cart'
import { findItem, priceText, totalText } from '../lib/data'
import type { OrderDetails } from '../lib/order'
import { Checkout } from './Checkout'
import { EmptyOrder } from './EmptyOrder'
import { GoneNotice } from './GoneNotice'
import { BackIcon, TrashIcon } from './icons'
import { Photo } from './Photo'
import { Sheet } from './Sheet'
import { Stepper } from './Stepper'

const emptyOrder: OrderDetails = { name: '', type: 'pickup', payment: 'cash', address: '', coords: null }

export function CartSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { lang, t, lines, dispatch, markSent } = useApp()
  const [step, setStep] = useState<'cart' | 'checkout'>('cart')
  const [order, setOrder] = useState<OrderDetails>(emptyOrder)
  // Cancelling asks first: one stray tap must not lose the whole order. The question is about
  // the order as it stands, so any change to it drops the question.
  const [asked, setAsked] = useState<typeof lines | null>(null)
  const confirming = asked === lines
  const empty = lines.length === 0
  const checkout = step === 'checkout' && !empty
  const title = checkout ? t('checkout') : t('cart')

  const close = () => {
    setStep('cart')
    setAsked(null)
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

      <GoneNotice />

      {checkout ? (
        <Checkout
          order={order}
          onChange={setOrder}
          onSent={() => {
            markSent()
            setStep('cart')
          }}
        />
      ) : empty ? (
        // Only while the sheet is open, so its pictures are not fetched behind a closed one.
        open && <EmptyOrder onClose={close} />
      ) : (
        <>
          <ul className="cart-lines">
            {lines.map((line) => {
              const item = findItem(line.itemId)!
              return (
                <li key={line.key}>
                  <Photo id={item.image} alt="" small />
                  <div className="cart-line-main">
                    <div className="cart-line-top">
                      <h3>{item.name[lang]}</h3>
                      <span className="price">{priceText(item, line.qty)}</span>
                    </div>
                    <Stepper
                      value={line.qty}
                      max={MAX_QTY}
                      label={item.name[lang]}
                      removeIcon={<TrashIcon />}
                      onChange={(qty) => dispatch({ type: 'qty', key: line.key, qty })}
                    />
                  </div>
                  <label className="field cart-note">
                    <span>{t('note')}</span>
                    <input
                      type="text"
                      maxLength={200}
                      value={line.note}
                      placeholder={t('notePlaceholder')}
                      onChange={(event) => dispatch({ type: 'note', key: line.key, note: event.target.value })}
                    />
                  </label>
                  {line.qty > 1 && (
                    <div className="cart-extra">
                      <button
                        type="button"
                        className="button-text split"
                        onClick={() => dispatch({ type: 'split', key: line.key })}
                      >
                        {t('splitOne')}
                      </button>
                    </div>
                  )}
                </li>
              )
            })}
          </ul>

          {confirming ? (
            <div className="clear-ask" role="group" aria-labelledby="clear-ask">
              <p id="clear-ask">{t('clearAsk')}</p>
              <button type="button" className="button-quiet" autoFocus onClick={() => setAsked(null)}>
                {t('clearNo')}
              </button>
              <button
                type="button"
                className="button-primary clear-yes"
                onClick={() => dispatch({ type: 'clear' })}
              >
                {t('clearYes')}
              </button>
            </div>
          ) : (
            <button type="button" className="button-text clear" onClick={() => setAsked(lines)}>
              {t('clearCart')}
            </button>
          )}

          <div className="cart-foot">
            <div className="total-row">
              <span>{t('total')}</span>
              <strong>{totalText(cartTotal(lines), hasDailyPrice(lines), lang)}</strong>
            </div>
            {hasDailyPrice(lines) && <p className="hint">{t('dailyNote')}</p>}
            <button
              type="button"
              className="button-primary cart-next"
              onClick={() => {
                setAsked(null)
                setStep('checkout')
              }}
            >
              {t('toCheckout')}
            </button>
          </div>
        </>
      )}
    </Sheet>
  )
}
