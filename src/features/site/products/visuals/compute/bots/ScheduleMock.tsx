import { CalendarClock } from 'lucide-react'
import { SERIES } from '@/components/charts/Charts'
import { cn } from '@/lib/utils'
import { Card, Mock, MockSegmented, Toggle } from '../kit'

/** Runs of "0 *\/4 * * *", 50 minutes each, as minutes of the day. */
const runs = [0, 240, 480, 720, 960, 1200]
const NOW = 14 * 60 + 48
const hours = [0, 6, 12, 18, 24]

function RunStrip() {
  return (
    <div className="mt-3">
      <div className="relative h-9 rounded-md bg-ink/[0.04]">
        {runs.map((r) => (
          <span
            key={r}
            className="absolute inset-y-1.5 rounded-[4px]"
            style={{ left: `${(r / 1440) * 100}%`, width: `${(50 / 1440) * 100}%`, background: SERIES[1], opacity: r + 50 < NOW ? 0.45 : 1 }}
          />
        ))}
        <span className="absolute -inset-y-1 w-0.5 rounded-full bg-dawn" style={{ left: `${(NOW / 1440) * 100}%` }} />
      </div>
      <div className="relative mt-1.5 h-4 text-[11px] text-ink-3">
        {hours.map((h) => (
          <span key={h} className="tnum absolute -translate-x-1/2 first:translate-x-0 last:-translate-x-full" style={{ left: `${(h / 24) * 100}%` }}>
            {String(h % 24).padStart(2, '0')}:00
          </span>
        ))}
      </div>
    </div>
  )
}

/** The schedule step: always on or on a schedule, a cron line read back in plain words. */
export function ScheduleMock() {
  return (
    <Mock>
      <Card className="p-4 sm:p-5">
        <div className="grid grid-cols-2 gap-2">
          {[
            { title: 'Always on', text: 'Runs around the clock.', on: false },
            { title: 'On a schedule', text: 'Starts at set times, stops when done.', on: true },
          ].map((o) => (
            <div key={o.title} className={cn('flex gap-2.5 rounded-[var(--radius-control)] border p-3', o.on ? 'border-night bg-night-soft/60' : 'border-line')}>
              <span className={cn('mt-0.5 grid size-4 shrink-0 place-items-center rounded-full border-2', o.on ? 'border-night' : 'border-line')}>
                {o.on && <span className="size-1.5 rounded-full bg-night-fill" />}
              </span>
              <span className="min-w-0">
                <span className="block text-[13px] font-medium text-ink">{o.title}</span>
                <span className="block text-[11.5px] leading-snug text-ink-3">{o.text}</span>
              </span>
            </div>
          ))}
        </div>

        <p className="mt-4 text-[11.5px] font-medium text-ink-2">How to schedule it</p>
        <div className="mt-1 overflow-hidden">
          <MockSegmented items={['Daily at set times', 'Every few hours', 'Custom cron']} active={2} />
        </div>
        <p className="mt-3 text-[11.5px] font-medium text-ink-2">Cron expression</p>
        <p className="mt-1 rounded-[var(--radius-control)] border border-night px-2.5 py-1.5 font-mono text-[13px] text-ink ring-2 ring-night/15">0 */4 * * *</p>

        <div className="mt-3 rounded-[var(--radius-control)] bg-paper px-3.5 py-3">
          <div className="flex gap-2.5">
            <CalendarClock className="mt-0.5 size-4 shrink-0 text-night" />
            <div className="text-[12.5px]">
              <p className="font-medium text-ink">Every 4 hours</p>
              <p className="text-ink-3">Next run at 16:00, in 1 h 12 min.</p>
            </div>
          </div>
          <RunStrip />
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 border-t border-line-soft pt-4 sm:grid-cols-2">
          <div>
            <p className="text-[11.5px] font-medium text-ink-2">Each run takes about</p>
            <p className="mt-1 rounded-[var(--radius-control)] border border-line px-2.5 py-1.5 text-[12.5px] text-ink">50 minutes</p>
          </div>
          <div className="flex items-start gap-2.5 sm:pt-4">
            <Toggle on className="mt-0.5" />
            <span className="text-[12.5px]">
              <span className="block font-medium text-ink">Retry a failed run</span>
              <span className="block text-ink-3">Starts the run again right after a crash.</span>
            </span>
          </div>
        </div>
      </Card>
    </Mock>
  )
}
