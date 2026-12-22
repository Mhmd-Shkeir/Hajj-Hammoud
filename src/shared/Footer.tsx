import { useApp } from '../app/context'
import { restaurant } from '../lib/data'
import { whatsappUrl } from '../lib/order'
import { Brand, brandIcons } from './brand'
import { PinIcon } from './icons'

/** Centred and stacked: who we are, where to find us, then the language. */
export function Footer() {
  const { lang, setLang, t } = useApp()
  const links = [
    { id: 'instagram', label: t('instagram'), href: restaurant.instagramUrl },
    { id: 'facebook', label: t('facebook'), href: restaurant.facebookUrl },
    { id: 'whatsapp', label: t('whatsapp'), href: whatsappUrl() },
  ] as const

  return (
    <footer className="site-footer">
      <p className="footer-name">{restaurant.name[lang]}</p>

      <div className="footer-follow">
        <span className="visually-hidden">{t('follow')}</span>
        {links.map((link) => (
          <a key={link.id} href={link.href} target="_blank" rel="noreferrer" aria-label={link.label}>
            <Brand icon={brandIcons[link.id]} mono />
          </a>
        ))}
      </div>

      <a className="footer-place" href={restaurant.mapsUrl} target="_blank" rel="noreferrer">
        <PinIcon />
        {restaurant.area[lang]}
      </a>

      <div className="footer-lang" role="group" aria-label={t('language')}>
        <button type="button" lang="ar" aria-pressed={lang === 'ar'} onClick={() => setLang('ar')}>
          عربي
        </button>
        <button type="button" lang="en" aria-pressed={lang === 'en'} onClick={() => setLang('en')}>
          English
        </button>
      </div>
    </footer>
  )
}
