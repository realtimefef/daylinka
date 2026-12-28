import { useEffect, useId, useLayoutEffect, useRef, useState, type ButtonHTMLAttributes, type ReactNode, type SelectHTMLAttributes } from 'react'
import { createPortal } from 'react-dom'
import { ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'

/**
 * Controls for the always-dark room. They use white-on-chrome alphas instead of theme tokens
 * so they read the same in light and dark mode.
 */

export const darkField =
  'w-full rounded-md border border-white/15 bg-white/[0.06] px-3 text-[13.5px] text-white placeholder:text-white/40 transition-colors hover:border-white/25 focus:border-white/40 focus:outline-none focus:ring-2 focus:ring-dawn/30 disabled:opacity-50'

/** Native select for dark surfaces. `color-scheme: dark` makes the open list dark too. */
export function DarkSelect({ className, children, ...rest }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className={cn('relative', className)}>
      <select {...rest} className={cn(darkField, 'h-9 appearance-none pr-8 [color-scheme:dark]')}>
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 size-4 -translate-y-1/2 text-white/55" aria-hidden />
    </div>
  )
}

/** Round control bar button with a short label under it on wider screens. */
export function ControlButton({
  label,
  caption,
  icon,
  tone = 'default',
  pressed,
  badge,
  className,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  label: string
  caption?: string
  icon: ReactNode
  tone?: 'default' | 'off' | 'active'
  pressed?: boolean
  badge?: number
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      className={cn('group flex shrink-0 flex-col items-center gap-1 rounded-lg px-1 py-0.5 disabled:cursor-not-allowed disabled:opacity-45', className)}
      {...rest}
    >
      <span
        className={cn(
          'relative grid size-11 place-items-center rounded-full transition-colors',
          tone === 'off' && 'bg-critical text-white group-hover:bg-critical/85',
          tone === 'active' && 'bg-white text-ink-fixed group-hover:bg-white/90',
          tone === 'default' && 'bg-white/[0.09] text-white group-hover:bg-white/[0.16]',
        )}
      >
        {icon}
        {!!badge && (
          <span className="tnum absolute -right-1 -top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-dawn px-1 text-[10.5px] font-semibold text-ink-fixed">
            {badge > 99 ? '99+' : badge}
          </span>
        )}
      </span>
      {caption && <span className="hidden text-[11px] leading-none text-white/65 lg:block">{caption}</span>}
    </button>
  )
}

/** Small square icon button for panel headers and toolbars inside the room. */
export function DarkIconButton({
  label,
  active,
  className,
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { label: string; active?: boolean }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cn(
        'grid size-8 shrink-0 place-items-center rounded-md transition-colors disabled:cursor-not-allowed disabled:opacity-40',
        active ? 'bg-white text-ink-fixed' : 'text-white/75 hover:bg-white/10 hover:text-white',
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  )
}

export function DarkButton({
  className,
  variant = 'subtle',
  size = 'md',
  icon,
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'subtle' | 'solid' | 'danger' | 'dawn'; size?: 'sm' | 'md'; icon?: ReactNode }) {
  return (
    <button
      type="button"
      className={cn(
        'inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-md font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-45',
        size === 'md' ? 'h-8 px-3 text-[13px]' : 'h-7 px-2 text-[12px]',
        variant === 'subtle' && 'bg-white/[0.08] text-white hover:bg-white/[0.15]',
        variant === 'solid' && 'bg-white text-ink-fixed hover:bg-white/90',
        variant === 'danger' && 'bg-critical text-white hover:bg-critical/85',
        variant === 'dawn' && 'bg-dawn text-ink-fixed hover:bg-dawn/90',
        className,
      )}
      {...rest}
    >
      {icon}
      {children}
    </button>
  )
}

export function DarkSwitch({
  checked,
  onChange,
  label,
  description,
  disabled,
}: {
  checked: boolean
  onChange: (next: boolean) => void
  label: string
  description?: string
  disabled?: boolean
}) {
  const id = useId()
  return (
    <div className="flex items-start justify-between gap-3">
      <label htmlFor={id} className="cursor-pointer">
        <span className="block text-[13.5px] text-white">{label}</span>
        {description && <span className="block text-[12px] text-white/55">{description}</span>}
      </label>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cn('relative mt-0.5 inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors disabled:opacity-50', checked ? 'bg-dawn' : 'bg-white/20')}
      >
        <span className={cn('inline-block size-4 rounded-full bg-white transition-transform', checked ? 'translate-x-[18px]' : 'translate-x-0.5')} />
      </button>
    </div>
  )
}

/**
 * Click-to-open menu styled for the dark room. Rendered in a portal with fixed positioning so
 * scrollable toolbars don't clip it. Opens above the trigger by default.
 */
export function DarkPopover({
  trigger,
  children,
  side = 'top',
  label,
  className,
}: {
  trigger: (props: { open: boolean; toggle: () => void }) => ReactNode
  children: (close: () => void) => ReactNode
  side?: 'top' | 'bottom'
  label: string
  className?: string
}) {
  const [open, setOpen] = useState(false)
  const anchor = useRef<HTMLDivElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const [pos, setPos] = useState<{ left: number; top?: number; bottom?: number } | null>(null)

  useLayoutEffect(() => {
    if (!open) {
      setPos(null)
      return
    }
    const place = () => {
      const a = anchor.current?.getBoundingClientRect()
      const w = panel.current?.offsetWidth ?? 220
      if (!a) return
      const left = Math.max(8, Math.min(a.left + a.width / 2 - w / 2, window.innerWidth - w - 8))
      setPos(side === 'top' ? { left, bottom: window.innerHeight - a.top + 8 } : { left, top: a.bottom + 8 })
    }
    place()
    window.addEventListener('resize', place)
    window.addEventListener('scroll', place, true)
    return () => {
      window.removeEventListener('resize', place)
      window.removeEventListener('scroll', place, true)
    }
  }, [open, side])

  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => {
      const t = e.target as Node
      if (!anchor.current?.contains(t) && !panel.current?.contains(t)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        anchor.current?.querySelector<HTMLElement>('button')?.focus()
      }
    }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div ref={anchor} className="relative">
      {trigger({ open, toggle: () => setOpen((o) => !o) })}
      {open &&
        createPortal(
          <div
            ref={panel}
            role="dialog"
            aria-label={label}
            className={cn('on-dark fixed z-[55] rounded-xl border border-white/15 bg-chrome text-white shadow-[0_18px_50px_-12px_rgba(0,0,0,0.7)] [color-scheme:dark]', !pos && 'invisible', className)}
            style={pos ? { left: pos.left, top: pos.top, bottom: pos.bottom } : { left: 0, top: 0 }}
          >
            <div className="rounded-xl bg-white/[0.05] p-1.5">{children(() => setOpen(false))}</div>
          </div>,
          document.body,
        )}
    </div>
  )
}

export function DarkMenuItem({ icon, children, onClick, checked }: { icon?: ReactNode; children: ReactNode; onClick: () => void; checked?: boolean }) {
  return (
    <button
      type="button"
      role={checked === undefined ? undefined : 'menuitemradio'}
      aria-checked={checked}
      onClick={onClick}
      className={cn('flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-[13.5px] text-white hover:bg-white/10', checked && 'bg-white/10')}
    >
      {icon && <span className="shrink-0 text-white/65">{icon}</span>}
      <span className="flex-1">{children}</span>
    </button>
  )
}
