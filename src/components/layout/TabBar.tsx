import type { ComponentType, SVGProps } from 'react'
import { NavLink } from 'react-router'
import { CalendarIcon, ChartIcon, ScaleIcon, SettingsIcon } from '@/components/ui/icons'
import { cn } from '@/lib/cn'

type Tab = {
  to: string
  label: string
  Icon: ComponentType<SVGProps<SVGSVGElement>>
}

const tabs: readonly Tab[] = [
  { to: '/', label: 'Hôm nay', Icon: CalendarIcon },
  { to: '/body', label: 'Cân nặng', Icon: ScaleIcon },
  { to: '/review', label: 'Đánh giá', Icon: ChartIcon },
  { to: '/settings', label: 'Cài đặt', Icon: SettingsIcon },
]

export function TabBar() {
  return (
    <nav
      aria-label="Điều hướng chính"
      className="fixed inset-x-0 bottom-0 z-10 border-t border-border bg-surface pb-[env(safe-area-inset-bottom)]"
    >
      <ul className="mx-auto flex h-16 max-w-5xl">
        {tabs.map(({ to, label, Icon }) => (
          <li key={to} className="flex-1">
            <NavLink
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                cn(
                  'flex h-full flex-col items-center justify-center gap-1 text-label-sm font-semibold',
                  isActive ? 'text-accent' : 'text-on-surface-muted',
                )
              }
            >
              <Icon className="size-6" />
              {label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
