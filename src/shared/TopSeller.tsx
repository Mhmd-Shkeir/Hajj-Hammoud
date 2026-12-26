import { useApp } from '../app/context'
import { StarIcon } from './icons'

/** The star the printed menu puts beside a dish. */
export function TopSeller() {
  const { t } = useApp()
  return (
    <span className="top-seller">
      <StarIcon />
      {t('topSeller')}
    </span>
  )
}
