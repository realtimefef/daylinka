import type { ReactNode } from 'react'
import { AlertTriangle, Bot, CheckCircle2, ChevronLeft, ChevronRight, Copy, Download, Hash, Lightbulb, Printer, Send, TrendingUp } from 'lucide-react'
import { BarChart, LineChart } from '@/components/charts/Charts'
import { Progress, StatusPill, type Status } from '@/components/ui'
import { AppFrame } from '@/features/site/blocks'
import { cn } from '@/lib/utils'
import { person, type PersonKey } from './data'
import { Chip, Face, FloatCard, Layered } from './primitives'

/* ------------------------------------------------------------------ */
/* Local pieces                                                        */
/* ------------------------------------------------------------------ */

/** Segmented control as drawn in the app's analytics header. */
function Seg({ items, active }: { items: string[]; active: string }) {
  return (
    <span className="inline-flex shrink-0 rounded-[var(--radius-control)] bg-ink/[0.06] p-0.5 text-[11.5px]">
      {items.map((i) => (
        <span key={i} className={cn('rounded-[6px] px-2 py-1', i === active ? 'bg-surface font-medium text-ink shadow-sm' : 'text-ink-3')}>
          {i}
        </span>
      ))}
    </span>
  )
}

function Stat({ label, value, sub, className }: { label: string; value: ReactNode; sub?: ReactNode; className?: string }) {
  return (
    <div className={cn('min-w-0 px-3.5 py-3 sm:px-4', className)}>
      <p className="truncate text-[11.5px] text-ink-3">{label}</p>
      <p className="tnum mt-1 text-[19px] font-semibold leading-none text-ink stretch-wide sm:text-[21px]">{value}</p>
      {sub && <p className="mt-1 truncate text-[11px] text-ink-3">{sub}</p>}
    </div>
  )
}

function PanelHead({ title, note, actions }: { title: string; note?: string; actions?: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-line-soft px-4 py-3">
      <div className="min-w-0">
        <p className="heading text-[13.5px] text-ink">{title}</p>
        {note && <p className="mt-0.5 truncate text-[11.5px] text-ink-3">{note}</p>}
      </div>
      {actions}
    </div>
  )
}

function ChartLabel({ title, note }: { title: string; note?: string }) {
  return (
    <div className="mb-2">
      <p className="text-[12px] font-medium text-ink">{title}</p>
      {note && <p className="text-[11px] text-ink-3">{note}</p>}
    </div>
  )
}

const WEEK = ['Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun', 'Mon']
const hours = (n: number) => `${Math.round(n * 10) / 10}h`

/* ------------------------------------------------------------------ */
/* Hero: the analytics page with delivery and time                     */
/* ------------------------------------------------------------------ */

export function AnalyticsHeroVisual() {
  return (
    <AppFrame path="/app/analytics">
      <div className="p-3.5 sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <p className="heading text-[18px] text-ink">Analytics</p>
          <div className="flex gap-1.5 text-[11.5px]">
            <span className="inline-flex h-7 items-center gap-1 rounded-[var(--radius-control)] border border-line bg-surface px-2 text-ink">
              <Download className="size-3.5" />
              <span className="hidden sm:inline">Export CSV</span>
            </span>
            <span className="inline-flex h-7 items-center gap-1 rounded-[var(--radius-control)] border border-line bg-surface px-2 text-ink">
              <Printer className="size-3.5" />
              <span className="hidden sm:inline">Print</span>
            </span>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Seg items={['Today', '7 days', '30 days', '90 days']} active="7 days" />
          <Seg items={['Me', 'Team']} active="Team" />
          <span className="tnum hidden text-[11.5px] text-ink-3 xl:inline">Oct 20 to Oct 26, compared with the week before</span>
        </div>

        <div className="mt-4 overflow-hidden rounded-[10px] border border-line">
          <PanelHead title="Delivery" note="Team tasks opened and completed." />
          <div className="grid grid-cols-3 divide-x divide-line-soft border-b border-line-soft">
            <Stat label="Completed" value="23" sub="+28% vs the week before" />
            <Stat label="Opened" value="19" sub="−10% vs the week before" />
            <Stat label="Median cycle time" value="2.4 d" sub="Created to done" />
          </div>
          <div className="px-3 pb-2 pt-3">
            <ChartLabel title="Tasks per day" />
            <LineChart
              ariaLabel="Example: team tasks completed and opened per day"
              labels={WEEK}
              height={150}
              series={[
                { name: 'Completed', values: [4, 5, 3, 6, 0, 1, 4] },
                { name: 'Opened', values: [3, 4, 2, 5, 0, 1, 4] },
              ]}
            />
          </div>
        </div>

        <div className="mt-3 overflow-hidden rounded-[10px] border border-line">
          <PanelHead title="Time" note="Focus time and time blocks come from your daily planner. Meetings come from Meet." />
          <div className="grid grid-cols-2 divide-line-soft sm:grid-cols-4 sm:divide-x">
            <Stat label="Focus time" value="31h 40m" sub="+12% vs the week before" />
            <Stat label="Meetings" value="22h 15m" sub="Meet sessions" />
            <Stat label="Planned in time blocks" value="96h" sub="Every category" className="hidden sm:block" />
            <Stat label="Meet sessions held" value="14" sub="Started in this range" className="hidden sm:block" />
          </div>
        </div>
      </div>
    </AppFrame>
  )
}

/* ------------------------------------------------------------------ */
/* Insights                                                            */
/* ------------------------------------------------------------------ */

type Tone = 'warn' | 'good' | 'neutral'

const INSIGHT_ICON: Record<Tone, ReactNode> = {
  warn: <AlertTriangle className="size-4 text-warn-text" />,
  good: <TrendingUp className="size-4 text-good-text" />,
  neutral: <Lightbulb className="size-4 text-ink-3" />,
}

const INSIGHTS: { tone: Tone; text: string; action: string }[] = [
  { tone: 'warn', text: 'Meetings took 44% of your tracked time this week, up from 29% the week before.', action: 'Plan focus blocks' },
  { tone: 'warn', text: '1 blocker has been open for more than 2 days.', action: 'See blockers' },
  { tone: 'warn', text: '3 team tasks are past their due date.', action: 'Open team tasks' },
  { tone: 'warn', text: 'Report builder has failed and isn’t running.', action: 'Open the bot runner' },
  { tone: 'warn', text: '2 people have more open work than their weekly capacity: Ryan Mitchell and Paige Sullivan.', action: 'Rebalance work' },
  { tone: 'good', text: 'Paige Sullivan completed the most tasks this week (9).', action: 'See completed work' },
]

export function InsightsVisual() {
  return (
    <AppFrame path="/app/analytics">
      <div className="p-3.5 sm:p-5">
        <div className="overflow-hidden rounded-[10px] border border-line">
          <PanelHead
            title="Insights"
            note="What stands out in this range, and where to act on it."
            actions={
              <span className="hidden sm:block">
                <Seg items={['Me', 'Team']} active="Team" />
              </span>
            }
          />
          <ul className="divide-y divide-line-soft">
            {INSIGHTS.map((i) => (
              <li key={i.text} className="flex gap-3 px-4 py-3">
                <span className="mt-0.5 shrink-0">{INSIGHT_ICON[i.tone]}</span>
                <span className="min-w-0 text-[12.5px] leading-snug sm:text-[13px]">
                  <span className="block text-ink">{i.text}</span>
                  <span className="mt-0.5 inline-block font-medium text-night">{i.action}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
        <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-ink-3">
          <span className="inline-flex items-center gap-1.5">
            <AlertTriangle className="size-3.5 text-warn-text" />
            Needs attention
          </span>
          <span className="inline-flex items-center gap-1.5">
            <TrendingUp className="size-3.5 text-good-text" />
            Going well
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Lightbulb className="size-3.5" />
            Worth knowing
          </span>
        </p>
      </div>
    </AppFrame>
  )
}

/* ------------------------------------------------------------------ */
/* Daily summary, and the automation that posts it                     */
/* ------------------------------------------------------------------ */

const SUMMARY_TITLE = 'Team summary for Monday, October 26'
const SUMMARY =
  '7 of 9 people sent their daily report; Tomás Rivera and Abigail Brooks haven’t yet. The team finished 4 tasks, including KAI-108 Fix flaky login test on Safari, and opened 4. Paige closed the most (2). 1 blocker was raised: Ryan (Staging database is slow; backfill keeps timing out). Average mood was Good (3.9 of 5). Time: 6h 15m in Meet sessions and 4h 40m of focus time on your timer. 4 of 5 active bots are running; Report builder has failed.'

export function SummaryVisual() {
  return (
    <Layered
      base={
        <AppFrame path="/app/analytics">
          <div className="p-3.5 sm:p-5">
            <div className="overflow-hidden rounded-[10px] border border-line">
              <PanelHead
                title="Daily summary"
                note="The whole team, in plain words."
                actions={
                  <span className="flex shrink-0 items-center gap-1 text-ink-3">
                    <ChevronLeft className="size-4" />
                    <span className="min-w-[44px] text-center text-[12px] font-medium text-ink">Today</span>
                    <ChevronRight className="size-4 opacity-40" />
                  </span>
                }
              />
              <div className="px-4 py-3.5">
                <p className="heading text-[13.5px] text-ink">{SUMMARY_TITLE}</p>
                <p className="mt-1.5 text-[12.5px] leading-relaxed text-ink-2">{SUMMARY}</p>
              </div>
              <div className="flex flex-wrap gap-2 border-t border-line-soft px-4 py-2.5 text-[11.5px]">
                <span className="inline-flex h-7 items-center gap-1.5 rounded-[var(--radius-control)] border border-line px-2.5 text-ink">
                  <Copy className="size-3.5" />
                  Copy summary
                </span>
                <span className="inline-flex h-7 items-center gap-1.5 rounded-[var(--radius-control)] border border-line px-2.5 text-ink">
                  <Send className="size-3.5" />
                  Post to #general
                </span>
              </div>
            </div>
          </div>
        </AppFrame>
      }
      float={
        <FloatCard className="overflow-hidden">
          <div className="flex items-center gap-1.5 border-b border-line-soft px-3.5 py-2 text-[12px] font-semibold text-ink">
            <Hash className="size-3.5 text-ink-3" />
            general
            <span className="ml-auto text-[11px] font-normal text-ink-3">Daily summary to #general</span>
          </div>
          <div className="flex gap-2.5 px-3.5 py-3">
            <span className="grid size-7 shrink-0 place-items-center rounded-full bg-night-soft text-night">
              <Bot className="size-4" />
            </span>
            <div className="min-w-0">
              <p className="flex items-center gap-1.5 text-[12px]">
                <span className="font-semibold text-ink">Automations</span>
                <Chip>Bot</Chip>
                <span className="tnum text-ink-3">18:00</span>
              </p>
              <p className="mt-1 text-[12px] font-medium text-ink">{SUMMARY_TITLE}</p>
              <p className="mt-0.5 line-clamp-2 text-[12px] leading-snug text-ink-2">{SUMMARY}</p>
            </div>
          </div>
        </FloatCard>
      }
    />
  )
}

/* ------------------------------------------------------------------ */
/* Time: focus against meetings                                        */
/* ------------------------------------------------------------------ */

export function TimeVisual() {
  return (
    <AppFrame path="/app/analytics">
      <div className="p-3.5 sm:p-5">
        <div className="flex flex-wrap items-center gap-2">
          <Seg items={['Today', '7 days', '30 days', '90 days']} active="7 days" />
          <Seg items={['Me', 'Team']} active="Me" />
        </div>
        <div className="mt-3 overflow-hidden rounded-[10px] border border-line">
          <PanelHead title="Time" note="Focus time and time blocks come from your daily planner. Meetings come from Meet." />
          <div className="grid grid-cols-3 divide-x divide-line-soft border-b border-line-soft">
            <Stat label="Focus time" value="11h" sub="+18% vs the week before" />
            <Stat label="Meetings" value="8h 30m" sub="Meet sessions you joined" />
            <Stat label="Meetings vs focus" value="44%" sub="Share of meetings plus focus" />
          </div>
          <div className="grid grid-cols-1 divide-y divide-line-soft md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] md:divide-x md:divide-y-0">
            <div className="min-w-0 px-3 py-3">
              <ChartLabel title="Focus and meeting hours per day" />
              <LineChart
                ariaLabel="Example: focus hours and meeting hours per day"
                labels={WEEK}
                height={160}
                formatValue={hours}
                series={[
                  { name: 'Focus', values: [2.5, 1.75, 3, 2.25, 0, 0, 1.5] },
                  { name: 'Meetings', values: [1.5, 2.25, 1, 1.75, 0, 0, 2] },
                ]}
              />
            </div>
            <div className="hidden min-w-0 px-3 py-3 sm:block">
              <ChartLabel title="Time blocks by category" note="Planned hours in this range" />
              <BarChart
                ariaLabel="Example: planned hours in time blocks by category"
                height={170}
                formatValue={hours}
                data={[
                  { label: 'Focus', value: 14 },
                  { label: 'Meeting', value: 9 },
                  { label: 'Study', value: 2 },
                  { label: 'Personal', value: 3.5 },
                  { label: 'Health', value: 4 },
                  { label: 'Break', value: 2.5 },
                ]}
              />
            </div>
          </div>
        </div>
      </div>
    </AppFrame>
  )
}

/* ------------------------------------------------------------------ */
/* People: reports, mood and workload                                  */
/* ------------------------------------------------------------------ */

const LOAD: { who: PersonKey; pct: number; hours: number }[] = [
  { who: 'alex', pct: 70, hours: 28 },
  { who: 'dana', pct: 85, hours: 34 },
  { who: 'ryan', pct: 118, hours: 47 },
  { who: 'megan', pct: 64, hours: 23 },
  { who: 'paige', pct: 108, hours: 43 },
  { who: 'sam', pct: 55, hours: 22 },
  { who: 'lena', pct: 75, hours: 30 },
  { who: 'tomas', pct: 45, hours: 18 },
  { who: 'abigail', pct: 50, hours: 16 },
]

function LoadBadge({ pct }: { pct: number }) {
  if (pct > 100)
    return (
      <Chip tone="critical">
        <AlertTriangle className="size-3" />
        Over capacity
      </Chip>
    )
  if (pct > 80)
    return (
      <Chip tone="warn">
        <AlertTriangle className="size-3" />
        Nearly full
      </Chip>
    )
  return (
    <Chip tone="good">
      <CheckCircle2 className="size-3" />
      Has room
    </Chip>
  )
}

export function PeopleVisual() {
  const rows = LOAD.filter((l) => ['ryan', 'paige', 'dana', 'megan'].includes(l.who))
  return (
    <AppFrame path="/app/analytics">
      <div className="p-3.5 sm:p-5">
        <div className="overflow-hidden rounded-[10px] border border-line">
          <PanelHead title="People" note="Reports, mood, blockers and workload across the team." />
          <div className="grid grid-cols-3 divide-x divide-line-soft border-b border-line-soft">
            <Stat label="Report submission rate" value="87%" sub="47 of 54 expected" />
            <Stat label="Average mood" value="Good" sub="3.9 of 5" />
            <Stat label="Blockers raised" value="4" sub="1 still open" />
          </div>
          <div className="grid grid-cols-1 divide-y divide-line-soft border-b border-line-soft md:grid-cols-2 md:divide-x md:divide-y-0">
            <div className="min-w-0 px-3 py-3">
              <ChartLabel title="Average mood per report day" note="1 is rough, 5 is great" />
              <LineChart ariaLabel="Example: average mood per report day" labels={['Tue', 'Wed', 'Thu', 'Fri', 'Mon']} height={140} yMax={5} formatValue={(n) => n.toFixed(1)} series={[{ name: 'Mood', values: [4.1, 3.8, 3.5, 4.0, 3.9] }]} />
            </div>
            <div className="hidden min-w-0 px-3 py-3 sm:block">
              <ChartLabel title="Open work vs weekly capacity" note="100% is a full week" />
              <BarChart
                ariaLabel="Example: open work per person as a share of weekly capacity"
                height={150}
                yMax={125}
                formatValue={(n) => `${Math.round(n)}%`}
                data={LOAD.map((l) => ({ label: person(l.who).first, value: l.pct, color: l.pct > 100 ? 'var(--color-critical)' : undefined }))}
              />
            </div>
          </div>
          <ul className="divide-y divide-line-soft">
            {rows.map((r) => {
              const p = person(r.who)
              return (
                <li key={r.who} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-2 sm:grid-cols-[minmax(0,1fr)_150px_auto]">
                  <span className="flex min-w-0 items-center gap-2">
                    <Face who={r.who} size={22} />
                    <span className="truncate text-[12.5px] font-medium text-ink">{p.name}</span>
                  </span>
                  <span className="hidden items-center gap-2 sm:flex">
                    <Progress value={Math.min(100, r.pct)} tone={r.pct > 100 ? 'critical' : 'night'} className="w-16" />
                    <span className="tnum text-[11.5px] text-ink-2">
                      {r.hours}h of {p.capacity}h
                    </span>
                  </span>
                  <LoadBadge pct={r.pct} />
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    </AppFrame>
  )
}

/* ------------------------------------------------------------------ */
/* Systems: bots and cloud PCs                                         */
/* ------------------------------------------------------------------ */

const BOTS: { name: string; status: Status; uptime: string; crashes: number }[] = [
  { name: 'Support bot', status: 'running', uptime: '99.8%', crashes: 0 },
  { name: 'price-watcher', status: 'running', uptime: '98.9%', crashes: 1 },
  { name: 'Nightly backup', status: 'running', uptime: '100%', crashes: 0 },
  { name: 'Report builder', status: 'failed', uptime: '61.4%', crashes: 3 },
  { name: 'Webhook relay', status: 'running', uptime: '99.9%', crashes: 0 },
  { name: 'Market signals', status: 'stopped', uptime: 'Stopped on purpose', crashes: 0 },
]

const PCS: { name: string; power: string; status: Status; hours: string }[] = [
  { name: 'Studio workstation', power: 'Always on', status: 'running', hours: '168h' },
  { name: 'Render box', power: 'On a schedule', status: 'stopped', hours: '60h' },
]

export function SystemsVisual() {
  return (
    <AppFrame path="/app/analytics">
      <div className="p-3.5 sm:p-5">
        <div className="overflow-hidden rounded-[10px] border border-line">
          <PanelHead title="Systems" note="Uptime and hours are estimates from each one’s status, restarts and power settings." />
          <div className="grid grid-cols-1 divide-y divide-line-soft lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:divide-x lg:divide-y-0">
            <div className="min-w-0">
              <div className="flex flex-wrap items-baseline gap-x-6 gap-y-1 px-4 pt-3">
                <p className="text-[11.5px] text-ink-3">
                  Average uptime <span className="tnum ml-1 text-[18px] font-semibold text-ink stretch-wide">92.0%</span>
                </p>
                <p className="text-[11.5px] text-ink-3">
                  Crashes <span className="tnum ml-1 text-[18px] font-semibold text-ink stretch-wide">4</span>
                </p>
              </div>
              <table className="mt-2 w-full table-fixed text-left text-[12px]">
                <thead className="text-[11px] text-ink-3">
                  <tr className="border-b border-line-soft">
                    <th className="w-[38%] px-4 py-1.5 font-medium">Bot</th>
                    <th className="px-2 py-1.5 font-medium">Status</th>
                    <th className="px-2 py-1.5 text-right font-medium">Uptime</th>
                    <th className="hidden px-4 py-1.5 text-right font-medium sm:table-cell">Crashes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line-soft">
                  {BOTS.map((b) => (
                    <tr key={b.name}>
                      <td className="truncate px-4 py-2 font-medium text-ink">{b.name}</td>
                      <td className="px-2 py-2">
                        <StatusPill status={b.status} />
                      </td>
                      <td className={cn('tnum truncate px-2 py-2 text-right', b.status === 'stopped' ? 'text-[11px] text-ink-3' : 'text-ink')}>{b.status === 'stopped' ? 'Stopped' : b.uptime}</td>
                      <td className="tnum hidden px-4 py-2 text-right text-ink sm:table-cell">{b.crashes}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="min-w-0">
              <div className="px-4 pt-3">
                <p className="text-[11.5px] text-ink-3">
                  Hours on <span className="tnum ml-1 text-[18px] font-semibold text-ink stretch-wide">228h</span>
                </p>
              </div>
              <table className="mt-2 w-full table-fixed text-left text-[12px]">
                <thead className="text-[11px] text-ink-3">
                  <tr className="border-b border-line-soft">
                    <th className="w-[44%] px-4 py-1.5 font-medium">Cloud PC</th>
                    <th className="hidden px-2 py-1.5 font-medium sm:table-cell">Power</th>
                    <th className="px-2 py-1.5 font-medium">Status</th>
                    <th className="px-4 py-1.5 text-right font-medium">Hours</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line-soft">
                  {PCS.map((p) => (
                    <tr key={p.name}>
                      <td className="truncate px-4 py-2 font-medium text-ink">{p.name}</td>
                      <td className="hidden truncate px-2 py-2 text-ink-2 sm:table-cell">{p.power}</td>
                      <td className="px-2 py-2">
                        <StatusPill status={p.status} />
                      </td>
                      <td className="tnum px-4 py-2 text-right text-ink">{p.hours}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="px-4 py-2.5 text-[11px] text-ink-3">Crashes count since each bot’s last deploy.</p>
            </div>
          </div>
        </div>
      </div>
    </AppFrame>
  )
}
