import type { ButtonHTMLAttributes } from 'react'
import { cn } from '@/lib/cn'

export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant
  block?: boolean
}

const variantClassName: Record<ButtonVariant, string> = {
  // One primary action per screen; 56px tall for the thumb (DESIGN.md → Components).
  primary: 'h-14 bg-accent text-on-accent active:bg-accent-pressed',
  secondary: 'h-12 border border-border-strong bg-surface-raised text-on-surface',
  danger: 'h-12 border border-danger bg-danger-surface text-danger',
  ghost: 'h-12 text-on-surface-muted',
}

export function Button({ variant = 'secondary', block = false, className, type = 'button', ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-lg px-4 text-label-lg font-semibold transition-colors',
        'disabled:pointer-events-none disabled:opacity-40',
        variantClassName[variant],
        block && 'w-full',
        className,
      )}
      {...props}
    />
  )
}
