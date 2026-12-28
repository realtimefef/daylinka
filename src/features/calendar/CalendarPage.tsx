import { useCallback, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { CalendarPlus, Video } from 'lucide-react'
import { Button, PageHeader, Panel, toast } from '@/components/ui'
import { MenuItem } from '@/components/ui/Popover'
import type { Persona } from '@/store/auth'
import { useCalendarPrefs } from '@/store/calendar'
import { useNow } from '@/lib/hooks'
import { addDays, dateKey, fmtClock, parseDateKey } from '@/lib/utils'
import { daysIn, minutesOf, rangeFor, rangeTitle, startOfDay, step, type CalendarView } from './dates'
import { sourcesFor } from './sources'
import { useCalendarEvents } from './useCalendarEvents'
import { downloadIcs } from './ics'
import { AgendaList } from './components/AgendaList'
import { BlockDialog, type BlockDraft } from './components/BlockDialog'
import { CalendarToolbar } from './components/CalendarToolbar'
import { EventDetails } from './components/EventDetails'
import { FloatingPanel, anchorAt, anchorOf, type Anchor } from './components/FloatingPanel'
import { MonthView } from './components/MonthView'
import { SessionDialog, type SessionDraft } from './components/SessionDialog'
import { SourceFilter } from './components/SourceFilter'
import { TimeGrid } from './components/TimeGrid'

type PopoverState = { kind: 'event'; id: string; anchor: Anchor } | { kind: 'slot'; at: Date; anchor: Anchor } | null
type DialogState = { kind: 'block'; draft: BlockDraft } | { kind: 'session'; draft: SessionDraft } | null

const DESCRIPTION: Record<Persona, string> = {
  student: 'Classes, exams and assignment deadlines next to your sessions and planned blocks.',
  business: 'Sessions, team tasks, invoices, bills and bot runs next to your planned blocks.',
  personal: 'Bills, important dates and sessions next to your planned blocks.',
}

const slotLabel = new Intl.DateTimeFormat(undefined, { weekday: 'short', month: 'short', day: 'numeric' })

/** A sensible start for "add" on a day: the next half hour today, otherwise 09:00. */
function defaultStart(day: Date, now: Date) {
  const at = startOfDay(day)
  const isToday = dateKey(day) === dateKey(now)
  const next = Math.ceil((minutesOf(now) + 1) / 30) * 30
  at.setMinutes(isToday && next < 23 * 60 ? Math.max(next, 0) : 9 * 60)
  return at
}

function initialDate(param: string | null) {
  return param && /^\d{4}-\d{2}-\d{2}$/.test(param) ? parseDateKey(param) : startOfDay(new Date())
}

export default function CalendarPage() {
  const now = useNow(30000)
  const [params] = useSearchParams()
  const { view: savedView, setView } = useCalendarPrefs()
  const paramView = params.get('view')
  const [view, setLocalView] = useState<CalendarView>(paramView === 'month' || paramView === 'week' || paramView === 'day' ? paramView : savedView)
  const [anchor, setAnchor] = useState(() => initialDate(params.get('date')))
  const [selected, setSelected] = useState(() => initialDate(params.get('date')))
  const [popover, setPopover] = useState<PopoverState>(null)
  const [dialog, setDialog] = useState<DialogState>(null)

  const range = useMemo(() => rangeFor(view, anchor), [view, anchor])
  const days = useMemo(() => daysIn(range), [range])
  const { all, visible, mode } = useCalendarEvents(range, view, now)
  const sources = sourcesFor(mode)
  const todayKey = dateKey(now)
  const closePopover = useCallback(() => setPopover(null), [])

  const changeView = (next: CalendarView) => {
    setLocalView(next)
    setView(next)
    setAnchor(selected)
  }
  const move = (dir: 1 | -1) => {
    const next = step(view, anchor, dir)
    setAnchor(next)
    if (view === 'month') {
      const today = startOfDay(now)
      setSelected(today.getMonth() === next.getMonth() && today.getFullYear() === next.getFullYear() ? today : new Date(next.getFullYear(), next.getMonth(), 1))
    } else setSelected(view === 'week' ? addDays(selected, 7 * dir) : next)
  }
  const goToday = () => {
    const today = startOfDay(now)
    setAnchor(today)
    setSelected(today)
  }
  const selectDay = (day: Date) => {
    setSelected(startOfDay(day))
    if (view === 'day') setAnchor(startOfDay(day))
  }

  const planAt = (at: Date) => {
    setPopover(null)
    const start = minutesOf(at)
    setDialog({ kind: 'block', draft: { date: dateKey(at), start, end: Math.min(1440, start + 60) } })
  }
  const scheduleAt = (at: Date) => {
    setPopover(null)
    setDialog({ kind: 'session', draft: { start: at } })
  }

  const exportRange = () => {
    if (!visible.length) {
      toast('Nothing to export', { tone: 'warning', description: 'There are no events in this range with the sources you have turned on.' })
      return
    }
    const last = addDays(range.end, -1)
    const title = rangeTitle(view, anchor)
    downloadIcs(visible, `daylinka-calendar-${dateKey(range.start)}-to-${dateKey(last)}.ics`, `Daylinka, ${title}`)
    toast('Calendar exported', { tone: 'success', description: `${visible.length} event${visible.length === 1 ? '' : 's'} from ${title}, saved as an .ics file.` })
  }

  const openEvent = (event: { id: string }, el: HTMLElement) => setPopover({ kind: 'event', id: event.id, anchor: anchorOf(el) })
  const popEvent = popover?.kind === 'event' ? visible.find((e) => e.id === popover.id) : undefined

  return (
    <>
      <PageHeader
        title="Calendar"
        description={DESCRIPTION[mode]}
        actions={
          <>
            <Button variant="secondary" icon={<CalendarPlus className="size-4" aria-hidden />} onClick={() => planAt(defaultStart(selected, now))}>
              Plan a time block
            </Button>
            <Button icon={<Video className="size-4" aria-hidden />} onClick={() => scheduleAt(defaultStart(selected, now))}>
              Schedule a session
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_19rem]">
        <Panel className="min-w-0 overflow-hidden">
          <CalendarToolbar view={view} title={rangeTitle(view, anchor)} onView={changeView} onStep={move} onToday={goToday} onExport={exportRange} />
          {view === 'month' ? (
            <MonthView
              days={days}
              month={anchor.getMonth()}
              events={visible}
              selectedKey={dateKey(selected)}
              todayKey={todayKey}
              onSelectDay={selectDay}
              onOpenEvent={openEvent}
              onAdd={(day, el, point) => setPopover({ kind: 'slot', at: defaultStart(day, now), anchor: point ? anchorAt(point.x, point.y) : anchorOf(el) })}
            />
          ) : (
            <TimeGrid
              days={days}
              events={visible}
              now={now}
              selectedKey={dateKey(selected)}
              onSelectDay={selectDay}
              onOpenEvent={openEvent}
              onSlot={(at, point) => {
                setSelected(startOfDay(at))
                setPopover({ kind: 'slot', at, anchor: anchorAt(point.x, point.y) })
              }}
              onAdd={(day, el) => {
                setSelected(startOfDay(day))
                setPopover({ kind: 'slot', at: defaultStart(day, now), anchor: anchorOf(el) })
              }}
            />
          )}
        </Panel>

        <div className="flex min-w-0 flex-col gap-6">
          <AgendaList
            day={selected}
            events={view === 'month' ? visible.filter((e) => e.source !== 'bots') : visible}
            now={now}
            onOpenEvent={openEvent}
            onPlan={() => planAt(defaultStart(selected, now))}
            onSchedule={() => scheduleAt(defaultStart(selected, now))}
          />
          <SourceFilter sources={sources} events={all} view={view} showTeamScope={mode === 'business'} />
        </div>
      </div>

      {popEvent && popover && (
        <FloatingPanel key={popEvent.id} anchor={popover.anchor} onClose={closePopover} label={popEvent.title}>
          <EventDetails
            event={popEvent}
            onClose={closePopover}
            onEditBlock={(id) => {
              setPopover(null)
              setDialog({ kind: 'block', draft: { blockId: id, date: dateKey(popEvent.start), start: minutesOf(popEvent.start), end: minutesOf(popEvent.end) || 1440 } })
            }}
            onEditSession={(id) => {
              setPopover(null)
              setDialog({ kind: 'session', draft: { sessionId: id, start: popEvent.start } })
            }}
          />
        </FloatingPanel>
      )}

      {popover?.kind === 'slot' && (
        <FloatingPanel key={popover.at.toISOString()} anchor={popover.anchor} onClose={closePopover} label="Add to your calendar" width={280}>
          <p className="text-[12px] text-ink-3">Add at this time</p>
          <p className="heading tnum mt-0.5 text-[15px] text-ink">
            {slotLabel.format(popover.at)}, {fmtClock(minutesOf(popover.at))}
          </p>
          <div className="-mx-1.5 mt-2 flex flex-col">
            <MenuItem icon={<CalendarPlus className="size-4" />} hint="Daily planner" onClick={() => planAt(popover.at)}>
              Plan a time block
            </MenuItem>
            <MenuItem icon={<Video className="size-4" />} hint="Meet" onClick={() => scheduleAt(popover.at)}>
              Schedule a session
            </MenuItem>
          </div>
        </FloatingPanel>
      )}

      {dialog?.kind === 'block' && <BlockDialog draft={dialog.draft} onClose={() => setDialog(null)} />}
      {dialog?.kind === 'session' && <SessionDialog draft={dialog.draft} onClose={() => setDialog(null)} />}
    </>
  )
}
