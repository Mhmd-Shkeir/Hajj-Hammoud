import { useRef, useState } from 'react'
import { useApp } from '../app/context'
import { findItem, formatPrice, offers, type Item } from '../lib/data'
import { Photo } from './Photo'

/** A swipeable strip. It never moves on its own. */
export function Offers({ onOpen }: { onOpen: (item: Item) => void }) {
  const { lang, t } = useApp()
  const track = useRef<HTMLUListElement>(null)
  const [current, setCurrent] = useState(0)

  const slides = () => Array.from(track.current?.children ?? []) as HTMLElement[]

  const onScroll = () => {
    const box = track.current!.getBoundingClientRect()
    const middle = box.left + box.width / 2
    const distances = slides().map((slide) => {
      const rect = slide.getBoundingClientRect()
      return Math.abs(rect.left + rect.width / 2 - middle)
    })
    setCurrent(distances.indexOf(Math.min(...distances)))
  }

  const show = (index: number) =>
    slides()[index]?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' })

  if (offers.length === 0) return null

  return (
    <section className="offers" aria-label={t('offers')}>
      <h2>{t('offers')}</h2>
      <ul ref={track} onScroll={onScroll}>
        {offers.map((offer) => {
          const item = findItem(offer.itemId)!
          return (
            <li key={offer.id}>
              <button type="button" onClick={() => onOpen(item)}>
                {item.image && <Photo id={item.image} alt={item.name[lang]} eager={offer === offers[0]} />}
                <span className="offer-text">
                  <strong>{offer.title[lang]}</strong>
                  <span>{offer.text[lang]}</span>
                  <b>{formatPrice(item.price)}</b>
                </span>
              </button>
            </li>
          )
        })}
      </ul>
      <div className="dots">
        {offers.map((offer, index) => (
          <button
            key={offer.id}
            type="button"
            aria-label={`${t('offer')} ${index + 1}`}
            aria-current={index === current}
            onClick={() => show(index)}
          />
        ))}
      </div>
    </section>
  )
}
