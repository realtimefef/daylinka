import { useId, useRef, type KeyboardEvent } from 'react'
import { cn } from '@/lib/utils'

type Level = 1 | 2 | 3 | 4 | 5

const LEVELS: Level[] = [1, 2, 3, 4, 5]

/**
 * A 1 to 5 rating where every step carries a text label, so the scale never
 * relies on color or emoji. Arrow keys move the selection like a radio group.
 */
export function ScalePicker({
  label,
  value,
  onChange,
  labels,
  className,
  error,
}: {
  label: string
  value: Level | undefined
  onChange: (next: Level) => void
  labels: Record<Level, string>
  className?: string
  error?: string
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([])
  const id = useId()

  const onKey = (e: KeyboardEvent, level: Level) => {
    const delta = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0
    if (!delta) return
    e.preventDefault()
    const next = Math.min(5, Math.max(1, level + delta)) as Level
    onChange(next)
    refs.current[next - 1]?.focus()
  }

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <span className="text-[13px] font-medium text-ink-2" id={id}>
        {label}
      </span>
      <div role="radiogroup" aria-labelledby={id} aria-invalid={!!error} className="grid grid-cols-5 gap-1.5">
        {LEVELS.map((level) => {
          const active = value === level
          const tabbable = value === undefined ? level === 1 : active
          return (
            <button
              key={level}
              ref={(el) => {
                refs.current[level - 1] = el
              }}
              type="button"
              role="radio"
              aria-checked={active}
              tabIndex={tabbable ? 0 : -1}
              onClick={() => onChange(level)}
              onKeyDown={(e) => onKey(e, level)}
              className={cn(
                'flex min-w-0 flex-col items-center gap-0.5 rounded-[var(--radius-control)] border px-0.5 py-2 transition-colors',
                active ? 'border-night bg-night-soft text-ink' : 'border-line text-ink-2 hover:border-ink-3/50 hover:bg-paper',
              )}
            >
              <span className={cn('tnum text-[15px] font-semibold', active ? 'text-night' : 'text-ink')}>{level}</span>
              <span className="w-full truncate text-center text-[11px] leading-tight sm:text-[11.5px]" title={labels[level]}>
                {labels[level]}
              </span>
            </button>
          )
        })}
      </div>
      {error && (
        <p className="text-[12.5px] text-critical-text" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
