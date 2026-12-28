import { useId } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button, IconButton, Input } from '@/components/ui'
import { monthKey } from '@/store/tracker'
import { monthLabel, shiftMonth } from '../lib'

export function MonthPicker({ month, onChange }: { month: string; onChange: (month: string) => void }) {
  const id = useId()
  const current = monthKey()
  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="flex items-center">
        <IconButton label="Previous month" size="icon-sm" onClick={() => onChange(shiftMonth(month, -1))}>
          <ChevronLeft className="size-4" />
        </IconButton>
        <h2 className="heading min-w-[9.5rem] px-1 text-center text-[17px] text-ink" aria-live="polite">
          {monthLabel(month)}
        </h2>
        <IconButton label="Next month" size="icon-sm" onClick={() => onChange(shiftMonth(month, 1))}>
          <ChevronRight className="size-4" />
        </IconButton>
      </div>
      <label htmlFor={id} className="sr-only">
        Jump to month
      </label>
      <div className="w-[10.5rem]">
        <Input id={id} type="month" value={month} onChange={(e) => e.target.value && onChange(e.target.value)} className="h-8! text-[13px]!" />
      </div>
      {month !== current && (
        <Button variant="ghost" size="sm" onClick={() => onChange(current)}>
          This month
        </Button>
      )}
    </div>
  )
}
