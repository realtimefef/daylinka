import { useMemo, type ReactNode } from 'react'
import { AlertTriangle, CheckCircle2 } from 'lucide-react'
import { Panel } from '@/components/ui'
import type { Bot } from '@/store/compute'
import { cn, fmtMoney, fmtNumber, relativeTime, sum } from '@/lib/utils'
import { fleetUptime, hourlyBotRate, isScheduled, needsAttention, runtimeHoursThisMonth } from './botMeta'

function Cell({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return (
    <div className={cn('min-w-0 border-line-soft px-5 py-4', className)}>
      <dt className="text-[12.5px] text-ink-3">{label}</dt>
      <dd className="mt-1">{children}</dd>
    </div>
  )
}

const big = 'tnum text-[26px] font-semibold leading-none text-ink stretch-wide'

/** Fleet health in one strip: running, what needs attention, uptime and runtime this month. */
export function BotSummary({ bots, now, onOpen }: { bots: Bot[]; now: Date; onOpen: (id: string) => void }) {
  const minute = Math.floor(now.getTime() / 60000)
  const month = useMemo(() => {
    const at = new Date(minute * 60000)
    const hours = bots.map((b) => runtimeHoursThisMonth(b, at))
    return {
      uptime: fleetUptime(bots, at),
      hours: sum(hours),
      cost: sum(bots.map((b, i) => hours[i]! * hourlyBotRate(b))),
    }
  }, [bots, minute])

  const running = bots.filter((b) => b.status === 'running')
  const always = running.filter((b) => !isScheduled(b)).length
  const attention = bots.filter((b) => needsAttention(b, now.getTime()))

  return (
    <Panel>
      <dl className="grid grid-cols-2 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,1fr)]">
        <Cell label="Running">
          <p className={big}>
            {running.length}
            <span className="ml-1.5 text-[14px] font-normal text-ink-3 [font-stretch:100%]">of {bots.length}</span>
          </p>
          <p className="mt-1.5 text-[12.5px] text-ink-3">
            {always} always on, {running.length - always} on a schedule
          </p>
        </Cell>

        <Cell label="Needs attention" className="border-l">
          {attention.length === 0 ? (
            <p className="flex items-center gap-2 text-[15px] font-medium text-good-text">
              <CheckCircle2 className="size-5" aria-hidden />
              Every bot is healthy
            </p>
          ) : (
            <>
              <p className={cn(big, 'flex items-center gap-2 text-critical-text')}>
                <AlertTriangle className="size-5" aria-hidden />
                {attention.length}
              </p>
              <ul className="mt-1.5 flex flex-col gap-0.5">
                {attention.slice(0, 3).map((b) => (
                  <li key={b.id} className="min-w-0 truncate text-[12.5px]">
                    <button type="button" onClick={() => onOpen(b.id)} className="font-medium text-ink hover:underline">
                      {b.name}
                    </button>
                    <span className="text-ink-3">
                      {b.status === 'failed'
                        ? ` failed${b.lastCrashAt ? ` ${relativeTime(b.lastCrashAt)}` : ''}`
                        : ` restarted after a crash ${b.lastCrashAt ? relativeTime(b.lastCrashAt) : ''}`}
                    </span>
                  </li>
                ))}
                {attention.length > 3 && <li className="text-[12.5px] text-ink-3">and {attention.length - 3} more</li>}
              </ul>
            </>
          )}
        </Cell>

        <Cell label="Uptime this month" className="border-t lg:border-l lg:border-t-0">
          <p className={big}>{month.uptime.percent === null ? 'No data' : `${month.uptime.percent.toFixed(2)}%`}</p>
          <p className="mt-1.5 text-[12.5px] text-ink-3">
            Across {month.uptime.counted} {month.uptime.counted === 1 ? 'bot' : 'bots'} that are switched on
          </p>
        </Cell>

        <Cell label="Runtime this month" className="border-l border-t lg:border-t-0">
          <p className={big}>
            {fmtNumber(Math.round(month.hours))}
            <span className="ml-1 text-[14px] font-normal text-ink-3 [font-stretch:100%]">hours</span>
          </p>
          <p className="tnum mt-1.5 text-[12.5px] text-ink-3">About {fmtMoney(Math.round(month.cost * 100) / 100)} so far</p>
        </Cell>
      </dl>
    </Panel>
  )
}
