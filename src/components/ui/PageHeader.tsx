import type { ReactNode } from 'react'

type PageHeaderProps = {
  title: string
  subtitle?: string
  action?: ReactNode
}

export function PageHeader({ title, subtitle, action }: PageHeaderProps) {
  return (
    <header className="flex items-start justify-between gap-3 pt-4 pb-4">
      <div className="min-w-0">
        <h1 className="text-headline-lg font-bold">{title}</h1>
        {subtitle ? <p className="text-body-md text-on-surface-muted">{subtitle}</p> : null}
      </div>
      {action}
    </header>
  )
}
