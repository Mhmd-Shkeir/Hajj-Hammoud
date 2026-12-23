import { useState } from 'react'
import { CutleryIcon } from './icons'

interface PhotoProps {
  /** The uploaded picture, e.g. "photos-original/falafel.jpg". The site shows its light copies. */
  id: string
  alt: string
  /** Set for pictures on the first screen; everything else loads as it is scrolled to. */
  eager?: boolean
  /** "small" is the 420 px copy for grids and thumbnails; the default is the full photo. */
  small?: boolean
  className?: string
}

export function Photo({ id, alt, eager = false, small = false, className = '' }: PhotoProps) {
  const [failed, setFailed] = useState(false)
  const name = id.split('/').pop()?.replace(/\.[^.]*$/, '')
  const source = name ? `images/${name}${small ? '-sm' : ''}.webp` : ''

  return (
    <span className={`photo ${className}`}>
      {source && !failed ? (
        <img
          src={source}
          alt={alt}
          width={small ? 420 : 640}
          height={small ? 525 : 800}
          loading={eager ? 'eager' : 'lazy'}
          fetchPriority={eager ? 'high' : 'low'}
          decoding="async"
          onError={() => setFailed(true)}
        />
      ) : (
        <span className="photo-empty" role="img" aria-label={alt}>
          <CutleryIcon />
        </span>
      )}
    </span>
  )
}
