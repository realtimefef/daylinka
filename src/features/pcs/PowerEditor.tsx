import { useId, useState, type ReactNode } from 'react'
import { Field, Input, Select } from '@/components/ui'
import type { PcPower } from '@/store/compute'
import { cn, fmtClock, parseClock } from '@/lib/utils'

type SchedulePower = Extract<PcPower, { mode: 'schedule' }>
type SleepPower = Extract<PcPower, { mode: 'autosleep' }>

const DEFAULT_SCHEDULE: SchedulePower = { mode: 'schedule', start: 8 * 60, end: 20 * 60, days: [1, 2, 3, 4, 5] }
const DEFAULT_SLEEP: SleepPower = { mode: 'autosleep', idleMins: 30 }
const WEEK = [
  { day: 1, short: 'Mon', long: 'Monday' },
  { day: 2, short: 'Tue', long: 'Tuesday' },
  { day: 3, short: 'Wed', long: 'Wednesday' },
  { day: 4, short: 'Thu', long: 'Thursday' },
  { day: 5, short: 'Fri', long: 'Friday' },
  { day: 6, short: 'Sat', long: 'Saturday' },
  { day: 0, short: 'Sun', long: 'Sunday' },
]
const IDLE_OPTIONS = [15, 30, 60, 120]

/** Returns a message when the power settings can't be saved. */
export function powerError(power: PcPower) {
  if (power.mode !== 'schedule') return undefined
  if (!power.days.length) return 'Pick at least one day for the schedule.'
  if (power.start === power.end) return 'Start and shut-down times must be different.'
  return undefined
}

function idleLabel(mins: number) {
  return mins >= 60 ? `${mins / 60} ${mins === 60 ? 'hour' : 'hours'} idle` : `${mins} minutes idle`
}

function Option({
  name,
  checked,
  onSelect,
  title,
  description,
  children,
}: {
  name: string
  checked: boolean
  onSelect: () => void
  title: string
  description: string
  children?: ReactNode
}) {
  return (
    <div className={cn('px-4 py-3 transition-colors', checked ? 'bg-night-soft/50' : 'hover:bg-paper')}>
      <label className="flex cursor-pointer items-start gap-3">
        <input type="radio" name={name} checked={checked} onChange={onSelect} className="mt-1 size-4 shrink-0 accent-[var(--color-night)]" />
        <span>
          <span className="block text-sm font-medium text-ink">{title}</span>
          <span className="block text-[12.5px] text-ink-3">{description}</span>
        </span>
      </label>
      {checked && children && <div className="mt-3 pl-7">{children}</div>}
    </div>
  )
}

export function PowerEditor({ value, onChange }: { value: PcPower; onChange: (power: PcPower) => void }) {
  const name = useId()
  const daysLabel = useId()
  const [schedule, setSchedule] = useState<SchedulePower>(value.mode === 'schedule' ? value : DEFAULT_SCHEDULE)
  const [sleep, setSleep] = useState<SleepPower>(value.mode === 'autosleep' ? value : DEFAULT_SLEEP)
  const error = powerError(value)

  const updateSchedule = (patch: Partial<SchedulePower>) => {
    const next = { ...schedule, ...patch }
    setSchedule(next)
    onChange(next)
  }
  const toggleDay = (day: number) =>
    updateSchedule({ days: schedule.days.includes(day) ? schedule.days.filter((d) => d !== day) : [...schedule.days, day].sort((a, b) => a - b) })

  return (
    <div className="divide-y divide-line-soft overflow-hidden rounded-[var(--radius-control)] border border-line">
      <Option
        name={name}
        checked={value.mode === 'always'}
        onSelect={() => onChange({ mode: 'always' })}
        title="Always on 24×7"
        description="Ready whenever you open it. Billed for every hour of the month."
      />
      <Option
        name={name}
        checked={value.mode === 'schedule'}
        onSelect={() => onChange(schedule)}
        title="Scheduled hours"
        description="Starts and shuts down at set times. You can still start it any time."
      >
        <div className="flex flex-col gap-3">
          <div className="grid grid-cols-2 gap-3 sm:max-w-sm">
            <Field label="Starts at">
              {(id) => <Input id={id} type="time" value={fmtClock(schedule.start)} onChange={(e) => updateSchedule({ start: parseClock(e.target.value) })} />}
            </Field>
            <Field label="Shuts down at">
              {(id) => <Input id={id} type="time" value={fmtClock(schedule.end)} onChange={(e) => updateSchedule({ end: parseClock(e.target.value) })} />}
            </Field>
          </div>
          <div>
            <p id={daysLabel} className="mb-1.5 text-[13px] font-medium text-ink-2">
              Days
            </p>
            <div role="group" aria-labelledby={daysLabel} className="flex flex-wrap gap-1.5">
              {WEEK.map((d) => {
                const on = schedule.days.includes(d.day)
                return (
                  <button
                    key={d.day}
                    type="button"
                    aria-pressed={on}
                    aria-label={d.long}
                    onClick={() => toggleDay(d.day)}
                    className={cn(
                      'h-8 min-w-11 rounded-md border px-2 text-[13px] font-medium transition-colors',
                      on ? 'border-night bg-night-fill text-white' : 'border-line bg-surface text-ink-2 hover:border-ink-3/40',
                    )}
                  >
                    {d.short}
                  </button>
                )
              })}
            </div>
          </div>
          {error && (
            <p className="text-[12.5px] text-critical-text" role="alert">
              {error}
            </p>
          )}
        </div>
      </Option>
      <Option
        name={name}
        checked={value.mode === 'autosleep'}
        onSelect={() => onChange(sleep)}
        title="Auto-sleep"
        description="Shuts down after it sits idle. Start it again when you need it."
      >
        <Field label="Sleep after" className="sm:max-w-[220px]">
          {(id) => (
            <Select
              id={id}
              value={sleep.idleMins}
              onChange={(e) => {
                const next: SleepPower = { mode: 'autosleep', idleMins: Number(e.target.value) }
                setSleep(next)
                onChange(next)
              }}
            >
              {IDLE_OPTIONS.map((m) => (
                <option key={m} value={m}>
                  {idleLabel(m)}
                </option>
              ))}
            </Select>
          )}
        </Field>
      </Option>
    </div>
  )
}
