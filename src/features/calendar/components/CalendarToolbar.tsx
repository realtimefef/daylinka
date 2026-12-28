import { ChevronLeft, ChevronRight, Download } from 'lucide-react'
import { Button, IconButton, Segmented } from '@/components/ui'
import type { CalendarView } from '../dates'

const STEP_LABEL: Record<CalendarView, [string, string]> = {
  month: ['Previous month', 'Next month'],
  week: ['Previous week', 'Next week'],
  day: ['Previous day', 'Next day'],
}

interface Props {
  view: CalendarView
  title: string
  onView: (view: CalendarView) => void
  onStep: (dir: 1 | -1) => void
  onToday: () => void
  onExport: () => void
}

export function CalendarToolbar({ view, title, onView, onStep, onToday, onExport }: Props) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-line-soft px-3 py-3 sm:px-4">
      <div className="flex items-center gap-1">
        <Button size="sm" variant="secondary" onClick={onToday}>
          Today
        </Button>
        <IconButton label={STEP_LABEL[view][0]} size="icon-sm" onClick={() => onStep(-1)}>
          <ChevronLeft className="size-4" />
        </IconButton>
        <IconButton label={STEP_LABEL[view][1]} size="icon-sm" onClick={() => onStep(1)}>
          <ChevronRight className="size-4" />
        </IconButton>
      </div>
      <h2 className="heading min-w-0 flex-1 truncate text-[16px] text-ink sm:text-[17px]" aria-live="polite">
        {title}
      </h2>
      <div className="flex items-center gap-2">
        <Segmented<CalendarView>
          size="sm"
          label="Calendar view"
          value={view}
          onChange={onView}
          items={[
            { value: 'month', label: 'Month' },
            { value: 'week', label: 'Week' },
            { value: 'day', label: 'Day' },
          ]}
        />
        <Button size="sm" variant="secondary" icon={<Download className="size-3.5" aria-hidden />} onClick={onExport} title="Download the events in view as an .ics file">
          <span className="hidden sm:inline">Export .ics</span>
          <span className="sr-only sm:hidden">Export .ics</span>
        </Button>
      </div>
    </div>
  )
}
