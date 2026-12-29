import { useApp } from '../app/context'
import { restaurant } from '../lib/data'

/**
 * The restaurant's own logo, on its own black; "light" is the lettering alone, for a white background.
 * The picture carries the lettering, so its alt text is the name.
 */
export function Logo({ light = false }: { light?: boolean }) {
  const { lang } = useApp()
  return (
    <img
      className="logo-img"
      src={light ? 'images/logo-light.webp' : 'images/logo.webp'}
      alt={restaurant.name[lang]}
      width={640}
      height={436}
      fetchPriority="high"
    />
  )
}
