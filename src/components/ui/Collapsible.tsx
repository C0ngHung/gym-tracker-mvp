import { useId, useState, type ReactNode } from 'react'
import { cn } from '@/lib/cn'

type CollapsibleProps = {
  title: ReactNode
  defaultOpen?: boolean
  children: ReactNode
  className?: string
}

export function Collapsible({ title, defaultOpen = false, children, className }: CollapsibleProps) {
  const [open, setOpen] = useState(defaultOpen)
  const panelId = useId()

  return (
    <div className={className}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((current) => !current)}
        className="flex min-h-12 w-full items-center justify-between gap-2 text-left text-label-lg font-semibold text-on-surface"
      >
        <span>{title}</span>
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className={cn('size-5 shrink-0 text-on-surface-muted transition-transform', open && 'rotate-180')}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
      <div id={panelId} hidden={!open} className="pb-2 text-body-md text-on-surface">
        {children}
      </div>
    </div>
  )
}
