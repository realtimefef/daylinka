import { Panel, PanelHeader, Segmented } from '@/components/ui'
import { useCalendarPrefs } from '@/store/calendar'
import type { CalendarView } from '../dates'
import type { CalEvent } from '../events'
import type { SourceMeta } from '../sources'

/** Legend and filter in one: each source's color, name and count in view, with a checkbox. */
export function SourceFilter({ sources, events, view, showTeamScope }: { sources: SourceMeta[]; events: CalEvent[]; view: CalendarView; showTeamScope: boolean }) {
  const { hidden, toggleSource, teamScope, setTeamScope } = useCalendarPrefs()
  return (
    <Panel>
      <PanelHeader title="Show on calendar" />
      <fieldset className="flex flex-col px-3 py-2">
        <legend className="sr-only">Sources</legend>
        {sources.map((s) => {
          const count = events.filter((e) => e.source === s.key).length
          const off = hidden.includes(s.key)
          const unavailable = s.key === 'bots' && view === 'month'
          return (
            <label key={s.key} className="flex cursor-pointer items-center gap-3 rounded-md px-2 py-1.5 hover:bg-ink/[0.03]">
              <input type="checkbox" checked={!off} onChange={() => toggleSource(s.key)} className="size-4 rounded border-line accent-[var(--color-night)]" />
              <span className="size-2.5 shrink-0 rounded-sm" style={{ background: s.color, opacity: off ? 0.35 : 1 }} aria-hidden />
              <span className="min-w-0 flex-1">
                <span className={off ? 'block text-[13.5px] text-ink-3' : 'block text-[13.5px] text-ink'}>{s.label}</span>
                {unavailable && <span className="block text-[12px] text-ink-3">{s.hint}</span>}
              </span>
              {!unavailable && <span className="tnum text-[12px] text-ink-3">{count}</span>}
            </label>
          )
        })}
      </fieldset>
      {showTeamScope && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line-soft px-5 py-3">
          <span className="text-[13px] text-ink-2">Team tasks</span>
          <Segmented<'mine' | 'all'>
            size="sm"
            label="Team tasks to show"
            value={teamScope}
            onChange={setTeamScope}
            items={[
              { value: 'mine', label: 'Assigned to me' },
              { value: 'all', label: 'Whole team' },
            ]}
          />
        </div>
      )}
    </Panel>
  )
}
