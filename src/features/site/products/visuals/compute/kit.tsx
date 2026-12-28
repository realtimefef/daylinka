import type { ReactNode } from 'react'
import { AlertTriangle, CheckCircle2, CircleDashed, XCircle, type LucideIcon } from 'lucide-react'
import { Avatar } from '@/components/ui'
import { NAV } from '@/components/layout/nav'
import { LogoMark } from '@/components/brand/Logo'
import { cn } from '@/lib/utils'
import { PEOPLE, type PersonId } from './people'

/**
 * Pieces for decorative product mockups. Everything here is presentational: the root
 * `Mock` is inert and hidden from assistive tech, because the page text carries the meaning.
 * Surfaces, text and borders use theme tokens so mockups read right in light and dark.
 */

/** Root for a mockup. Inert: nothing inside can take focus, clicks or be read twice. */
export function Mock({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div inert aria-hidden className={cn('select-none text-left', className)}>
      {children}
    </div>
  )
}

/** A panel floating over a frame, for toasts and popovers in a scene. */
export function Floating({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn('rounded-[var(--radius-panel)] border border-line bg-surface shadow-[0_24px_48px_-20px_rgba(14,26,43,0.45)]', className)}>{children}</div>
  )
}

/** A loose panel inside a mockup. */
export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('rounded-[var(--radius-panel)] border border-line bg-surface', className)}>{children}</div>
}

const FAKE_VARIANT = {
  primary: 'bg-night-fill text-white',
  secondary: 'border border-line bg-surface text-ink',
  ghost: 'text-ink-2',
}

const FAKE_SIZE = {
  xs: 'h-6 gap-1 px-2 text-[11px]',
  sm: 'h-7 gap-1.5 px-2.5 text-[12px]',
  md: 'h-8 gap-1.5 px-4 text-[12.5px]',
  icon: 'size-8',
}

/**
 * Looks like a button, isn't one. Sizes are props rather than class overrides, because
 * two utilities for the same property don't reliably override each other. `className`
 * is for layout only (margins, width); to hide it on small screens, wrap it.
 */
export function FakeButton({
  children,
  variant = 'secondary',
  size = 'sm',
  icon: Icon,
  className,
}: {
  children?: ReactNode
  variant?: keyof typeof FAKE_VARIANT
  size?: keyof typeof FAKE_SIZE
  icon?: LucideIcon
  className?: string
}) {
  return (
    <span className={cn('inline-flex shrink-0 select-none items-center justify-center whitespace-nowrap rounded-[var(--radius-control)] font-medium', FAKE_VARIANT[variant], FAKE_SIZE[size], className)}>
      {Icon && <Icon className="size-3.5" aria-hidden />}
      {children}
    </span>
  )
}

export function Toggle({ on, className }: { on: boolean; className?: string }) {
  return (
    <span className={cn('relative inline-block h-[18px] w-8 shrink-0 rounded-full transition-colors', on ? 'bg-night-fill' : 'bg-line', className)}>
      <span className={cn('absolute top-[2px] size-[14px] rounded-full bg-white shadow-sm', on ? 'left-[16px]' : 'left-[2px]')} />
    </span>
  )
}

export function Tick({ on, className }: { on: boolean; className?: string }) {
  return (
    <span className={cn('grid size-4 shrink-0 place-items-center rounded-[4px] border', on ? 'border-night bg-night-fill text-white' : 'border-line bg-surface', className)}>
      {on && (
        <svg viewBox="0 0 12 12" className="size-2.5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
          <path d="M2.5 6.2 5 8.5 9.5 3.5" />
        </svg>
      )}
    </span>
  )
}

/** Avatar and name of someone from the demo team. */
export function PersonChip({ id, size = 22, className, label }: { id: PersonId; size?: number; className?: string; label?: string }) {
  const p = PEOPLE[id]
  return (
    <span className={cn('inline-flex min-w-0 items-center gap-2', className)}>
      <Avatar name={p.name} size={size} color={p.color} />
      <span className="truncate text-ink">{label ?? p.name}</span>
    </span>
  )
}

/** Just the avatar. `ring` separates it from what it overlaps. */
export function Face({ id, size = 22, ring = true, className }: { id: PersonId; size?: number; ring?: boolean; className?: string }) {
  const p = PEOPLE[id]
  return <Avatar name={p.name} size={size} color={p.color} className={cn(ring && 'ring-2 ring-surface', className)} />
}

/** Tabs as the app draws them: a row with an underline on the current one. */
export function MockTabs({ items, active, className }: { items: string[]; active: string; className?: string }) {
  return (
    <div className={cn('scrollbar-none flex gap-4 overflow-hidden border-b border-line-soft text-[12.5px]', className)}>
      {items.map((t) => (
        <span key={t} className={cn('-mb-px shrink-0 whitespace-nowrap border-b-2 pb-2', t === active ? 'border-night font-semibold text-ink' : 'border-transparent text-ink-3')}>
          {t}
        </span>
      ))}
    </div>
  )
}

/** Segmented control look-alike. */
export function MockSegmented({ items, active, small, className }: { items: ReactNode[]; active: number; small?: boolean; className?: string }) {
  return (
    <span className={cn('inline-flex shrink-0 rounded-[var(--radius-control)] bg-ink/[0.06] p-0.5', small ? 'text-[11px]' : 'text-[12px]', className)}>
      {items.map((t, i) => (
        <span
          key={i}
          className={cn('inline-flex items-center gap-1.5 whitespace-nowrap rounded-[6px] px-2.5 py-1', i === active ? 'bg-surface font-medium text-ink shadow-sm' : 'text-ink-3')}
        >
          {t}
        </span>
      ))}
    </span>
  )
}

/** In-app page header: title, a short line under it and actions on the right. */
export function MockHeader({ title, sub, right, className }: { title: string; sub?: ReactNode; right?: ReactNode; className?: string }) {
  return (
    <div className={cn('flex flex-wrap items-end justify-between gap-3', className)}>
      <div className="min-w-0">
        <p className="heading text-[17px] text-ink">{title}</p>
        {sub && <p className="mt-0.5 truncate text-[12px] text-ink-3">{sub}</p>}
      </div>
      {right && <div className="flex shrink-0 items-center gap-1.5">{right}</div>}
    </div>
  )
}

/**
 * The app's dark side rail, reduced to icons. Marks the product being shown so a hero
 * mockup reads as the real workspace. Hidden on phones to leave room for the content.
 */
export function AppRail({ active }: { active: string }) {
  const items = NAV.filter((n) => n.group !== 'Account')
  return (
    <div className="on-dark relative hidden w-[52px] shrink-0 bg-chrome sm:block">
      <div className="absolute inset-0 flex flex-col items-center gap-1 overflow-hidden py-3">
        <LogoMark size={26} className="mb-2 shrink-0" />
        {items.map((n) => (
          <span key={n.to} className={cn('relative grid size-8 shrink-0 place-items-center rounded-md', n.to === active ? 'bg-white/[0.12] text-white' : 'text-white/45')}>
            {n.to === active && <span className="absolute -left-[10px] top-1.5 h-5 w-[3px] rounded-r bg-dawn" />}
            <n.icon className="size-4" />
          </span>
        ))}
      </div>
    </div>
  )
}

/** Hero scene: dark rail on the left, the product view on the right. */
export function AppScene({ active, children, className }: { active: string; children: ReactNode; className?: string }) {
  return (
    <Mock className="flex">
      <AppRail active={active} />
      <div className={cn('min-w-0 flex-1 bg-paper', className)}>{children}</div>
    </Mock>
  )
}

export type LogLevel = 'debug' | 'info' | 'warn' | 'error'

/** Fixed colors for log levels; only ever drawn on an always-dark pane. */
export const LOG_COLOR: Record<LogLevel, string> = {
  debug: 'text-white/40',
  info: 'text-[#9fe3c4]',
  warn: 'text-[#f5c983]',
  error: 'text-[#ff9a9a]',
}

export interface LogLine {
  time: string
  level: LogLevel
  text: string
}

/** Monospace log lines on a dark pane (bg-chrome). */
export function LogLines({ lines, className }: { lines: LogLine[]; className?: string }) {
  return (
    <ol className={cn('font-mono text-[11.5px] leading-[1.85]', className)}>
      {lines.map((l, i) => (
        <li key={i} className="grid grid-cols-[auto_2.6rem_minmax(0,1fr)] gap-2.5">
          <span className="tnum text-white/35">{l.time}</span>
          <span className={LOG_COLOR[l.level]}>{l.level}</span>
          <span className="truncate text-white/85">{l.text}</span>
        </li>
      ))}
    </ol>
  )
}

/** Small colored square used as a legend key or category swatch. */
export function Swatch({ color, small, className }: { color: string; small?: boolean; className?: string }) {
  return <span className={cn('inline-block shrink-0 rounded-[3px]', small ? 'size-2' : 'size-2.5', className)} style={{ background: color }} />
}

const PILL = {
  running: { icon: CheckCircle2, className: 'bg-good-soft text-good-text' },
  warning: { icon: AlertTriangle, className: 'bg-warn-soft text-warn-text' },
  failed: { icon: XCircle, className: 'bg-critical-soft text-critical-text' },
  stopped: { icon: CircleDashed, className: 'bg-ink/[0.06] text-ink-2' },
  idle: { icon: CircleDashed, className: 'bg-ink/[0.06] text-ink-2' },
}

/** Status as icon and label, like the app's status pill at mockup scale. */
export function Pill({ status, label }: { status: keyof typeof PILL; label: string }) {
  const p = PILL[status]
  return (
    <span className={cn('inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium', p.className)}>
      <p.icon className="size-3" />
      {label}
    </span>
  )
}

/** Tinted fill that works on light and dark surfaces. */
export function tint(color: string, amount = 14) {
  return `color-mix(in srgb, ${color} ${amount}%, var(--color-surface))`
}

/** A horizontal meter: value of max, drawn in a token or series color. */
export function Meter({ value, max = 100, color = 'var(--color-night)', className }: { value: number; max?: number; color?: string; className?: string }) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100))
  return (
    <span className={cn('block h-1.5 w-full overflow-hidden rounded-full bg-line-soft', className)}>
      <span className="block h-full rounded-full" style={{ width: `${pct}%`, background: color }} />
    </span>
  )
}
