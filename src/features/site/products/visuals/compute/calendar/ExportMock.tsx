import { CheckCircle2, ChevronDown, Download, Globe } from 'lucide-react'
import { Card, FakeButton, Floating, Mock, MockSegmented } from '../kit'

const ics = [
  'BEGIN:VEVENT',
  'DTSTART:20261026T083000Z',
  'DTEND:20261026T090000Z',
  'SUMMARY:Team standup',
  'CATEGORIES:Meet sessions',
  'END:VEVENT',
  'BEGIN:VEVENT',
  'DTSTART;VALUE=DATE:20261030',
  'SUMMARY:INV-1044 due',
  'CATEGORIES:Invoices due',
  'END:VEVENT',
]

/** Exporting the week as .ics, and the time zone every time follows. */
export function ExportMock() {
  return (
    <Mock className="relative flex flex-col gap-3">
      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center gap-2 border-b border-line-soft px-3.5 py-2.5">
          <p className="tnum text-[12.5px] font-semibold text-ink">Oct 26 – Nov 1, 2026</p>
          <span className="ml-auto flex items-center gap-1.5">
            <MockSegmented items={['Month', 'Week', 'Day']} active={1} small />
            <FakeButton icon={Download} className="ring-2 ring-night/25">
              Export .ics
            </FakeButton>
          </span>
        </div>
        <div className="on-dark bg-chrome px-3.5 py-3">
          <p className="mb-1.5 font-mono text-[10.5px] text-white/45">daylinka-calendar-2026-10-26-to-2026-11-01.ics</p>
          <pre className="font-mono text-[11px] leading-[1.7] text-white/80">
            {ics.map((l, i) => {
              const [k, ...rest] = l.split(':')
              return (
                <span key={i} className="block truncate">
                  <span className="text-[#9db4ff]">{k}</span>
                  {rest.length > 0 && <span className="text-white/45">:</span>}
                  <span className="text-[#f5c983]">{rest.join(':')}</span>
                </span>
              )
            })}
          </pre>
        </div>
      </Card>
      <Card className="p-3.5">
        <p className="text-[11.5px] font-medium text-ink-2">Time zone</p>
        <span className="mt-1 flex items-center justify-between rounded-[var(--radius-control)] border border-line px-2.5 py-1.5 text-[12.5px] text-ink">
          <span className="flex items-center gap-2">
            <Globe className="size-3.5 text-ink-3" />
            Europe/Berlin, GMT+1
          </span>
          <ChevronDown className="size-3.5 text-ink-3" />
        </span>
        <p className="mt-1.5 text-[11px] leading-snug text-ink-3">Every time in Daylinka uses this zone: schedules, bot runs, reports and your day dial.</p>
      </Card>
      <Floating className="absolute right-2 top-12 flex w-[min(280px,calc(100%-1rem))] gap-2.5 p-3 sm:-right-3">
        <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-good-text" />
        <div className="min-w-0 text-[12px] leading-snug">
          <p className="font-semibold text-ink">Calendar exported</p>
          <p className="mt-0.5 text-ink-2">23 events from Oct 26 – Nov 1, 2026, saved as an .ics file.</p>
        </div>
      </Floating>
    </Mock>
  )
}
