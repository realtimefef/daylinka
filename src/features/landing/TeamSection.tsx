import { AlertTriangle, CheckCircle2, Sparkles, TrendingUp } from 'lucide-react'
import { Avatar } from '@/components/ui'
import { SERIES } from '@/components/charts/Charts'
import { MoreLinks } from './MoreLinks'

const reports = [
  {
    name: 'Paige Sullivan',
    color: SERIES[3],
    time: '09:12',
    done: 'Finished the saved cards form and wrote tests for the error states.',
    next: 'Polish loading states and get the PR reviewed.',
    blocker: '',
  },
  {
    name: 'Ryan Mitchell',
    color: SERIES[2],
    time: '09:31',
    done: 'Backfilled 70% of order events into the new warehouse schema.',
    next: 'Finish the backfill and verify row counts.',
    blocker: 'Staging database is slow; the backfill keeps timing out.',
  },
  {
    name: 'Megan Taylor',
    color: SERIES[4],
    time: '10:04',
    done: 'Ran three usability sessions on the new onboarding.',
    next: 'Turn the findings into three recommendations.',
    blocker: '',
  },
]

const insights = [
  'Meetings took 31% of tracked time this week, up from 22%.',
  'Paige closed the most tasks this week: 9, all before their due date.',
  'One blocker has been open for 2 days. It’s assigned to Dana.',
]

export function TeamSection() {
  return (
    <section id="team" className="scroll-mt-20 border-t border-line">
      <div className="mx-auto max-w-[1240px] px-5 py-20 sm:px-8 lg:py-28">
        <div className="max-w-[760px]">
          <h2 className="display text-[36px] text-ink sm:text-[46px]">Know where the team stands without another meeting.</h2>
          <p className="mt-5 max-w-[58ch] text-[16.5px] leading-relaxed text-ink-2">
            Everyone posts a two-minute daily report, drafted for them from what they actually did. Daylinka reads the reports, tasks, focus time and meetings together and tells
            you what changed.
          </p>
          <MoreLinks
            className="mt-6"
            links={[
              { to: '/product/daily-reports', label: 'Daily reports' },
              { to: '/product/analytics', label: 'Analytics' },
              { to: '/product/assistant', label: 'Assistant' },
              { to: '/solutions/remote-teams', label: 'For remote teams' },
            ]}
          />
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
          <div className="rounded-[var(--radius-showcase)] border border-line bg-surface">
            <div className="flex items-center justify-between border-b border-line-soft px-6 py-4">
              <p className="heading text-[16px] text-ink">Daily reports, today</p>
              <p className="tnum text-[13px] text-ink-3">7 of 9 in, 2 due by 10:30</p>
            </div>
            <ul className="divide-y divide-line-soft">
              {reports.map((r) => (
                <li key={r.name} className="grid grid-cols-[auto_minmax(0,1fr)] gap-4 px-6 py-5">
                  <Avatar name={r.name} size={36} color={r.color} />
                  <div className="min-w-0">
                    <p className="text-[14.5px] font-semibold text-ink">
                      {r.name} <span className="tnum ml-1 font-normal text-ink-3">{r.time}</span>
                    </p>
                    <dl className="mt-2 grid grid-cols-1 gap-1.5 text-[14px] text-ink-2 sm:grid-cols-[4.5rem_minmax(0,1fr)]">
                      <dt className="text-ink-3">Done</dt>
                      <dd>{r.done}</dd>
                      <dt className="text-ink-3">Next</dt>
                      <dd>{r.next}</dd>
                      {r.blocker && (
                        <>
                          <dt className="flex items-center gap-1 text-critical-text">
                            <AlertTriangle className="size-3.5" aria-hidden />
                            Blocked
                          </dt>
                          <dd className="text-ink">{r.blocker}</dd>
                        </>
                      )}
                    </dl>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col gap-6">
            <div className="rounded-[var(--radius-panel)] border border-line bg-surface p-6">
              <p className="heading flex items-center gap-2 text-[16px] text-ink">
                <TrendingUp className="size-4 text-night" aria-hidden />
                Daily analysis
              </p>
              <ul className="mt-4 flex flex-col gap-3 text-[14.5px] text-ink-2">
                {insights.map((i) => (
                  <li key={i} className="flex gap-2.5">
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-ink-3" aria-hidden />
                    {i}
                  </li>
                ))}
              </ul>
            </div>

            <div className="on-dark rounded-[var(--radius-panel)] bg-night-deep p-6 text-white">
              <p className="flex items-center gap-2 text-[14px] font-semibold">
                <Sparkles className="size-4 text-dawn" aria-hidden />
                Assistant
              </p>
              <div className="mt-4 flex flex-col gap-3 text-[14px]">
                <p className="self-end rounded-[12px] rounded-br-sm bg-white/12 px-3.5 py-2">Draft my daily report and plan two hours of focus after lunch.</p>
                <p className="rounded-[12px] rounded-bl-sm bg-white/[0.06] px-3.5 py-2 text-white/85">
                  Drafted from 3 finished tasks and 95 minutes of focus. I also blocked 13:30–15:30 for deep work. Want me to submit the report?
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
