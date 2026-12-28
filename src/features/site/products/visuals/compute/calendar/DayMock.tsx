import { Bot } from 'lucide-react'
import type { SourceKey } from '@/features/calendar/sources'
import { AppFrame } from '../../../../blocks'
import { Mock, Swatch, tint } from '../kit'
import { srcColor } from './grid'

const h = (hours: number, mins = 0) => hours * 60 + mins
const hh = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
const FROM = h(6)
const TO = h(14)
const ROW = 34
const y = (m: number) => ((m - FROM) / 60) * ROW

const main: { start: number; end: number; title: string; src: SourceKey }[] = [
  { start: h(7), end: h(7, 45), title: 'Morning run', src: 'blocks' },
  { start: h(8), end: h(9, 30), title: 'Deep work: warehouse backfill', src: 'blocks' },
  { start: h(9, 30), end: h(10), title: 'Team standup', src: 'sessions' },
  { start: h(11), end: h(12), title: 'Frontend interview, round 2', src: 'sessions' },
  { start: h(12, 30), end: h(13, 30), title: 'Review KAI-102 with Ryan', src: 'team' },
]

const runs: { start: number; end: number; title: string; src: SourceKey }[] = [
  { start: h(6), end: h(6, 40), title: 'Nightly backup', src: 'bots' },
  { start: h(8), end: h(8, 50), title: 'price-watcher', src: 'bots' },
  { start: h(12), end: h(12, 50), title: 'price-watcher', src: 'bots' },
]

const agenda: { time: string; title: string; src: SourceKey }[] = [
  { time: '06:00', title: 'Nightly backup runs', src: 'bots' },
  { time: '08:00', title: 'Deep work: warehouse backfill', src: 'blocks' },
  { time: '09:30', title: 'Team standup', src: 'sessions' },
  { time: '11:00', title: 'Frontend interview, round 2', src: 'sessions' },
  { time: '12:30', title: 'Review KAI-102 with Ryan', src: 'team' },
  { time: 'Due', title: 'KAI-101 Saved cards', src: 'team' },
]

/** The day view with bot runs in their own lane, and the agenda beside it. */
export function DayMock() {
  const hours = Array.from({ length: (TO - FROM) / 60 }, (_, i) => FROM + i * 60)
  const height = hours.length * ROW
  return (
    <AppFrame path="/app/calendar?view=day">
      <Mock className="grid grid-cols-1 gap-4 bg-paper p-3.5 sm:p-5 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <div className="overflow-hidden rounded-[var(--radius-panel)] border border-line bg-surface">
          <div className="flex items-center justify-between border-b border-line-soft px-3 py-2">
            <p className="text-[12.5px] font-semibold text-ink">Tuesday, October 27, 2026</p>
            <span className="flex items-center gap-1 text-[10.5px] text-ink-3">
              <Bot className="size-3.5" />
              Bot runs
            </span>
          </div>
          <div className="grid grid-cols-[2.4rem_minmax(0,1fr)_30%]">
            <div className="relative" style={{ height }}>
              {hours.map((m) => (
                <span key={m} className="tnum absolute right-1.5 text-[10px] text-ink-3" style={{ top: y(m) + 2 }}>
                  {hh(m)}
                </span>
              ))}
            </div>
            {[main, runs].map((lane, li) => (
              <div key={li} className="relative border-l border-line-soft" style={{ height }}>
                {hours.map((m) => (
                  <span key={m} className="absolute inset-x-0 border-t border-line-soft" style={{ top: y(m) }} />
                ))}
                {lane.map((e) => {
                  const color = srcColor(e.src)
                  return (
                    <div
                      key={e.title + e.start}
                      className="absolute inset-x-1 overflow-hidden rounded-[5px] border-l-[3px] px-1.5 py-0.5"
                      style={{ top: y(e.start) + 1, height: y(e.end) - y(e.start) - 2, background: tint(color, 18), borderLeftColor: color }}
                    >
                      <p className="truncate text-[10.5px] font-semibold leading-tight text-ink">{e.title}</p>
                      {y(e.end) - y(e.start) > 28 && (
                        <p className="tnum truncate text-[9.5px] text-ink-2">
                          {hh(e.start)} to {hh(e.end)}
                        </p>
                      )}
                    </div>
                  )
                })}
              </div>
            ))}
          </div>
        </div>
        <div className="hidden overflow-hidden rounded-[var(--radius-panel)] border border-line bg-surface md:block">
          <p className="border-b border-line-soft px-3.5 py-2.5 text-[12.5px] font-semibold text-ink">Agenda</p>
          <ul className="divide-y divide-line-soft">
            {agenda.map((a) => (
              <li key={a.title} className="flex items-center gap-2.5 px-3.5 py-2">
                <span className="tnum w-10 shrink-0 text-[11px] text-ink-3">{a.time}</span>
                <Swatch color={srcColor(a.src)} />
                <span className="min-w-0 truncate text-[12px] text-ink">{a.title}</span>
              </li>
            ))}
          </ul>
        </div>
      </Mock>
    </AppFrame>
  )
}
