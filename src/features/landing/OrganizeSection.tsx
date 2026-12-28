import { useMemo, useState, type ReactNode } from 'react'
import { AlertTriangle, CheckCircle2, Clock3 } from 'lucide-react'
import { CalendarHeatmap, RingProgress } from '@/components/charts/Charts'
import { Segmented } from '@/components/ui'
import { addDays, dateKey } from '@/lib/utils'
import type { Persona } from '@/store/auth'
import { MoreLinks } from './MoreLinks'

interface Row {
  title: string
  meta: string
  state?: { tone: 'good' | 'warn' | 'critical'; text: string }
}

const previews: Record<Persona, { heading: string; intro: string; lists: { title: string; rows: Row[] }[]; figure: { label: string; value: string } }> = {
  student: {
    heading: 'For students',
    intro: 'Your timetable, every assignment and exam countdown in one list, plus a GPA calculator that answers “what do I need on the final?”',
    figure: { label: 'Current GPA', value: '3.62' },
    lists: [
      {
        title: 'Due this week',
        rows: [
          { title: 'Lab report: enzyme kinetics', meta: 'Biology 201', state: { tone: 'warn', text: 'Due tomorrow' } },
          { title: 'Problem set 6', meta: 'Linear algebra', state: { tone: 'good', text: 'Submitted' } },
          { title: 'Essay outline', meta: 'Modern history', state: { tone: 'critical', text: 'Overdue by 1 day' } },
        ],
      },
      {
        title: 'Exams',
        rows: [
          { title: 'Data structures midterm', meta: 'Hall B, 09:00', state: { tone: 'warn', text: 'In 9 days' } },
          { title: 'Statistics quiz', meta: 'Room 114, 14:00', state: { tone: 'good', text: 'In 16 days' } },
        ],
      },
    ],
  },
  business: {
    heading: 'For business',
    intro: 'A client pipeline, projects with budget burn, invoices that know when they are overdue, and a team directory, next to the rooms you sell in.',
    figure: { label: 'Paid this month', value: '$48.2k' },
    lists: [
      {
        title: 'Invoices',
        rows: [
          { title: 'INV-1042, Harbor & Pine', meta: '$12,400', state: { tone: 'good', text: 'Paid' } },
          { title: 'INV-1043, Lumen Studio', meta: '$6,850', state: { tone: 'critical', text: 'Overdue by 4 days' } },
          { title: 'INV-1044, Northwind Labs', meta: '$9,200', state: { tone: 'warn', text: 'Due in 6 days' } },
        ],
      },
      {
        title: 'Projects',
        rows: [
          { title: 'Mobile checkout redesign', meta: '72% done, 64% of budget', state: { tone: 'good', text: 'On track' } },
          { title: 'Data warehouse migration', meta: '41% done, 93% of budget', state: { tone: 'warn', text: 'Budget at risk' } },
        ],
      },
    ],
  },
  personal: {
    heading: 'For personal life',
    intro: 'Bills that roll forward when you pay them, documents that warn you before they expire, and the birthdays you would rather not forget.',
    figure: { label: 'Bills this month', value: '$1,284' },
    lists: [
      {
        title: 'Bills',
        rows: [
          { title: 'Rent', meta: '$950, autopay', state: { tone: 'good', text: 'Paid' } },
          { title: 'Electricity', meta: '$74', state: { tone: 'warn', text: 'Due in 3 days' } },
          { title: 'Phone plan', meta: '$29', state: { tone: 'warn', text: 'Due in 8 days' } },
        ],
      },
      {
        title: 'Documents',
        rows: [
          { title: 'Passport', meta: 'Ends in 4821', state: { tone: 'critical', text: 'Expires in 41 days' } },
          { title: 'Car insurance', meta: 'Policy ends in 0937', state: { tone: 'good', text: 'Valid until March' } },
        ],
      },
    ],
  },
}

const stateIcon: Record<'good' | 'warn' | 'critical', ReactNode> = {
  good: <CheckCircle2 className="size-3.5 text-good-text" aria-hidden />,
  warn: <Clock3 className="size-3.5 text-warn-text" aria-hidden />,
  critical: <AlertTriangle className="size-3.5 text-critical-text" aria-hidden />,
}

/** Deterministic pseudo-random habit history so the heatmap is stable between renders. */
function useDemoHabitHistory() {
  return useMemo(() => {
    let seed = 7
    const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
    const values: Record<string, number> = {}
    for (let i = 0; i < 16 * 7; i++) {
      const d = addDays(new Date(), -i)
      const weekend = d.getDay() === 0 || d.getDay() === 6
      const r = rand()
      values[dateKey(d)] = r < (weekend ? 0.35 : 0.15) ? 0 : Math.ceil(r * 4)
    }
    return values
  }, [])
}

export function OrganizeSection() {
  const [persona, setPersona] = useState<Persona>('student')
  const p = previews[persona]
  const habits = useDemoHabitHistory()

  return (
    <section id="organize" className="scroll-mt-20">
      <div className="mx-auto max-w-[1240px] px-5 py-20 sm:px-8 lg:py-28">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="display max-w-[18ch] text-[36px] text-ink sm:text-[46px]">One manager that changes with the hat you’re wearing.</h2>
            <p className="mt-5 max-w-[56ch] text-[16.5px] leading-relaxed text-ink-2">
              Switch between student, business and personal mode and the manager rearranges itself. Your tasks, tracker and daily plan come with you.
            </p>
            <MoreLinks
              className="mt-6"
              links={[
                { to: '/product/manager', label: 'Manager' },
                { to: '/solutions/students', label: 'For students' },
                { to: '/solutions/business', label: 'For business' },
                { to: '/solutions/personal', label: 'For personal life' },
              ]}
            />
          </div>
          <Segmented<Persona>
            label="Preview a workspace mode"
            value={persona}
            onChange={setPersona}
            items={[
              { value: 'student', label: 'Student' },
              { value: 'business', label: 'Business' },
              { value: 'personal', label: 'Personal' },
            ]}
          />
        </div>

        <div className="mt-10 grid grid-cols-1 overflow-hidden rounded-[var(--radius-showcase)] border border-line bg-surface lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)]" aria-live="polite">
          <div className="flex flex-col justify-between gap-8 border-b border-line bg-night-soft/60 p-7 lg:border-b-0 lg:border-r">
            <div>
              <h3 className="heading text-[22px] text-ink">{p.heading}</h3>
              <p className="mt-3 text-[15px] leading-relaxed text-ink-2">{p.intro}</p>
            </div>
            <div>
              <p className="text-[13px] text-ink-3">{p.figure.label}</p>
              <p className="tnum text-[56px] font-bold leading-none text-ink stretch-cond">{p.figure.value}</p>
            </div>
          </div>
          <div className="grid grid-cols-1 divide-y divide-line-soft md:grid-cols-2 md:divide-x md:divide-y-0">
            {p.lists.map((list) => (
              <div key={list.title} className="p-6">
                <p className="text-[13.5px] font-semibold text-ink">{list.title}</p>
                <ul className="mt-3 divide-y divide-line-soft">
                  {list.rows.map((r) => (
                    <li key={r.title} className="py-3">
                      <p className="text-[14.5px] text-ink">{r.title}</p>
                      <p className="mt-0.5 flex flex-wrap items-center justify-between gap-2 text-[12.5px] text-ink-3">
                        <span className="tnum">{r.meta}</span>
                        {r.state && (
                          <span className="flex items-center gap-1 text-ink-2">
                            {stateIcon[r.state.tone]}
                            {r.state.text}
                          </span>
                        )}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-10 lg:grid-cols-2">
          <div>
            <h3 className="heading text-[22px] text-ink">Tracker</h3>
            <p className="mt-2 max-w-[48ch] text-[15px] text-ink-2">Check off habits, log spending against budgets, and record sleep, steps and mood. Streaks and charts show the pattern.</p>
            <div className="mt-6 rounded-[var(--radius-panel)] border border-line bg-surface p-5">
              <div className="mb-3 flex items-center justify-between text-[13.5px]">
                <span className="font-medium text-ink">Morning run, last 16 weeks</span>
                <span className="text-ink-3">Current streak 12 days</span>
              </div>
              <CalendarHeatmap values={habits} weeks={16} max={4} ariaLabel="Example habit history over 16 weeks" formatValue={(n) => (n ? `${n} km logged` : 'Skipped')} />
            </div>
          </div>
          <div>
            <h3 className="heading text-[22px] text-ink">Daily planner</h3>
            <p className="mt-2 max-w-[48ch] text-[15px] text-ink-2">Drag your day into time blocks, run focus sessions with a built-in timer, and end with a two-minute journal.</p>
            <div className="mt-6 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-6 rounded-[var(--radius-panel)] border border-line bg-surface p-5">
              <RingProgress value={0.64} size={112} stroke={9} color="var(--color-dawn)" label="Focus session 64% complete">
                <span className="text-center">
                  <span className="tnum block text-[24px] font-bold leading-none stretch-cond">09:02</span>
                  <span className="text-[11.5px] text-ink-3">left</span>
                </span>
              </RingProgress>
              <ol className="flex flex-col gap-2 text-[13.5px]" aria-label="Example day plan">
                {[
                  ['07:45', 'Deep work: thesis chapter 3', 'Focus'],
                  ['09:30', 'Team standup', 'Meeting'],
                  ['12:30', 'Lunch and a walk', 'Break'],
                  ['19:00', 'Study block for midterm', 'Study'],
                ].map(([t, label, cat]) => (
                  <li key={t} className="grid grid-cols-[3rem_minmax(0,1fr)_auto] gap-3 border-b border-line-soft pb-2 last:border-0">
                    <span className="tnum text-ink-3">{t}</span>
                    <span className="truncate text-ink">{label}</span>
                    <span className="text-ink-3">{cat}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
