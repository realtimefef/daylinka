import type { CSSProperties, ReactNode } from 'react'
import { Hand, MicOff } from 'lucide-react'
import { cn } from '@/lib/utils'
import { initialsOf, person, seriesColor, textOnSeries, type MockPresence, type PersonKey } from './data'

/**
 * Small pieces the work-product mockups are built from. Everything is decorative:
 * the frames around them are aria-hidden and the page copy carries the meaning.
 * Surfaces and text use theme tokens so each mock reads in light and dark theme.
 */

const DOT: Record<MockPresence, string> = {
  online: 'bg-good',
  away: 'bg-warn',
  busy: 'bg-critical',
  offline: 'bg-surface ring-[1.5px] ring-inset ring-ink-3',
}

/** Same shapes as the app: solid when available, a bar for busy, a hollow ring for offline. */
export function PresenceDot({ presence, onDark, className }: { presence: MockPresence; onDark?: boolean; className?: string }) {
  const offlineDark = presence === 'offline' && onDark
  return (
    <span className={cn('relative inline-grid size-2.5 shrink-0 place-items-center rounded-full', offlineDark ? 'bg-chrome ring-[1.5px] ring-inset ring-white/50' : DOT[presence], className)}>
      {presence === 'busy' && <span className="h-[1.5px] w-1.5 rounded-full bg-white" />}
    </span>
  )
}

/** Initials avatar in a series color, for any name (candidates, guests, students). */
export function Initials({ name, series, size = 28, className }: { name: string; series: number; size?: number; className?: string }) {
  return (
    <span
      className={cn('inline-grid shrink-0 place-items-center rounded-full font-semibold', textOnSeries(series), className)}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.38), background: seriesColor(series) }}
    >
      {initialsOf(name)}
    </span>
  )
}

/** A teammate's avatar, optionally with their presence dot. */
export function Face({ who, size = 28, presence = false, onDark = false, className }: { who: PersonKey; size?: number; presence?: boolean; onDark?: boolean; className?: string }) {
  const p = person(who)
  return (
    <span className={cn('relative inline-flex shrink-0', className)}>
      <Initials name={p.name} series={p.series} size={size} />
      {presence && (
        <span className={cn('absolute -bottom-0.5 -right-0.5 grid place-items-center rounded-full p-[2px]', onDark ? 'bg-chrome' : 'bg-surface')}>
          <PresenceDot presence={p.presence} onDark={onDark} />
        </span>
      )}
    </span>
  )
}

/** Overlapping avatars, e.g. invitees or people in a room. */
export function FaceStack({ who, size = 24, more, onDark }: { who: PersonKey[]; size?: number; more?: number; onDark?: boolean }) {
  return (
    <span className="flex items-center">
      {who.map((w) => (
        <span key={w} className={cn('-ml-1.5 rounded-full ring-2 first:ml-0', onDark ? 'ring-chrome' : 'ring-surface')}>
          <Face who={w} size={size} />
        </span>
      ))}
      {!!more && (
        <span
          className={cn('tnum -ml-1.5 grid place-items-center rounded-full text-[10.5px] font-semibold ring-2', onDark ? 'bg-white/15 text-white ring-chrome' : 'bg-paper text-ink-2 ring-surface')}
          style={{ width: size, height: size }}
        >
          +{more}
        </span>
      )}
    </span>
  )
}

/** A floating card layered over a mock, like a popover, toast or drawer. */
export function FloatCard({ children, className, style }: { children: ReactNode; className?: string; style?: CSSProperties }) {
  return (
    <div className={cn('rounded-[var(--radius-panel)] border border-line bg-surface shadow-[0_24px_48px_-18px_rgba(14,26,43,0.42)]', className)} style={style}>
      {children}
    </div>
  )
}

/** Plain bordered panel inside a mock. */
export function MockPanel({ title, meta, children, className, bodyClassName }: { title?: ReactNode; meta?: ReactNode; children: ReactNode; className?: string; bodyClassName?: string }) {
  return (
    <div className={cn('min-w-0 rounded-[var(--radius-panel)] border border-line bg-surface', className)}>
      {(title || meta) && (
        <div className="flex items-center justify-between gap-3 border-b border-line-soft px-4 py-2.5">
          {title && <p className="truncate text-[13px] font-semibold text-ink">{title}</p>}
          {meta && <div className="shrink-0 text-[12px] text-ink-3">{meta}</div>}
        </div>
      )}
      <div className={bodyClassName}>{children}</div>
    </div>
  )
}

/** Small neutral or toned label inside mocks. */
export function Chip({ children, tone = 'neutral', className }: { children: ReactNode; tone?: 'neutral' | 'night' | 'dawn' | 'good' | 'warn' | 'critical'; className?: string }) {
  const tones = {
    neutral: 'bg-ink/[0.06] text-ink-2',
    night: 'bg-night-soft text-night',
    dawn: 'bg-dawn-soft text-dawn-text',
    good: 'bg-good-soft text-good-text',
    warn: 'bg-warn-soft text-warn-text',
    critical: 'bg-critical-soft text-critical-text',
  }
  return <span className={cn('inline-flex shrink-0 items-center gap-1 rounded-md px-1.5 py-0.5 text-[11.5px] font-medium', tones[tone], className)}>{children}</span>
}

/** A keyboard key inside a mock. */
export function Key({ children, onDark }: { children: ReactNode; onDark?: boolean }) {
  return (
    <span
      className={cn(
        'inline-flex h-5 min-w-5 items-center justify-center rounded border px-1 text-[11px] font-medium',
        onDark ? 'border-white/20 bg-white/10 text-white/80' : 'border-line bg-surface text-ink-3',
      )}
    >
      {children}
    </span>
  )
}

/** Blinking text caret. Reduced motion stops the blink (global rule in index.css). */
export function Caret({ onDark }: { onDark?: boolean }) {
  return <span className={cn('ml-px inline-block h-[1.05em] w-[1.5px] translate-y-[2px] animate-pulse', onDark ? 'bg-white' : 'bg-night-fill')} />
}

/* ------------------------------------------------------------------ */
/* Code                                                                */
/* ------------------------------------------------------------------ */

/** Token kinds: keyword, function, string, number, type, plain, comment. */
export type TokKind = 'k' | 'f' | 's' | 'n' | 't' | 'p' | 'c'
export type CodeLine = [TokKind, string][]

/** Syntax colors mixed from series tokens toward white, for the dark editor. */
const SYN: Record<TokKind, string> = {
  k: 'text-[color:color-mix(in_oklab,var(--color-s1)_42%,white)]',
  f: 'text-[color:color-mix(in_oklab,var(--color-s4)_62%,white)]',
  s: 'text-[color:color-mix(in_oklab,var(--color-s3)_55%,white)]',
  n: 'text-[color:color-mix(in_oklab,var(--color-s5)_55%,white)]',
  t: 'text-[color:color-mix(in_oklab,var(--color-s7)_40%,white)]',
  p: 'text-white/85',
  c: 'text-white/40',
}

export function CodeBlock({ lines, start = 1, active, className }: { lines: CodeLine[]; start?: number; active?: number; className?: string }) {
  return (
    <div className={cn('overflow-hidden py-2 font-mono text-[11.5px] leading-[1.75] sm:text-[12px]', className)}>
      {lines.map((line, i) => (
        <div key={i} className={cn('flex pr-3', active === i + start && 'bg-white/[0.05]')}>
          <span className="tnum w-9 shrink-0 select-none pr-3 text-right text-white/25">{i + start}</span>
          <span className="min-w-0 overflow-hidden text-ellipsis whitespace-pre">
            {line.map(([k, t], j) => (
              <span key={j} className={SYN[k]}>
                {t}
              </span>
            ))}
          </span>
        </div>
      ))}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Video                                                               */
/* ------------------------------------------------------------------ */

/** Head-and-shoulders shape that stands in for a live camera. */
function Silhouette({ series }: { series: number }) {
  return (
    <svg viewBox="0 0 160 90" preserveAspectRatio="xMidYMax meet" className="absolute inset-x-0 bottom-0 h-[86%] w-full">
      <circle cx="80" cy="38" r="17" fill="white" opacity="0.2" />
      <path d="M44 90c2-20 17-31 36-31s34 11 36 31z" fill="white" opacity="0.16" />
      <circle cx="80" cy="38" r="17" fill={seriesColor(series)} opacity="0.18" />
    </svg>
  )
}

/** A participant tile on the dark room stage. */
export function VideoTile({
  name,
  series,
  camera = true,
  speaking,
  muted,
  hand,
  you,
  className,
  avatar = 44,
}: {
  name: string
  series: number
  camera?: boolean
  speaking?: boolean
  muted?: boolean
  hand?: boolean
  you?: boolean
  className?: string
  avatar?: number
}) {
  return (
    <div
      className={cn('relative grid aspect-video min-w-0 place-items-center overflow-hidden rounded-[10px]', className)}
      style={{ background: `linear-gradient(150deg, color-mix(in oklab, ${seriesColor(series)} 30%, var(--color-chrome)) 0%, var(--color-chrome) 92%)` }}
    >
      {camera ? <Silhouette series={series} /> : <Initials name={name} series={series} size={avatar} />}
      <span className="absolute bottom-1.5 left-1.5 flex max-w-[calc(100%-12px)] items-center gap-1 rounded-md bg-chrome/70 px-1.5 py-0.5 text-[10.5px] text-white sm:text-[11px]">
        {muted && <MicOff className="size-3 shrink-0 text-white/70" />}
        <span className="truncate">{you ? `${name} (you)` : name}</span>
      </span>
      {hand && (
        <span className="absolute right-1.5 top-1.5 grid size-6 place-items-center rounded-full bg-dawn text-ink-fixed">
          <Hand className="size-3.5" />
        </span>
      )}
      {speaking && <span className="pointer-events-none absolute inset-0 rounded-[10px] ring-2 ring-inset ring-dawn" />}
    </div>
  )
}

/** Round control from the room's bottom bar. */
export function RoomControl({ icon, active, danger, label }: { icon: ReactNode; active?: boolean; danger?: boolean; label?: string }) {
  return (
    <span className="flex flex-col items-center gap-1">
      <span
        className={cn(
          'grid size-8 place-items-center rounded-full sm:size-9 [&_svg]:size-4',
          danger ? 'bg-critical text-white' : active ? 'bg-white text-ink-fixed' : 'bg-white/10 text-white',
        )}
      >
        {icon}
      </span>
      {label && <span className="hidden text-[10px] text-white/55 sm:block">{label}</span>}
    </span>
  )
}

/** Vertical rhythm for a stack of Spotlight rows. */
export function SpotlightStack({ children }: { children: ReactNode }) {
  return <div className="flex flex-col gap-20 lg:gap-28">{children}</div>
}

/** Status text colors lifted toward white so they read on the dark room chrome. */
export const ON_DARK = {
  good: 'text-[color:color-mix(in_oklab,var(--color-good)_55%,white)]',
  warn: 'text-[color:color-mix(in_oklab,var(--color-warn)_70%,white)]',
  critical: 'text-[color:color-mix(in_oklab,var(--color-critical)_55%,white)]',
} as const

/** On/off switch drawn inside a mock. */
export function MockSwitch({ on, onDark }: { on: boolean; onDark?: boolean }) {
  return (
    <span className={cn('relative inline-flex h-[18px] w-8 shrink-0 rounded-full transition-colors', on ? 'bg-night-fill' : onDark ? 'bg-white/20' : 'bg-line')}>
      <span className={cn('absolute top-[2px] size-[14px] rounded-full bg-white shadow-sm', on ? 'left-[16px]' : 'left-[2px]')} />
    </span>
  )
}

/**
 * A base mock with a smaller card layered over one corner. On phones the card sits
 * under the base instead, so nothing hangs outside the page. Decorative as a whole.
 */
export function Layered({ base, float, align = 'right', className }: { base: ReactNode; float: ReactNode; align?: 'right' | 'left'; className?: string }) {
  return (
    <div className={cn('relative sm:pb-12', className)} aria-hidden>
      {base}
      <div className={cn('relative z-10 -mt-8 px-3 sm:absolute sm:bottom-0 sm:mt-0 sm:w-[min(74%,400px)] sm:px-0', align === 'right' ? 'sm:right-5' : 'sm:left-5')}>{float}</div>
    </div>
  )
}
