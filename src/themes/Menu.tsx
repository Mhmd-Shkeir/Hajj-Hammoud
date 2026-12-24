import { useApp } from '../app/context'
import { categories, formatPrice, restaurant } from '../lib/data'
import { CartBar } from '../shared/CartBar'
import { CartSheet } from '../shared/CartSheet'
import { Footer } from '../shared/Footer'
import { HomeIcon, PlusIcon } from '../shared/icons'
import { ItemSheet } from '../shared/ItemSheet'
import { Logo } from '../shared/Logo'
import { Offers } from '../shared/Offers'
import { Photo } from '../shared/Photo'
import { useMenu } from '../shared/useMenu'

/** The menu page. */
export function Menu() {
  const { homeHref, lang, t, toggleLang } = useApp()
  const menu = useMenu()

  return (
    <>
      <header className="menu-head">
        <div className="menu-head-inner">
          {/* The logo is drawn on black, so it only goes on the black bar. */}
          <span className="head-logo" aria-hidden="true">
            <Logo />
          </span>
          <div className="head-name">
            <h1>{restaurant.name[lang]}</h1>
            <p>{restaurant.tagline[lang]}</p>
          </div>
          <a className="icon-button" href={homeHref} aria-label={t('home')}>
            <HomeIcon />
          </a>
          <button type="button" className="lang-toggle" onClick={toggleLang} lang={lang === 'ar' ? 'en' : 'ar'}>
            {t('switchLanguage')}
          </button>
        </div>
      </header>

      <main className="menu">
        <Offers onOpen={menu.setOpenItem} />

        <nav className="categories" aria-label={t('categories')}>
          {[{ id: 'all', name: { ar: t('all'), en: t('all') } }, ...categories].map((entry) => (
            <button
              key={entry.id}
              type="button"
              aria-pressed={menu.category === entry.id}
              onClick={() => menu.setCategory(entry.id)}
            >
              {entry.name[lang]}
            </button>
          ))}
        </nav>

        {menu.sections.map((section) => (
          <section key={section.id} className="menu-section">
            <h2>{section.name[lang]}</h2>
            {/* Photo cards first, then short rows, each in its own grid so neither leaves holes. */}
            {[false, true].map((row) => {
              const group = section.items.filter((item) => (section.compact || !item.image) === row)
              if (group.length === 0) return null
              return (
                <div key={String(row)} className={row ? 'grid grid-list' : 'grid'}>
                  {group.map((item) => (
                    <article key={item.id} className={row ? 'card card-row' : 'card'} data-item={item.id}>
                      <button type="button" className="card-open" onClick={() => menu.setOpenItem(item)}>
                        {!row && <Photo id={item.image} alt="" small />}
                        <h3>{item.name[lang]}</h3>
                        <span className="ingredients">{item.ingredients[lang]}</span>
                      </button>
                      <div className="card-foot">
                        <span className="price">{formatPrice(item.price)}</span>
                        <button
                          type="button"
                          className="add"
                          onClick={() => menu.quickAdd(item)}
                          aria-label={`${t('add')} ${item.name[lang]}`}
                        >
                          <PlusIcon />
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )
            })}
          </section>
        ))}

        <Footer />
      </main>

      <CartBar onOpen={() => menu.setCartOpen(true)} toast={menu.toast} />
      <ItemSheet item={menu.openItem} onClose={() => menu.setOpenItem(null)} onAdded={menu.announceAdded} />
      <CartSheet open={menu.cartOpen} onClose={() => menu.setCartOpen(false)} />
    </>
  )
}
