import type { HTMLAttributes } from 'react'
import { cn } from '@/lib/cn'

type CardProps = HTMLAttributes<HTMLDivElement> & {
  raised?: boolean
}

export function Card({ raised = false, className, ...props }: CardProps) {
  return (
    <div
      className={cn(
        'rounded-lg border border-border p-4 text-on-surface',
        raised ? 'bg-surface-raised' : 'bg-surface',
        className,
      )}
      {...props}
    />
  )
}
