import { RotateCcw } from 'lucide-react'
import { LineChart, SERIES } from '@/components/charts/Charts'
import { TemplateGlyph } from '../glyphs'
import { AppFrame } from '../../../../blocks'
import { FakeButton, Floating, LogLines, Mock, MockTabs, Pill, type LogLine } from '../kit'

const lines: LogLine[] = [
  { time: '14:28:02', level: 'info', text: 'Fetched page 41/60 (200, 312 KB, 840 ms)' },
  { time: '14:28:03', level: 'info', text: 'Parsed 44 listings, 2 price drops above 12%' },
  { time: '14:29:40', level: 'warn', text: '429 Too Many Requests from shop.example, backing off 6 s' },
  { time: '14:29:47', level: 'info', text: 'Saved 44 rows to prices.listings' },
  { time: '14:30:12', level: 'warn', text: 'Memory at 993 MB of 1 GB' },
  { time: '14:30:12', level: 'error', text: 'Process exited with code 137: out of memory' },
  { time: '14:30:12', level: 'warn', text: 'Auto-restart is on. Restarting in 2 seconds' },
  { time: '14:30:15', level: 'info', text: 'Starting: python -m watcher.run --pages 60' },
  { time: '14:30:15', level: 'debug', text: 'Python 3.13, 1 GB memory limit, 1 vCPU, US East' },
  { time: '14:30:17', level: 'info', text: 'Fetched page 42/60 (200, 298 KB, 910 ms)' },
]

const memLabels = ['14:00', '14:03', '14:06', '14:09', '14:12', '14:15', '14:18', '14:21', '14:24', '14:27', '14:30', '14:33', '14:36']
const memory = [402, 431, 468, 512, 566, 630, 701, 778, 846, 921, 993, 214, 288]

const deploys = [
  { v: 'v23', text: 'Retry 429 responses with jittered backoff', when: '4 days ago', live: true },
  { v: 'v22', text: 'Track shipping cost alongside price', when: '11 days ago', live: false },
  { v: 'v21', text: 'Split listings into batches of 48', when: '26 days ago', live: false },
]

/** The bot drawer on its logs tab, with memory over time and the deploy list on top. */
export function LogsMock() {
  return (
    <div className="relative">
      <AppFrame path="/app/bots?bot=bot_price">
        <Mock className="p-4 sm:p-5">
          <div className="flex flex-wrap items-center gap-2.5">
            <TemplateGlyph template="scraper" size={30} />
            <div className="min-w-0 flex-1">
              <p className="heading truncate text-[15px] text-ink">price-watcher</p>
              <p className="truncate text-[11.5px] text-ink-3">Every 4 hours in US East, owned by Ryan Mitchell</p>
            </div>
            <Pill status="warning" label="Recovered" />
          </div>
          <MockTabs className="mt-4" items={['Overview', 'Logs', 'Metrics', 'Deploys', 'Settings']} active="Logs" />
          <div className="on-dark mt-3 overflow-hidden rounded-[var(--radius-control)] bg-chrome px-3 py-2.5">
            <LogLines lines={lines} />
          </div>
          <div className="mt-4 grid grid-cols-3 gap-3 text-[11.5px]">
            {[
              ['CPU now', '41%'],
              ['Memory now', '288 MB'],
              ['Memory peak, 30 min', '993 MB'],
            ].map(([k, v]) => (
              <div key={k}>
                <p className="truncate text-ink-3">{k}</p>
                <p className="tnum text-[16px] font-semibold text-ink">{v}</p>
              </div>
            ))}
          </div>
          <div className="mt-2">
            <LineChart
              labels={memLabels}
              series={[{ name: 'Memory', values: memory, color: SERIES[6] }]}
              area
              height={110}
              yMax={1024}
              formatValue={(n) => (n >= 1024 ? '1 GB' : `${Math.round(n)} MB`)}
              ariaLabel="Memory use climbing to the 1 GB limit, then dropping after the restart"
            />
          </div>
        </Mock>
      </AppFrame>
      <Mock className="absolute -bottom-10 -left-2 hidden w-[300px] md:block lg:-left-6">
        <Floating className="p-3">
          <p className="px-1 text-[12px] font-semibold text-ink">Deploys</p>
          <ul className="mt-1.5 divide-y divide-line-soft">
            {deploys.map((d) => (
              <li key={d.v} className="flex items-center gap-2.5 px-1 py-2">
                <span className="tnum w-7 text-[12px] font-semibold text-ink">{d.v}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[12px] text-ink">{d.text}</span>
                  <span className="block text-[11px] text-ink-3">{d.when}</span>
                </span>
                {d.live ? (
                  <span className="rounded-md bg-good-soft px-1.5 py-0.5 text-[11px] font-medium text-good-text">Live</span>
                ) : d.v === 'v22' ? (
                  <FakeButton icon={RotateCcw} size="xs">
                    Roll back
                  </FakeButton>
                ) : null}
              </li>
            ))}
          </ul>
        </Floating>
      </Mock>
    </div>
  )
}
