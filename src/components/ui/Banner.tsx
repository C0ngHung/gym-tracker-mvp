import type { HTMLAttributes } from 'react'
import { cn } from '@/lib/cn'

type BannerTone = 'danger' | 'neutral'

type BannerProps = HTMLAttributes<HTMLDivElement> & {
  tone?: BannerTone
}

const toneClassName: Record<BannerTone, string> = {
  danger: 'bg-danger-surface text-danger',
  neutral: 'bg-surface-raised text-on-surface',
}

/** Icon + text, never colour alone (DESIGN.md → Do's and Don'ts). */
export function Banner({ tone = 'danger', className, children, ...props }: BannerProps) {
  return (
    <div className={cn('flex items-start gap-3 rounded-md p-3 text-body-md', toneClassName[tone], className)} {...props}>
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="mt-0.5 size-5 shrink-0"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {tone === 'danger' ? (
          <path d="M12 3 2 20h20L12 3zM12 10v4M12 17h.01" />
        ) : (
          <path d="M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 16v-4M12 8h.01" />
        )}
      </svg>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  )
}
