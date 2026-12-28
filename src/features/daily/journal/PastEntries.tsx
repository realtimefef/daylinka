import { useMemo, useState } from 'react'
import { NotebookPen } from 'lucide-react'
import { Button, EmptyState, PanelHeader } from '@/components/ui'
import { ENERGY_LABELS, useDaily } from '@/store/daily'
import { MOOD_LABELS } from '@/store/tracker'
import { cn, fmtDate, parseDateKey } from '@/lib/utils'

const PAGE = 6

export function PastEntries({ selected, onPick }: { selected: string; onPick: (date: string) => void }) {
  const journal = useDaily((s) => s.journal)
  const [limit, setLimit] = useState(PAGE)
  const entries = useMemo(() => Object.values(journal).sort((a, b) => b.date.localeCompare(a.date)), [journal])

  return (
    <div className="flex min-w-0 flex-col">
      <PanelHeader title="Past reviews" description={entries.length ? `${entries.length} days reviewed` : undefined} />
      {entries.length === 0 ? (
        <EmptyState
          icon={<NotebookPen className="size-5" />}
          title="No reviews yet"
          description="Save your first end-of-day review and it will be listed here."
        />
      ) : (
        <>
          <ul className="divide-y divide-line-soft">
            {entries.slice(0, limit).map((e) => {
              const active = e.date === selected
              return (
                <li key={e.date}>
                  <button
                    type="button"
                    aria-current={active ? 'date' : undefined}
                    onClick={() => onPick(e.date)}
                    className={cn('relative block w-full px-5 py-3 text-left transition-colors', active ? 'bg-night-soft/50' : 'hover:bg-paper')}
                  >
                    {active && <span className="absolute inset-y-2 left-0 w-[3px] rounded-r bg-night-fill" aria-hidden />}
                    <span className="flex flex-wrap items-baseline justify-between gap-x-3">
                      <span className="text-[13.5px] font-medium text-ink">{fmtDate(parseDateKey(e.date), { weekday: 'short', month: 'short', day: 'numeric' })}</span>
                      <span className="text-[12px] text-ink-3">
                        Mood {MOOD_LABELS[e.mood].toLowerCase()}, energy {ENERGY_LABELS[e.energy].toLowerCase()}
                      </span>
                    </span>
                    {(e.wentWell || e.notes) && <span className="mt-1 line-clamp-2 block text-[13px] text-ink-2">{e.wentWell || e.notes}</span>}
                  </button>
                </li>
              )
            })}
          </ul>
          {entries.length > limit && (
            <div className="border-t border-line-soft px-5 py-2.5">
              <Button variant="ghost" size="sm" onClick={() => setLimit(limit + PAGE)}>
                Show {Math.min(PAGE, entries.length - limit)} more
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
