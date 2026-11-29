import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

type CheckboxRowProps = {
  checked: boolean
  onChange: (checked: boolean) => void
  children: ReactNode
  className?: string
}

/** Large (≥ 56px) accessible checkbox: a button with role="checkbox", so the whole row is the target. */
export function CheckboxRow({ checked, onChange, children, className }: CheckboxRowProps) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={cn('flex min-h-14 w-full items-center gap-3 text-left', className)}
    >
      <span
        aria-hidden="true"
        className={cn(
          'flex size-8 shrink-0 items-center justify-center rounded-sm border-2 text-label-lg font-bold',
          checked ? 'border-accent bg-accent text-on-accent' : 'border-border-strong text-transparent',
        )}
      >
        ✓
      </span>
      <span className="min-w-0 text-label-lg font-semibold">{children}</span>
    </button>
  )
}
