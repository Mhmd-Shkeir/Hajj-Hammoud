import { useState } from 'react'
import { useApp } from '../app/context'
import { MAX_QTY } from '../lib/cart'
import { priceText, type Item } from '../lib/data'
import { Photo } from './Photo'
import { Sheet } from './Sheet'
import { Stepper } from './Stepper'
import { TopSeller } from './TopSeller'

interface ItemSheetProps {
  item: Item | null
  onClose: () => void
  onAdded: () => void
}

export function ItemSheet({ item, onClose, onAdded }: ItemSheetProps) {
  const { lang } = useApp()
  return (
    <Sheet open={item !== null} onClose={onClose} label={item?.name[lang] ?? ''} className="item-sheet">
      {/* Keyed so quantity and note start fresh for every item. */}
      {item && <ItemDetail key={item.id} item={item} onClose={onClose} onAdded={onAdded} />}
    </Sheet>
  )
}

function ItemDetail({ item, onClose, onAdded }: { item: Item; onClose: () => void; onAdded: () => void }) {
  const { lang, t, lines, dispatch } = useApp()
  const [qty, setQty] = useState(1)
  const [note, setNote] = useState('')
  // What is added joins the cart line with the same note, so only the room left there is offered.
  const inCart = lines.find((line) => line.itemId === item.id && line.note.trim() === note.trim())?.qty ?? 0
  const max = Math.max(1, MAX_QTY - inCart)
  const count = Math.min(qty, max)

  return (
    <form
      className={item.image ? 'item-detail' : 'item-detail no-photo'}
      onSubmit={(event) => {
        event.preventDefault()
        dispatch({ type: 'add', itemId: item.id, qty: count, note })
        onClose()
        onAdded()
      }}
    >
      {item.image && <Photo id={item.image} alt={item.name[lang]} eager className="item-photo" />}

      <div className={item.topSeller ? 'item-card is-top' : 'item-card'}>
        {item.topSeller && <TopSeller />}
        <div className="item-heading">
          <h2>{item.name[lang]}</h2>
          <strong className="price">{priceText(item)}</strong>
        </div>
        {item.description[lang] && <p>{item.description[lang]}</p>}
        {item.ingredients[lang] && (
          <p className="ingredients">
            <b>{t('ingredients')}:</b> {item.ingredients[lang]}
          </p>
        )}
      </div>

      <label className="field">
        <span>{t('note')}</span>
        <textarea
          rows={2}
          maxLength={200}
          value={note}
          placeholder={t('notePlaceholder')}
          onChange={(event) => setNote(event.target.value)}
        />
      </label>

      <div className="item-actions">
        <Stepper value={count} onChange={setQty} min={1} max={max} label={item.name[lang]} />
        <button type="submit" className="button-primary" disabled={inCart >= MAX_QTY}>
          <span>{t('addToCart')}</span>
          {!item.dailyPrice && <span>{priceText(item, count)}</span>}
        </button>
      </div>
    </form>
  )
}
