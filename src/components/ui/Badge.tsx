import type { HTMLAttributes } from 'react'
import { cn } from '@/lib/cn'

export type BadgeTone = 'accent' | 'muted' | 'timer' | 'danger'

type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
  tone?: BadgeTone
}

const toneClassName: Record<BadgeTone, string> = {
  accent: 'bg-accent text-on-accent',
  muted: 'bg-surface-raised text-on-surface-muted',
  timer: 'bg-timer text-on-timer',
  danger: 'bg-danger-surface text-danger',
}

export function Badge({ tone = 'muted', className, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex h-7 items-center rounded-full px-3 text-label-md font-semibold whitespace-nowrap',
        toneClassName[tone],
        className,
      )}
      {...props}
    />
  )
}
