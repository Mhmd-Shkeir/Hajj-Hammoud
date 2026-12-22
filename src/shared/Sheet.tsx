import { useEffect, useRef, type ReactNode } from 'react'
import { useApp } from '../app/context'
import { CloseIcon } from './icons'

interface SheetProps {
  open: boolean
  onClose: () => void
  label: string
  className?: string
  children: ReactNode
}

/** A native dialog: a bottom sheet on phones, a centred panel on wider screens. */
export function Sheet({ open, onClose, label, className = '', children }: SheetProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const { t } = useApp()

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      className={`sheet ${className}`}
      aria-label={label}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === ref.current) onClose()
      }}
    >
      <div className="sheet-body">
        <button type="button" className="icon-button sheet-close" onClick={onClose} aria-label={t('close')}>
          <CloseIcon />
        </button>
        {children}
      </div>
    </dialog>
  )
}
