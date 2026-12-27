import { useApp } from '../app/context'
import { cartCount, cartTotal, hasDailyPrice } from '../lib/cart'
import { totalText } from '../lib/data'
import { GoneNotice } from './GoneNotice'
import { BagIcon } from './icons'

export function CartBar({ onOpen, toast }: { onOpen: () => void; toast: string }) {
  const { lang, t, lines, restoreSent } = useApp()
  const count = cartCount(lines)

  return (
    <div className="cart-dock">
      <p className="toast" role="status">
        {toast}
      </p>
      <GoneNotice />
      {count > 0 && (
        <button type="button" className="cart-bar" onClick={onOpen}>
          <BagIcon />
          <span>
            {t('viewCart')} ({count})
          </span>
          <strong>{totalText(cartTotal(lines), hasDailyPrice(lines), lang)}</strong>
        </button>
      )}
      {restoreSent && (
        <button
          type="button"
          className="restore-bar"
          onClick={() => {
            restoreSent()
            onOpen()
          }}
        >
          {t('restoreOrder')}
        </button>
      )}
    </div>
  )
}
