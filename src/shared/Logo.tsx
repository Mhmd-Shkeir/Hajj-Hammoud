import { useApp } from '../app/context'
import { restaurant } from '../lib/data'

/** The restaurant's own logo, on its own black. The picture carries the lettering, so its alt text is the name. */
export function Logo({ className = '' }: { className?: string }) {
  const { lang } = useApp()
  return (
    <img
      className={`logo-img ${className}`}
      src="images/logo.webp"
      alt={restaurant.name[lang]}
      width={640}
      height={436}
      fetchPriority="high"
    />
  )
}
