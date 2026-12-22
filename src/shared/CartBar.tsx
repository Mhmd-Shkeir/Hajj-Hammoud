import { useApp } from '../app/context'
import { cartCount, cartTotal } from '../lib/cart'
import { formatPrice } from '../lib/data'
import { BagIcon } from './icons'

export function CartBar({ onOpen, toast }: { onOpen: () => void; toast: string }) {
  const { t, lines } = useApp()
  const count = cartCount(lines)

  return (
    <div className="cart-dock">
      <p className="toast" role="status">
        {toast}
      </p>
      {count > 0 && (
        <button type="button" className="cart-bar" onClick={onOpen}>
          <BagIcon />
          <span>
            {t('viewCart')} ({count})
          </span>
          <strong>{formatPrice(cartTotal(lines))}</strong>
        </button>
      )}
    </div>
  )
}
