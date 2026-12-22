import { siFacebook, siInstagram, siWhatsapp } from 'simple-icons'

export const brandIcons = { whatsapp: siWhatsapp, instagram: siInstagram, facebook: siFacebook }

/** A brand's own icon. By default in its own colours; `mono` draws it in the surrounding text colour. */
export function Brand({ icon, mono = false }: { icon: { path: string; hex: string }; mono?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill={mono ? 'currentColor' : `#${icon.hex}`} aria-hidden="true">
      <path d={icon.path} />
    </svg>
  )
}
