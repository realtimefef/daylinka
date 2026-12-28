import { useCallback, useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { CalendarClock, Plus } from 'lucide-react'
import { Button, EmptyState, PageHeader, Panel, PanelHeader, Segmented, toast } from '@/components/ui'
import { useDaily, type TimeBlock } from '@/store/daily'
import { dateKey } from '@/lib/utils'
import { BlockDialog, type BlockEditor } from './BlockDialog'
import { DateNav, type PlannerView } from './DateNav'
import { DayStats } from './DayStats'
import { Priorities } from './Priorities'
import { WeekView } from './WeekView'
import { FOCUS_TIMER_ID, FocusTimer } from './focus/FocusTimer'
import { JournalPanel } from './journal/JournalPanel'
import { DayTimeline } from './timeline/DayTimeline'
import { DAY_MINS, defaultSlot, fmtRange, isDateKey, prefersReducedMotion } from './lib'

export default function DailyPage() {
  const [params, setParams] = useSearchParams()
  const raw = params.get('date')
  const date = isDateKey(raw) ? raw : dateKey()
  const view: PlannerView = params.get('view') === 'week' ? 'week' : 'day'
  const blocks = useDaily((s) => s.blocks)
  const [editor, setEditor] = useState<BlockEditor>(null)
  const dayBlocks = useMemo(() => blocks.filter((b) => b.date === date).sort((a, b) => a.start - b.start), [blocks, date])

  const update = useCallback(
    (patch: { date?: string; view?: PlannerView }) => {
      const next = new URLSearchParams(params)
      const d = patch.date ?? date
      const v = patch.view ?? view
      if (d === dateKey()) next.delete('date')
      else next.set('date', d)
      if (v === 'week') next.set('view', 'week')
      else next.delete('view')
      setParams(next, { replace: true })
    },
    [params, setParams, date, view],
  )

  const planAt = (start: number) => setEditor({ defaults: { date, start, end: Math.min(DAY_MINS, start + 60) } })
  const planNew = () => setEditor({ defaults: { date, ...defaultSlot(date) } })
  const edit = (block: TimeBlock) => setEditor({ block })
  const closeEditor = useCallback(() => setEditor(null), [])

  // Quick actions: ?new=1 opens the new-block dialog, ?focus=1 jumps to the timer and starts it
  useEffect(() => {
    const wantsNew = params.get('new') === '1'
    const wantsFocus = params.get('focus') === '1'
    if (!wantsNew && !wantsFocus) return
    if (wantsNew) setEditor({ defaults: { date, ...defaultSlot(date) } })
    if (wantsFocus) {
      const store = useDaily.getState()
      if (store.timer.status !== 'running') {
        if (store.timer.phase !== 'focus') store.skipPhase()
        store.startTimer()
        toast('Focus timer started', { description: `${store.focusSettings.focusMins} minutes. Pause or skip it from the timer.` })
      }
      requestAnimationFrame(() =>
        document.getElementById(FOCUS_TIMER_ID)?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' }),
      )
    }
    const next = new URLSearchParams(params)
    next.delete('new')
    next.delete('focus')
    setParams(next, { replace: true })
  }, [params, setParams, date])

  return (
    <>
      <PageHeader
        title="Daily planner"
        description="Plan your day in time blocks, protect focus time and close the day with a short review."
        actions={
          <>
            <Segmented<PlannerView>
              label="Planner view"
              value={view}
              onChange={(v) => update({ view: v })}
              items={[
                { value: 'day', label: 'Day' },
                { value: 'week', label: 'Week' },
              ]}
            />
            <Button icon={<Plus className="size-4" />} onClick={planNew}>
              Plan a block
            </Button>
          </>
        }
      >
        <DateNav date={date} view={view} onChange={(d) => update({ date: d })} />
      </PageHeader>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_21rem]">
        <Panel className="min-w-0 overflow-hidden">
          {view === 'day' ? (
            <>
              <PanelHeader
                title="Timeline"
                description={
                  dayBlocks.length
                    ? `${dayBlocks.length} blocks, ${fmtRange(dayBlocks[0]!.start, Math.max(...dayBlocks.map((b) => b.end)))}. Click an empty slot to plan, drag to move.`
                    : 'Click an empty slot to plan a block there.'
                }
              />
              {dayBlocks.length === 0 && (
                <EmptyState
                  className="border-b border-line-soft py-6"
                  icon={<CalendarClock className="size-5" />}
                  title="Nothing planned for this day"
                  description="Plan your first block, or click a time on the timeline below."
                  action={
                    <Button size="sm" onClick={planNew}>
                      Plan a block
                    </Button>
                  }
                />
              )}
              <DayTimeline date={date} blocks={dayBlocks} onCreateAt={(start) => planAt(start)} onEdit={edit} />
            </>
          ) : (
            <>
              <PanelHeader title="Week" description="Click a day to open it, or a block to edit it." />
              <WeekView date={date} blocks={blocks} onPickDay={(d) => update({ date: d, view: 'day' })} onEdit={edit} />
            </>
          )}
        </Panel>

        <div className="flex min-w-0 flex-col gap-6">
          <Priorities date={date} />
          <FocusTimer />
          <DayStats date={date} blocks={dayBlocks} />
        </div>
      </div>

      <div className="mt-6">
        <JournalPanel date={date} onPickDate={(d) => update({ date: d, view: 'day' })} />
      </div>

      <BlockDialog editor={editor} onClose={closeEditor} />
    </>
  )
}
