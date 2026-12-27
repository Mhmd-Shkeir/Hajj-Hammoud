import { useApp } from '../app/context'
import { findItem, offers, priceText } from '../lib/data'
import { BagIcon, PlusIcon } from './icons'
import { Photo } from './Photo'

/** Nothing ordered yet: today's offers can be added from here, or go back to the menu. */
export function EmptyOrder({ onClose }: { onClose: () => void }) {
  const { lang, t, dispatch, restoreSent } = useApp()

  return (
    <div className="empty">
      <span className="empty-mark" aria-hidden="true">
        <BagIcon />
      </span>
      <h3>{t('emptyTitle')}</h3>
      <p>{t('emptyCart')}</p>

      {restoreSent && (
        <div className="empty-restore">
          <p>{t('notSent')}</p>
          <button
            type="button"
            className="button-quiet"
            onClick={(event) => {
              // This screen goes away with the order back: keep focus inside the sheet.
              event.currentTarget.closest('dialog')?.querySelector<HTMLElement>('.sheet-close')?.focus()
              restoreSent()
            }}
          >
            {t('restoreOrder')}
          </button>
        </div>
      )}

      {offers.length > 0 && (
        <section className="empty-offers">
          <h4>{t('emptyOffers')}</h4>
          <ul>
            {offers.slice(0, 3).map((offer) => {
              const item = findItem(offer.itemId)!
              return (
                <li key={offer.id}>
                  <Photo id={item.image} alt="" small />
                  <span className="empty-offer-text">
                    <strong>{offer.title[lang]}</strong>
                    <span className="price">{priceText(item)}</span>
                  </span>
                  <button
                    type="button"
                    className="add"
                    onClick={(event) => {
                      // This screen goes away once something is added: keep focus inside the sheet.
                      event.currentTarget.closest('dialog')?.querySelector<HTMLElement>('.sheet-close')?.focus()
                      dispatch({ type: 'add', itemId: item.id, qty: 1, note: '' })
                    }}
                    aria-label={`${t('add')} ${offer.title[lang]}`}
                  >
                    <PlusIcon />
                  </button>
                </li>
              )
            })}
          </ul>
        </section>
      )}

      <button type="button" className="button-quiet" onClick={onClose}>
        {t('backToMenu')}
      </button>
    </div>
  )
}
