import { Check, CheckCircle2, CircleDashed, Clock3 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { AppFrame } from '../blocks'
import { PRODUCTS } from '../siteMap'
import { STORIES, segmentById, type CustomerStory } from './customers'
import { InitialsAvatar, Monogram, SEGMENT_SWATCH } from './parts'

/**
 * Decorative visuals for the company pages, built from design tokens so they follow the
 * light and dark themes. All are aria-hidden: the same facts are written out in the page.
 */

// ---------------------------------------------------------------------------
// About: three rings on one 24-hour clock

const RINGS: { label: string; color: string; r: number; spans: [number, number][] }[] = [
  { label: 'Meetings', color: 'var(--color-night)', r: 98, spans: [[9.5, 10.25], [11, 12], [14, 15], [16.5, 17]] },
  { label: 'Machines', color: 'var(--color-s3)', r: 78, spans: [[0, 7.8], [8, 18.8], [19, 24]] },
  { label: 'Your day', color: 'var(--color-dawn)', r: 58, spans: [[6.5, 7.5], [8, 9.25], [12.5, 13.5], [17.5, 19], [22.5, 24]] },
]

function polar(hour: number, r: number) {
  const a = (hour / 24) * Math.PI * 2 - Math.PI / 2
  return { x: 120 + r * Math.cos(a), y: 120 + r * Math.sin(a) }
}

export function ClockRings() {
  const now = 14.5
  const hand = polar(now, 104)
  return (
    <div aria-hidden className="mx-auto w-full max-w-[460px] rounded-[var(--radius-showcase)] border border-line bg-surface p-6 sm:p-8">
      <svg viewBox="0 0 240 240" className="w-full">
        {Array.from({ length: 24 }, (_, h) => {
          const a = polar(h, 113)
          const b = polar(h, h % 6 === 0 ? 119 : 116)
          return <line key={h} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="var(--color-ink-3)" strokeOpacity={h % 6 === 0 ? 0.9 : 0.4} strokeWidth={h % 6 === 0 ? 1.4 : 1} />
        })}
        {RINGS.map((ring) => {
          const c = 2 * Math.PI * ring.r
          return (
            <g key={ring.label} transform="rotate(-90 120 120)">
              <circle cx="120" cy="120" r={ring.r} fill="none" stroke="var(--color-line-soft)" strokeWidth="13" />
              {ring.spans.map(([from, to]) => (
                <circle
                  key={from}
                  cx="120"
                  cy="120"
                  r={ring.r}
                  fill="none"
                  stroke={ring.color}
                  strokeWidth="13"
                  strokeDasharray={`${((to - from) / 24) * c} ${c}`}
                  strokeDashoffset={-(from / 24) * c}
                />
              ))}
            </g>
          )
        })}
        <line x1="120" y1="120" x2={hand.x} y2={hand.y} stroke="var(--color-dawn)" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="120" cy="120" r="30" fill="var(--color-surface)" stroke="var(--color-line)" />
        <circle cx={hand.x} cy={hand.y} r="4" fill="var(--color-dawn)" />
        <text x="120" y="118" textAnchor="middle" fill="var(--color-ink)" fontSize="15" fontWeight="700" style={{ fontVariantNumeric: 'tabular-nums' }}>
          14:30
        </text>
        <text x="120" y="133" textAnchor="middle" fill="var(--color-ink-3)" fontSize="8.5">
          your time
        </text>
      </svg>
      <ul className="mt-6 flex flex-wrap justify-center gap-x-5 gap-y-2 text-[13px] text-ink-2">
        {RINGS.map((ring) => (
          <li key={ring.label} className="flex items-center gap-2">
            <span className="size-2.5 rounded-full" style={{ background: ring.color }} />
            {ring.label}
          </li>
        ))}
      </ul>
    </div>
  )
}

// ---------------------------------------------------------------------------
// About: one day spread across seven tools, then the same day on one line

const TOOLS = ['Video call links', 'Team chat', 'Task board', 'Server scripts', 'Remote desktop', 'Banking app', 'Habit tracker']

const DAY_LINE: { from: number; to: number; color: string; label: string }[] = [
  { from: 7, to: 8, color: 'var(--color-dawn)', label: 'Run' },
  { from: 9, to: 10, color: 'var(--color-night)', label: 'Interview' },
  { from: 10.5, to: 12, color: 'var(--color-s3)', label: 'Scraper fix' },
  { from: 13, to: 14, color: 'var(--color-night)', label: 'Client call' },
  { from: 14.5, to: 16, color: 'var(--color-s1)', label: 'Windows test' },
  { from: 17, to: 17.5, color: 'var(--color-dawn)', label: 'Rent' },
]

export function ToolsToOneLine() {
  const start = 6
  const end = 19
  const pct = (h: number) => `${((h - start) / (end - start)) * 100}%`
  return (
    <div aria-hidden className="rounded-[var(--radius-showcase)] border border-line bg-surface p-6 sm:p-8">
      <p className="text-[13px] font-medium text-ink-3">One Tuesday, before</p>
      <ul className="mt-4 flex flex-wrap gap-2.5">
        {TOOLS.map((t, i) => (
          <li
            key={t}
            className="rounded-[10px] border border-dashed border-ink-3/40 bg-paper px-3 py-2 text-[13px] text-ink-2"
            style={{ transform: `rotate(${[-2, 1.5, -1, 2, -1.5, 1, -0.5][i]}deg)` }}
          >
            {t}
          </li>
        ))}
      </ul>
      <div className="my-7 h-px bg-line" />
      <p className="text-[13px] font-medium text-ink-3">The same Tuesday, on one clock</p>
      <div className="relative mt-4 h-11 rounded-[10px] bg-paper">
        {DAY_LINE.map((s) => (
          <span key={s.label} className="absolute inset-y-1.5 rounded-[6px]" style={{ left: pct(s.from), width: pct(start + (s.to - s.from)), background: s.color }} />
        ))}
        <span className="absolute inset-y-0 w-0.5 bg-dawn" style={{ left: pct(15.25) }} />
      </div>
      <div className="tnum mt-2 flex justify-between text-[11.5px] text-ink-3">
        <span>06:00</span>
        <span>12:00</span>
        <span>19:00</span>
      </div>
      <ul className="mt-5 grid grid-cols-2 gap-x-4 gap-y-1.5 text-[12.5px] text-ink-2 sm:grid-cols-3">
        {DAY_LINE.map((s) => (
          <li key={s.label} className="flex items-center gap-2">
            <span className="size-2 shrink-0 rounded-full" style={{ background: s.color }} />
            {s.label}
          </li>
        ))}
      </ul>
    </div>
  )
}

// ---------------------------------------------------------------------------
// About: how the team works, a written daily report

const TEAM_REPORTS: { name: string; status: string; done: boolean }[] = [
  { name: 'Tobias Lindqvist', status: 'Posted', done: true },
  { name: 'Lauren Ferreira', status: 'Posted', done: true },
  { name: 'Andrew Sutton', status: 'Posted', done: true },
  { name: 'Hannah Whitcombe', status: 'Not yet, 05:12 in Vancouver', done: false },
]

export function DailyReportMock() {
  return (
    <AppFrame path="/app/reports">
      <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_190px]">
        <div className="p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <InitialsAvatar name="Maren Holloway" size={36} />
            <div className="min-w-0">
              <p className="truncate text-[14px] font-semibold text-ink">Maren Holloway</p>
              <p className="tnum text-[12px] text-ink-3">Tuesday, 08:12 in Toronto</p>
            </div>
          </div>
          {[
            { title: 'Done', lines: ['Wrote the decision note on calendar overlap', 'Reviewed two pull requests for the planner'] },
            { title: 'Next', lines: ['Customer call with a bootcamp at 13:00 GMT+0', 'Draft the quarterly plan'] },
            { title: 'Blocked', lines: ['Waiting on pricing numbers from finance'] },
          ].map((s) => (
            <div key={s.title} className="mt-4">
              <p className="text-[12px] font-semibold text-ink-2">{s.title}</p>
              <ul className="mt-1.5 flex flex-col gap-1">
                {s.lines.map((l) => (
                  <li key={l} className="flex gap-2 text-[13px] text-ink-2">
                    <span className="mt-[7px] size-1.5 shrink-0 rounded-full bg-ink-3/60" />
                    {l}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="border-t border-line-soft bg-paper p-5 sm:border-l sm:border-t-0">
          <p className="text-[12px] font-semibold text-ink-2">Team today</p>
          <ul className="mt-3 flex flex-col gap-3">
            {TEAM_REPORTS.map((p) => (
              <li key={p.name} className="flex items-center gap-2.5">
                <InitialsAvatar name={p.name} size={26} swatch={p.done ? 'night' : 'ink'} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[12.5px] text-ink">{p.name.split(' ')[0]}</span>
                  <span className={cn('flex items-center gap-1 text-[11.5px]', p.done ? 'text-good-text' : 'text-ink-3')}>
                    {p.done ? <CheckCircle2 className="size-3" /> : <CircleDashed className="size-3" />}
                    <span className="tnum truncate">{p.status}</span>
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </AppFrame>
  )
}

// ---------------------------------------------------------------------------
// Careers: everyone’s working hours on one GMT+0 axis, with the shared overlap

const CREW: { name: string; city: string; from: number; to: number }[] = [
  { name: 'Maren Holloway', city: 'Toronto', from: 13, to: 21 },
  { name: 'Diego Albarrán', city: 'Mexico City', from: 13, to: 21 },
  { name: 'Lauren Ferreira', city: 'Lisbon', from: 9, to: 17 },
  { name: 'Grace Adams', city: 'Lagos', from: 8, to: 16 },
  { name: 'Wendy Kaminski', city: 'Nairobi', from: 7, to: 15 },
  { name: 'Andrew Sutton', city: 'Warsaw', from: 8, to: 16 },
]

export function TeamClock() {
  const pct = (h: number) => `${(h / 24) * 100}%`
  return (
    <div aria-hidden className="rounded-[var(--radius-showcase)] border border-line bg-surface p-5 sm:p-7">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[13px] font-semibold text-ink">Working hours, in GMT+0</p>
        <span className="inline-flex items-center gap-1.5 rounded-md bg-dawn-soft px-2 py-0.5 text-[12px] font-medium text-dawn-text">
          <Clock3 className="size-3.5" />
          <span className="tnum">13:00 to 15:00</span> together
        </span>
      </div>
      <div className="relative mt-5">
        <div className="absolute inset-y-0 rounded-md bg-dawn-soft" style={{ left: `calc(96px + (100% - 96px) * ${13 / 24})`, width: `calc((100% - 96px) * ${2 / 24})` }} />
        <ul className="relative flex flex-col gap-3">
          {CREW.map((p) => (
            <li key={p.name} className="flex items-center gap-3">
              <span className="flex w-[84px] shrink-0 items-center gap-2">
                <InitialsAvatar name={p.name} size={24} />
                <span className="truncate text-[12px] text-ink-2">{p.city}</span>
              </span>
              <span className="relative h-5 flex-1 rounded-full bg-line-soft">
                <span className="absolute inset-y-0 rounded-full bg-night-fill" style={{ left: pct(p.from), width: pct(p.to - p.from) }} />
              </span>
            </li>
          ))}
        </ul>
      </div>
      <div className="tnum mt-3 flex justify-between pl-[96px] text-[11px] text-ink-3">
        <span>00</span>
        <span>06</span>
        <span>12</span>
        <span>18</span>
        <span>24</span>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Careers: the shape of a week

const WEEK: { day: string; blocks: { label: string; tone: 'night' | 'dawn' | 'quiet' }[] }[] = [
  { day: 'Mon', blocks: [{ label: 'Report', tone: 'quiet' }, { label: 'Focus', tone: 'night' }, { label: 'Overlap', tone: 'dawn' }] },
  { day: 'Tue', blocks: [{ label: 'Report', tone: 'quiet' }, { label: 'Focus', tone: 'night' }, { label: 'Overlap', tone: 'dawn' }] },
  { day: 'Wed', blocks: [{ label: 'Report', tone: 'quiet' }, { label: 'No meetings', tone: 'night' }, { label: 'Focus', tone: 'night' }] },
  { day: 'Thu', blocks: [{ label: 'Report', tone: 'quiet' }, { label: 'Focus', tone: 'night' }, { label: 'Overlap', tone: 'dawn' }] },
  { day: 'Fri', blocks: [{ label: 'Report', tone: 'quiet' }, { label: 'Demos', tone: 'dawn' }, { label: 'Early finish', tone: 'quiet' }] },
]

const blockTone = {
  night: 'bg-night-soft text-night',
  dawn: 'bg-dawn-soft text-dawn-text',
  quiet: 'bg-ink/[0.05] text-ink-3',
}

export function WeekRhythm() {
  return (
    <div aria-hidden className="rounded-[var(--radius-showcase)] border border-line bg-surface p-5 sm:p-7">
      <p className="text-[13px] font-semibold text-ink">A usual week</p>
      <div className="mt-5 grid grid-cols-5 gap-2">
        {WEEK.map((d) => (
          <div key={d.day} className="flex min-w-0 flex-col gap-2">
            <span className="text-center text-[12px] font-medium text-ink-3">{d.day}</span>
            {d.blocks.map((b, i) => (
              <span
                key={`${d.day}-${i}`}
                className={cn('grid place-items-center rounded-[8px] px-1 text-center text-[11px] font-medium leading-tight', blockTone[b.tone], i === 1 ? 'h-24' : 'h-12')}
              >
                {b.label}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Customers: headline results from every story

export function ResultsMosaic() {
  return (
    <div aria-hidden className="grid grid-cols-2 gap-3 sm:gap-4">
      {STORIES.map((s, i) => {
        const featured = i === 3
        return (
          <div
            key={s.slug}
            className={cn(
              'flex min-h-[150px] flex-col justify-between rounded-[var(--radius-panel)] border p-4 sm:p-5',
              featured ? 'on-dark border-transparent bg-night-deep text-white' : 'border-line bg-surface',
              i % 2 === 1 && 'translate-y-4',
            )}
          >
            <div className="flex items-center gap-2.5">
              <Monogram text={s.short} swatch={featured ? 'dawn' : SEGMENT_SWATCH[s.segment]} size={30} />
              <span className={cn('truncate text-[12.5px] font-medium', featured ? 'text-white/80' : 'text-ink-2')}>{s.short}</span>
            </div>
            <div className="mt-4">
              <span className={cn('tnum block text-[30px] font-bold leading-none stretch-cond sm:text-[36px]', featured ? 'text-dawn' : 'text-ink')}>{s.results[0]!.value}</span>
              <span className={cn('mt-1.5 block text-[12px] leading-snug', featured ? 'text-white/65' : 'text-ink-3')}>{s.results[0]!.label}</span>
            </div>
          </div>
        )
      })}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Customer story: the workspace with the products this customer uses switched on

export function StoryWorkspace({ story }: { story: CustomerStory }) {
  const used = new Set(story.products.map((p) => p.slug))
  const segment = segmentById(story.segment)
  return (
    <AppFrame path="/app">
      <div className="grid grid-cols-[150px_minmax(0,1fr)] sm:grid-cols-[190px_minmax(0,1fr)]">
        <ul className="flex flex-col gap-0.5 border-r border-line-soft bg-paper p-2.5">
          {PRODUCTS.map((p) => {
            const on = used.has(p.slug)
            return (
              <li key={p.slug} className={cn('flex items-center gap-2 rounded-md px-2 py-1 text-[12px]', on ? 'bg-night-soft font-medium text-night' : 'text-ink-3/70')}>
                <p.icon className="size-3.5 shrink-0" />
                <span className="truncate">{p.name}</span>
                {on && <Check className="ml-auto size-3 shrink-0" />}
              </li>
            )
          })}
        </ul>
        <div className="flex flex-col p-4 sm:p-6">
          <Monogram text={story.short} swatch={SEGMENT_SWATCH[story.segment]} size={44} />
          <p className="heading mt-4 text-[17px] text-ink">{story.short}</p>
          <p className="mt-1 text-[12.5px] text-ink-3">{segment.label}</p>
          <dl className="mt-5 flex flex-col gap-3 border-t border-line-soft pt-4 text-[12.5px]">
            <div>
              <dt className="text-ink-3">Plan</dt>
              <dd className="mt-0.5 text-ink">{story.plan}</dd>
            </div>
            <div>
              <dt className="text-ink-3">Products in use</dt>
              <dd className="tnum mt-0.5 text-ink">
                {story.products.length} of {PRODUCTS.length}
              </dd>
            </div>
          </dl>
          <div className="mt-auto pt-6">
            <span className="tnum block text-[34px] font-bold leading-none text-night stretch-cond">{story.results[0]!.value}</span>
            <span className="mt-1 block text-[12px] leading-snug text-ink-3">{story.results[0]!.label}</span>
          </div>
        </div>
      </div>
    </AppFrame>
  )
}
