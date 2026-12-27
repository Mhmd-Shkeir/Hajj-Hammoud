import { useApp } from '../app/context'
import { dishName } from '../lib/data'
import { CloseIcon } from './icons'

/** A dish in a saved order can be sold out by the next visit: it is named, not dropped in silence. */
export function GoneNotice() {
  const { lang, t, gone, dismissGone } = useApp()
  if (gone.length === 0) return null
  // A dish deleted outright has no name left to show.
  const names = gone.flatMap((id) => dishName(id)?.[lang] ?? [])

  return (
    <div className="gone-notice" role="status">
      <p>
        {t('removedGone')}
        {names.length > 0 && <strong>{names.join(lang === 'ar' ? '، ' : ', ')}</strong>}
      </p>
      <button type="button" className="icon-button" onClick={dismissGone} aria-label={t('close')}>
        <CloseIcon />
      </button>
    </div>
  )
}
