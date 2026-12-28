import { cn } from '@/lib/utils'

const DAYS = [
  { value: 1, short: 'Mon', long: 'Monday' },
  { value: 2, short: 'Tue', long: 'Tuesday' },
  { value: 3, short: 'Wed', long: 'Wednesday' },
  { value: 4, short: 'Thu', long: 'Thursday' },
  { value: 5, short: 'Fri', long: 'Friday' },
  { value: 6, short: 'Sat', long: 'Saturday' },
  { value: 0, short: 'Sun', long: 'Sunday' },
]

/** Toggle buttons for days of the week (0 = Sunday), Monday first. */
export function WeekdayPicker({ value, onChange, label }: { value: number[]; onChange: (days: number[]) => void; label: string }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-1.5">
      {DAYS.map((d) => {
        const on = value.includes(d.value)
        return (
          <button
            key={d.value}
            type="button"
            aria-pressed={on}
            aria-label={d.long}
            onClick={() => onChange(on ? value.filter((x) => x !== d.value) : [...value, d.value].sort((a, b) => a - b))}
            className={cn(
              'h-8 min-w-11 rounded-[var(--radius-control)] border px-2 text-[13px] font-medium transition-colors',
              on ? 'border-night bg-night-fill text-white' : 'border-line bg-surface text-ink-2 hover:border-ink-3/50',
            )}
          >
            {d.short}
          </button>
        )
      })}
    </div>
  )
}

/** "weekdays", "every day", "Fridays", "Mon, Wed and Fri" */
export function describeDays(days: number[]) {
  const set = new Set(days)
  if (set.size === 7) return 'every day'
  if (set.size === 5 && [1, 2, 3, 4, 5].every((d) => set.has(d))) return 'weekdays'
  if (set.size === 2 && set.has(0) && set.has(6)) return 'weekends'
  const ordered = DAYS.filter((d) => set.has(d.value))
  if (ordered.length === 1) return `${ordered[0]!.long}s`
  const names = ordered.map((d) => d.short)
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`
}
