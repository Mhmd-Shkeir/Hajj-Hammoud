import type { ReactNode } from 'react'
import { useApp } from '../app/context'
import { MinusIcon, PlusIcon } from './icons'

interface StepperProps {
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  label: string
  /** Shown in place of minus when the next tap removes the line. */
  removeIcon?: ReactNode
}

export function Stepper({ value, onChange, min = 0, max, label, removeIcon }: StepperProps) {
  const { t } = useApp()
  const removes = removeIcon !== undefined && value === 1
  return (
    <div className="stepper" role="group" aria-label={`${t('quantity')}: ${label}`}>
      <button
        type="button"
        onClick={() => onChange(value - 1)}
        disabled={value <= min}
        aria-label={t(removes ? 'remove' : 'decrease')}
      >
        {removes ? removeIcon : <MinusIcon />}
      </button>
      <output>{value}</output>
      <button
        type="button"
        onClick={() => onChange(value + 1)}
        disabled={max !== undefined && value >= max}
        aria-label={t('increase')}
      >
        <PlusIcon />
      </button>
    </div>
  )
}
