import { cn } from '@/lib/cn'

export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost'

const variantClassName: Record<ButtonVariant, string> = {
  // One primary action per screen; 56px tall for the thumb (DESIGN.md → Components).
  primary: 'h-14 bg-accent text-on-accent hover:bg-accent-pressed active:bg-accent-pressed',
  secondary: 'h-12 border border-border-strong bg-surface-raised text-on-surface hover:border-on-surface-muted',
  danger: 'h-12 border border-danger bg-danger-surface text-danger hover:bg-surface-raised',
  ghost: 'h-12 text-on-surface-muted hover:text-on-surface',
}

/** Shared by <Button> and by links that must look like buttons (navigation uses <a>, not onClick). */
export function buttonClassName(variant: ButtonVariant = 'secondary', block = false, className?: string): string {
  return cn(
    'inline-flex items-center justify-center gap-2 rounded-lg px-4 text-label-lg font-semibold transition-colors',
    'disabled:pointer-events-none disabled:opacity-40',
    variantClassName[variant],
    block && 'w-full',
    className,
  )
}
