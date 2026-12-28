import { CalendarClock, Plus, Trash2 } from 'lucide-react'
import { Button, Field, IconButton, Input, Segmented, Select, Switch } from '@/components/ui'
import { cn, fmtClock } from '@/lib/utils'
import { describeWhen } from '../botMeta'
import { describeCron, nextCronRun, parseCron } from '../cron'
import { DURATIONS, INTERVALS, draftSchedule, nextDailyTime, type BotDraft, type Errors, type ScheduleMode } from './draft'

type Kind = 'always' | 'scheduled'

function Preview({ draft }: { draft: BotDraft }) {
  const schedule = draftSchedule(draft)
  if (schedule.kind !== 'cron') return null
  const parsed = parseCron(schedule.expression)
  if (!parsed.ok) return null
  const now = new Date()
  const next = nextCronRun(parsed.crons, now)
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone
  return (
    <div className="flex gap-3 rounded-[var(--radius-control)] bg-paper px-4 py-3" aria-live="polite">
      <CalendarClock className="mt-0.5 size-4 shrink-0 text-night" aria-hidden />
      <div className="text-[13.5px]">
        <p className="font-medium text-ink">{describeCron(parsed.crons)}</p>
        <p className="text-ink-3">
          {next ? `Next run ${describeWhen(next, now)}.` : 'No runs in the next year.'} Times are in your time zone ({tz}).
        </p>
      </div>
    </div>
  )
}

export function StepSchedule({ draft, set, errors }: { draft: BotDraft; set: (patch: Partial<BotDraft>) => void; errors: Errors }) {
  const kind: Kind = draft.scheduleMode === 'always' ? 'always' : 'scheduled'
  const options: { value: Kind; title: string; text: string }[] = [
    { value: 'always', title: 'Always on', text: 'Runs around the clock. Best for chat bots, webhooks and trading.' },
    { value: 'scheduled', title: 'On a schedule', text: 'Starts at set times and stops when the job is done.' },
  ]
  const setTimes = (dailyTimes: string[]) => set({ dailyTimes })

  return (
    <div className="flex flex-col gap-6">
      <div role="radiogroup" aria-label="When it runs" className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {options.map((o) => {
          const selected = kind === o.value
          return (
            <label
              key={o.value}
              className={cn(
                'flex cursor-pointer gap-3 rounded-[var(--radius-control)] border p-3.5 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-night',
                selected ? 'border-night bg-night-soft/60' : 'border-line hover:border-ink-3/40',
              )}
            >
              <input
                type="radio"
                name="bot-run-kind"
                checked={selected}
                onChange={() => set({ scheduleMode: o.value === 'always' ? 'always' : 'daily' })}
                className="mt-1 size-4 shrink-0 accent-[var(--color-night)]"
              />
              <span>
                <span className="block text-[14px] font-medium text-ink">{o.title}</span>
                <span className="block text-[12.5px] text-ink-3">{o.text}</span>
              </span>
            </label>
          )
        })}
      </div>

      {kind === 'always' ? (
        <Switch
          checked={draft.autoRestart}
          onChange={(autoRestart) => set({ autoRestart })}
          label="Restart automatically if it crashes"
          description="It comes back within seconds. The owner and alert list still hear about the crash."
        />
      ) : (
        <div className="flex flex-col gap-5">
          <Segmented<Exclude<ScheduleMode, 'always'>>
            label="How to schedule it"
            value={draft.scheduleMode === 'always' ? 'daily' : draft.scheduleMode}
            onChange={(scheduleMode) => set({ scheduleMode })}
            className="self-start"
            items={[
              { value: 'daily', label: 'Daily at set times' },
              { value: 'interval', label: 'Every few hours' },
              { value: 'cron', label: 'Custom cron' },
            ]}
          />

          {draft.scheduleMode === 'daily' && (
            <fieldset className="flex flex-col gap-2">
              <legend className="mb-1.5 text-[13px] font-medium text-ink-2">Run every day at</legend>
              <ul className="flex flex-wrap gap-2">
                {draft.dailyTimes.map((t, i) => (
                  <li key={i} className="flex items-center gap-1">
                    <Input
                      type="time"
                      value={t}
                      onChange={(e) => setTimes(draft.dailyTimes.map((x, j) => (j === i ? e.target.value : x)))}
                      aria-label={`Run time ${i + 1}`}
                      aria-invalid={!!errors.schedule}
                      className="tnum w-32"
                    />
                    {draft.dailyTimes.length > 1 && (
                      <IconButton size="icon-sm" label={`Remove ${t || `time ${i + 1}`}`} onClick={() => setTimes(draft.dailyTimes.filter((_, j) => j !== i))}>
                        <Trash2 className="size-4" />
                      </IconButton>
                    )}
                  </li>
                ))}
                {draft.dailyTimes.length < 8 && (
                  <li>
                    <Button variant="ghost" icon={<Plus className="size-4" />} onClick={() => setTimes([...draft.dailyTimes, nextDailyTime(draft.dailyTimes)])}>
                      Add a time
                    </Button>
                  </li>
                )}
              </ul>
            </fieldset>
          )}

          {draft.scheduleMode === 'interval' && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Run every">
                {(id) => (
                  <Select id={id} value={draft.intervalHours} onChange={(e) => set({ intervalHours: Number(e.target.value), intervalFirstHour: 0 })}>
                    {INTERVALS.map((h) => (
                      <option key={h} value={h}>
                        {h === 1 ? 'Hour' : `${h} hours`}
                      </option>
                    ))}
                  </Select>
                )}
              </Field>
              <Field label="First run of the day">
                {(id) => (
                  <Select id={id} value={draft.intervalFirstHour} onChange={(e) => set({ intervalFirstHour: Number(e.target.value) })} disabled={draft.intervalHours <= 1}>
                    {Array.from({ length: Math.max(1, draft.intervalHours) }, (_, h) => (
                      <option key={h} value={h}>
                        {fmtClock(h * 60)}
                      </option>
                    ))}
                  </Select>
                )}
              </Field>
            </div>
          )}

          {draft.scheduleMode === 'cron' && (
            <Field
              label="Cron expression"
              error={errors.schedule}
              hint="Five parts: minute, hour, day of the month, month, day of the week. For example 30 7 * * 1-5 runs weekdays at 07:30."
            >
              {(id) => (
                <Input
                  id={id}
                  value={draft.cron}
                  onChange={(e) => set({ cron: e.target.value })}
                  aria-invalid={!!errors.schedule}
                  spellCheck={false}
                  placeholder="0 */6 * * *"
                  className="font-mono text-[13px]"
                />
              )}
            </Field>
          )}
          {draft.scheduleMode !== 'cron' && errors.schedule && (
            <p className="text-[12.5px] text-critical-text" role="alert">
              {errors.schedule}
            </p>
          )}

          <Preview draft={draft} />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:items-start">
            <Field label="Each run takes about" hint="Used for the calendar and to flag runs that hang.">
              {(id) => (
                <Select id={id} value={draft.durationMins} onChange={(e) => set({ durationMins: Number(e.target.value) })}>
                  {DURATIONS.map((m) => (
                    <option key={m} value={m}>
                      {m < 60 ? `${m} minutes` : `${m / 60} ${m === 60 ? 'hour' : 'hours'}`}
                    </option>
                  ))}
                </Select>
              )}
            </Field>
            <Switch
              checked={draft.autoRestart}
              onChange={(autoRestart) => set({ autoRestart })}
              label="Retry a failed run"
              description="Starts the run again right after a crash."
              className="sm:pt-6"
            />
          </div>
        </div>
      )}
    </div>
  )
}
