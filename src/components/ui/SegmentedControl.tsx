import { useRef, type KeyboardEvent } from 'react'
import { cn } from '@/lib/cn'

type SegmentedOption<T extends string> = {
  value: T
  label: string
}

type SegmentedControlProps<T extends string> = {
  label: string
  options: readonly SegmentedOption<T>[]
  /** `null` = nothing chosen yet (the first option stays reachable by Tab). */
  value: T | null
  onChange: (value: T) => void
  className?: string
}

export function SegmentedControl<T extends string>({
  label,
  options,
  value,
  onChange,
  className,
}: SegmentedControlProps<T>) {
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([])

  // Radiogroup keyboard model: arrows move selection, only the selected radio is tabbable.
  const handleKeyDown = (event: KeyboardEvent, index: number) => {
    const delta = event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1 : 0
    if (delta === 0) return
    event.preventDefault()
    const nextIndex = (index + delta + options.length) % options.length
    const next = options[nextIndex]
    if (next) {
      onChange(next.value)
      buttonRefs.current[nextIndex]?.focus()
    }
  }

  return (
    <div role="radiogroup" aria-label={label} className={cn('flex gap-1 rounded-lg bg-surface-raised p-1', className)}>
      {options.map((option, index) => {
        const selected = option.value === value
        return (
          <button
            key={option.value}
            ref={(node) => {
              buttonRefs.current[index] = node
            }}
            type="button"
            role="radio"
            aria-checked={selected}
            tabIndex={selected || (value === null && index === 0) ? 0 : -1}
            onClick={() => onChange(option.value)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            className={cn(
              'min-h-12 flex-1 rounded-md px-3 text-label-md font-semibold transition-colors',
              selected ? 'bg-accent text-on-accent' : 'text-on-surface-muted',
            )}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
