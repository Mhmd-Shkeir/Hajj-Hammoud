import { useApp } from '../app/context'
import { restaurant } from '../lib/data'

/**
 * The restaurant's own logo, redrawn as curves so it is sharp at any size. It has no background, and
 * its gold is deep enough for white as well as black. Its alt text is the restaurant's name.
 */
export function Logo() {
  const { lang } = useApp()
  return (
    <img
      className="logo-img"
      src="images/logo.svg"
      alt={restaurant.name[lang]}
      width={832}
      height={522}
      fetchPriority="high"
    />
  )
}
