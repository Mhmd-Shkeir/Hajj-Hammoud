import type { ReactNode } from 'react'
import { useApp } from '../app/context'
import { restaurant } from '../lib/data'
import { whatsappUrl } from '../lib/order'
import { Brand, brandIcons } from './brand'
import { CutleryIcon, ForwardIcon, PinIcon } from './icons'
import { Photo } from './Photo'

interface Circle {
  id: string
  label: string
  href: string
  icon: ReactNode
  external: boolean
}

/** The page the QR code opens. Add an entry here for a fifth or sixth circle. */
export function Landing() {
  const { menuHref, lang, t, toggleLang } = useApp()

  const circles: Circle[] = [
    { id: 'menu', label: t('menu'), href: menuHref, icon: <CutleryIcon />, external: false },
    { id: 'whatsapp', label: t('whatsapp'), href: whatsappUrl(), icon: <Brand icon={brandIcons.whatsapp} />, external: true },
    { id: 'instagram', label: t('instagram'), href: restaurant.instagramUrl, icon: <Brand icon={brandIcons.instagram} />, external: true },
    { id: 'facebook', label: t('facebook'), href: restaurant.facebookUrl, icon: <Brand icon={brandIcons.facebook} />, external: true },
  ]

  return (
    <main className="landing">
      <div className="landing-top">
        <a className="quiet-link" href="#">
          {t('sampleChooser')}
        </a>
        <button type="button" className="lang-toggle" onClick={toggleLang} lang={lang === 'ar' ? 'en' : 'ar'}>
          {t('switchLanguage')}
        </button>
      </div>

      <header className="landing-head">
        <h1>{restaurant.name[lang]}</h1>
        <p>{restaurant.tagline[lang]}</p>
      </header>

      {/* Takes whatever height is left over, so it never pushes the buttons off the screen. */}
      <div className="landing-photo" aria-hidden="true">
        <Photo id="tawouk" alt="" eager />
      </div>

      <nav>
        <ul className="circles">
          {circles.map((circle) => (
            <li key={circle.id}>
              <a
                href={circle.href}
                className={`circle circle-${circle.id}`}
                {...(circle.external ? { target: '_blank', rel: 'noreferrer' } : {})}
              >
                <span className="circle-face">{circle.icon}</span>
                <span>{circle.label}</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <a className="map-link" href={restaurant.mapsUrl} target="_blank" rel="noreferrer">
        <span className="map-pin">
          <PinIcon />
        </span>
        <span className="map-text">
          {t('location')}
          <small>{restaurant.area[lang]}</small>
        </span>
        <ForwardIcon />
      </a>
    </main>
  )
}
