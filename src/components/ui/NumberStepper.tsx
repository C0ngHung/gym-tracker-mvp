import { useId, useState } from 'react'
import { cn } from '@/lib/cn'
import { clamp, formatDecimal, parseDecimal, roundTo } from '@/lib/number'
import { useHoldRepeat } from './useHoldRepeat'

type NumberStepperProps = {
  label: string
  value: number | null
  onChange: (value: number | null) => void
  step: number
  min?: number
  max?: number
  unit?: string
  inputMode?: 'decimal' | 'numeric'
  /** Value came from the previous session and has not been confirmed yet. */
  prefilled?: boolean
  className?: string
}

type StepButtonProps = {
  direction: 1 | -1
  label: string
  disabled: boolean
  onStep: (direction: 1 | -1) => void
}

function StepButton({ direction, label, disabled, onStep }: StepButtonProps) {
  const holdHandlers = useHoldRepeat(() => onStep(direction))
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      {...holdHandlers}
      // Keyboard activation has no pointer events; detail === 0 distinguishes it from a pointer click.
      onClick={(event) => {
        if (event.detail === 0) onStep(direction)
      }}
      className="flex size-12 shrink-0 touch-manipulation items-center justify-center rounded-md border border-border-strong bg-surface-raised text-headline-md font-semibold text-on-surface select-none disabled:opacity-40"
    >
      {direction === 1 ? '+' : '−'}
    </button>
  )
}

export function NumberStepper({
  label,
  value,
  onChange,
  step,
  min = 0,
  max = 1000,
  unit,
  inputMode = 'decimal',
  prefilled = false,
  className,
}: NumberStepperProps) {
  const inputId = useId()
  // While typing, keep the raw text so "12." and "" are not rewritten under the cursor.
  const [draft, setDraft] = useState<string | null>(null)
  const shown = draft ?? (value === null ? '' : formatDecimal(value))

  const stepBy = (direction: 1 | -1) => {
    const next = clamp(roundTo((value ?? 0) + direction * step), min, max)
    setDraft(null)
    onChange(next)
  }

  const handleInput = (raw: string) => {
    setDraft(raw)
    const parsed = parseDecimal(raw)
    onChange(parsed === null ? null : clamp(parsed, min, max))
  }

  return (
    <div className={cn('flex flex-col gap-1', className)}>
      <label htmlFor={inputId} className="text-label-sm font-semibold text-on-surface-muted">
        {label}
        {unit ? ` (${unit})` : ''}
      </label>
      <div className="flex items-center gap-1">
        <StepButton
          direction={-1}
          label={`Giảm ${label}`}
          disabled={value !== null && value <= min}
          onStep={stepBy}
        />
        <input
          id={inputId}
          type="text"
          inputMode={inputMode}
          autoComplete="off"
          value={shown}
          onChange={(event) => handleInput(event.target.value)}
          onBlur={() => setDraft(null)}
          onFocus={(event) => event.target.select()}
          className={cn(
            'h-14 min-w-0 flex-1 rounded-md border border-border-strong bg-surface-raised text-center text-numeric-lg font-bold tabular-nums',
            prefilled ? 'text-on-surface-muted' : 'text-on-surface',
          )}
        />
        <StepButton
          direction={1}
          label={`Tăng ${label}`}
          disabled={value !== null && value >= max}
          onStep={stepBy}
        />
      </div>
    </div>
  )
}
