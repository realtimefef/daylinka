import type { BlockCategory } from '@/store/daily'
import { BLOCK_COLORS, BLOCK_LABELS } from '../catalog'

const days: { who: string; text: string; plan: [time: string, title: string, category: BlockCategory][] }[] = [
  {
    who: 'A student before a midterm',
    text: 'Classes are fixed, so the plan fills the gaps: revision in focus rounds, a run to clear the head, and an early night written into the day.',
    plan: [
      ['08:00', 'Statistics practice set', 'study'],
      ['10:30', 'STAT 140 lecture', 'meeting'],
      ['13:00', 'Revision, three focus rounds', 'focus'],
      ['17:30', 'Run by the river', 'health'],
      ['22:30', 'Lights out', 'personal'],
    ],
  },
  {
    who: 'An engineer with a release on Thursday',
    text: 'Meetings go in first, then the longest free stretch becomes deep work. Three priorities keep the rest of the requests waiting their turn.',
    plan: [
      ['09:30', 'Team standup', 'meeting'],
      ['10:00', 'Deep work: saved cards form', 'focus'],
      ['12:00', 'Lunch and a walk', 'break'],
      ['14:15', 'Write tests for checkout', 'focus'],
      ['16:00', 'Client review', 'meeting'],
    ],
  },
  {
    who: 'A freelancer juggling clients',
    text: 'Each client gets a block, admin gets one, and the journal at the end of the day notes what to start with tomorrow.',
    plan: [
      ['08:30', 'Fernhill brand guidelines', 'focus'],
      ['11:00', 'Invoices and email', 'personal'],
      ['13:30', 'Lumenwell portal call', 'meeting'],
      ['14:30', 'Saltmarsh microsite', 'focus'],
      ['18:00', 'Gym', 'health'],
    ],
  },
]

/** Three typical days in the planner, as the blocks people actually plan. */
export function SampleDays() {
  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-3">
      {days.map((d) => (
        <div key={d.who}>
          <h3 className="heading text-[19px] text-ink">{d.who}</h3>
          <p className="mt-2 text-[14.5px] leading-relaxed text-ink-2">{d.text}</p>
          <ol className="mt-5 flex flex-col gap-1.5">
            {d.plan.map(([time, title, c]) => (
              <li
                key={time}
                className="grid grid-cols-[3rem_minmax(0,1fr)] items-center gap-3 rounded-[var(--radius-control)] border-l-[3px] bg-surface py-2 pl-3 pr-3 text-[14px]"
                style={{ borderLeftColor: BLOCK_COLORS[c] }}
              >
                <span className="tnum text-[13px] text-ink-3">{time}</span>
                <span className="flex min-w-0 items-baseline justify-between gap-2">
                  <span className="truncate text-ink">{title}</span>
                  <span className="shrink-0 text-[12px] text-ink-3">{BLOCK_LABELS[c]}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      ))}
    </div>
  )
}
