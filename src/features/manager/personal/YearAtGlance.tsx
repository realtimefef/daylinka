import { Panel, PanelHeader } from '@/components/ui'
import type { ImportantDate } from '@/store/manager'
import { cn } from '@/lib/utils'
import { MONTHS } from '../lib'

/** Twelve months starting with this one, each with the dates that fall in it. */
export function YearAtGlance({ dates, now, onPick }: { dates: ImportantDate[]; now: Date; onPick: (date: ImportantDate) => void }) {
  const start = now.getMonth()
  const months = Array.from({ length: 12 }, (_, i) => (start + i) % 12)

  return (
    <Panel>
      <PanelHeader title="Year at a glance" description="The next 12 months" />
      <ol className="divide-y divide-line-soft">
        {months.map((m, i) => {
          const inMonth = dates.filter((d) => d.month === m + 1).sort((a, b) => a.day - b.day)
          return (
            <li key={m} className="flex gap-3 px-5 py-2.5">
              <span className={cn('w-20 shrink-0 text-[13px]', i === 0 ? 'font-medium text-ink' : 'text-ink-3')}>
                {MONTHS[m]!.slice(0, 3)}
                {i === 0 && <span className="sr-only"> (this month)</span>}
              </span>
              {inMonth.length === 0 ? (
                <span className="text-[13px] text-ink-3">Nothing</span>
              ) : (
                <ul className="flex min-w-0 flex-1 flex-col gap-0.5">
                  {inMonth.map((d) => (
                    <li key={d.id} className="flex min-w-0 items-baseline gap-2 text-[13px]">
                      <span className="tnum w-5 shrink-0 text-right text-ink-3">{d.day}</span>
                      <button type="button" onClick={() => onPick(d)} className="truncate text-left text-ink-2 hover:text-night hover:underline">
                        {d.name}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          )
        })}
      </ol>
    </Panel>
  )
}
