import { useId } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button, IconButton, Input } from '@/components/ui'
import { dateKey, fmtDate, parseDateKey } from '@/lib/utils'
import { isDateKey, shiftDate, weekKeys } from './lib'

export type PlannerView = 'day' | 'week'

function title(date: string, view: PlannerView) {
  if (view === 'week') {
    const keys = weekKeys(date)
    const first = parseDateKey(keys[0]!)
    const last = parseDateKey(keys[6]!)
    const sameMonth = first.getMonth() === last.getMonth()
    return `${fmtDate(first, { month: 'long', day: 'numeric' })}–${fmtDate(last, sameMonth ? { day: 'numeric' } : { month: 'long', day: 'numeric' })}`
  }
  return fmtDate(parseDateKey(date), { weekday: 'long', month: 'long', day: 'numeric' })
}

export function DateNav({ date, view, onChange }: { date: string; view: PlannerView; onChange: (date: string) => void }) {
  const id = useId()
  const today = dateKey()
  const step = view === 'week' ? 7 : 1
  const unit = view === 'week' ? 'week' : 'day'
  const atToday = view === 'week' ? weekKeys(today).includes(date) : date === today

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
      <div className="flex items-center gap-1">
        <IconButton variant="secondary" size="icon-sm" label={`Previous ${unit}`} onClick={() => onChange(shiftDate(date, -step))}>
          <ChevronLeft className="size-4" />
        </IconButton>
        <Button variant="secondary" size="sm" onClick={() => onChange(today)} disabled={atToday && date === today}>
          Today
        </Button>
        <IconButton variant="secondary" size="icon-sm" label={`Next ${unit}`} onClick={() => onChange(shiftDate(date, step))}>
          <ChevronRight className="size-4" />
        </IconButton>
      </div>
      <h2 className="heading min-w-0 text-[18px] text-ink" aria-live="polite">
        {title(date, view)}
        {view === 'day' && date === today && <span className="ml-2 align-middle text-[13px] font-medium text-dawn-text">Today</span>}
      </h2>
      <label htmlFor={id} className="sr-only">
        Go to date
      </label>
      <div className="w-[10rem] sm:ml-auto">
        <Input id={id} type="date" value={date} onChange={(e) => isDateKey(e.target.value) && onChange(e.target.value)} className="h-8! text-[13px]!" />
      </div>
    </div>
  )
}
