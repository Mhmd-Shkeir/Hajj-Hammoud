import { useApp } from '../app/context'
import { priceText, restaurant } from '../lib/data'
import { CartBar } from '../shared/CartBar'
import { CartSheet } from '../shared/CartSheet'
import { Finder } from '../shared/Finder'
import { Footer } from '../shared/Footer'
import { HomeIcon, PlusIcon } from '../shared/icons'
import { ItemSheet } from '../shared/ItemSheet'
import { Logo } from '../shared/Logo'
import { Offers } from '../shared/Offers'
import { Photo } from '../shared/Photo'
import { TopSeller } from '../shared/TopSeller'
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

        <Finder
          category={menu.category}
          onCategory={menu.setCategory}
          query={menu.query}
          onQuery={menu.setQuery}
          hasTopSellers={menu.hasTopSellers}
        />

        {/* Tall enough while searching for the bar to reach the top, however few dishes match. */}
        <div className={menu.query ? 'results searching' : 'results'}>
          {/* Always on the page, so a screen reader hears the message arrive. */}
          <div className="no-results">
            <p role="status">{menu.sections.length === 0 ? t('noResults') : ''}</p>
            {menu.foundElsewhere && (
              <button type="button" className="button-quiet" onClick={() => menu.setCategory('all')}>
                {t('searchAll')}
              </button>
            )}
          </div>

          {menu.sections.map((section) => (
            <section key={section.id} className="menu-section">
              <h2>{section.name[lang]}</h2>
              <div className="grid">
                {section.items.map((item) => (
                  <article key={item.id} className={item.topSeller ? 'card is-top' : 'card'} data-item={item.id}>
                    <button type="button" className="card-open" onClick={() => menu.setOpenItem(item)}>
                      <Photo id={item.image} alt="" small />
                      <span className="card-text">
                        {item.topSeller && <TopSeller />}
                        <h3>{item.name[lang]}</h3>
                        <span className="ingredients">{item.ingredients[lang]}</span>
                        <span className="price">{priceText(item, lang)}</span>
                      </span>
                    </button>
                    <button
                      type="button"
                      className="add"
                      onClick={() => menu.quickAdd(item)}
                      aria-label={`${t('add')} ${item.name[lang]}`}
                    >
                      <PlusIcon />
                    </button>
                  </article>
                ))}
              </div>
            </section>
          ))}
        </div>

        <Footer />
      </main>

      <CartBar onOpen={() => menu.setCartOpen(true)} toast={menu.toast} />
      <ItemSheet item={menu.openItem} onClose={() => menu.setOpenItem(null)} onAdded={menu.announceAdded} />
      <CartSheet open={menu.cartOpen} onClose={() => menu.setCartOpen(false)} />
    </>
  )
}
