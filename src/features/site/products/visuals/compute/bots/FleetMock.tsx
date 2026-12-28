import { Plus, Search, XCircle } from 'lucide-react'
import { Sparkline, SERIES } from '@/components/charts/Charts'
import type { BotTemplate } from '@/store/compute'
import { BOT_TEMPLATES } from '../catalog'
import { TemplateGlyph } from '../glyphs'
import { AppFrame } from '../../../../blocks'
import { AppScene, Card, Face, FakeButton, Floating, Mock, MockHeader, MockSegmented, Pill } from '../kit'
import type { PersonId } from '../people'

interface Row {
  name: string
  template: BotTemplate
  status: 'running' | 'warning' | 'idle' | 'failed' | 'stopped'
  label: string
  detail: string
  schedule: string
  owner: PersonId
  cpu: number[]
}

const rows: Row[] = [
  { name: 'Support bot', template: 'discord', status: 'running', label: 'Running', detail: 'Up 3d 4h', schedule: 'Always on', owner: 'tomas', cpu: [12, 14, 11, 18, 16, 22, 15, 13, 17, 14, 19, 16] },
  { name: 'price-watcher', template: 'scraper', status: 'warning', label: 'Recovered', detail: 'Crashed 18 min ago', schedule: 'Every 4 hours', owner: 'ryan', cpu: [8, 34, 52, 61, 70, 88, 4, 6, 41, 55, 58, 49] },
  { name: 'Nightly backup', template: 'cron', status: 'idle', label: 'Scheduled', detail: 'Next run at 06:00', schedule: 'Every day at 06:00', owner: 'dana', cpu: [2, 2, 3, 2, 2, 2, 3, 2, 2, 2, 2, 2] },
  { name: 'Report builder', template: 'cron', status: 'failed', label: 'Failed', detail: 'Crashed 3 days ago', schedule: 'Fridays at 21:00', owner: 'abigail', cpu: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { name: 'Webhook relay', template: 'api', status: 'running', label: 'Running', detail: 'Up 6d 7h', schedule: 'Always on', owner: 'ryan', cpu: [21, 25, 19, 28, 24, 31, 27, 22, 26, 30, 24, 27] },
  { name: 'Market signals', template: 'trading', status: 'stopped', label: 'Stopped', detail: 'Not running', schedule: 'Always on', owner: 'alex', cpu: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
]

/** The bot runner's fleet table with the summary strip and a crash toast. */
export function FleetMock() {
  return (
    <div className="relative">
      <AppFrame path="/app/bots">
        <AppScene active="/app/bots" className="p-4 sm:p-5">
          <MockHeader title="Bot runner" sub="Bots and scheduled jobs that keep running after you log off" right={<FakeButton variant="primary" icon={Plus}>Deploy a bot</FakeButton>} />
          <Card className="mt-4 grid grid-cols-3 divide-x divide-line-soft">
            <div className="px-3.5 py-3">
              <p className="text-[11.5px] text-ink-3">Running</p>
              <p className="tnum mt-0.5 text-[22px] font-semibold leading-none text-ink stretch-wide">
                4<span className="ml-1 text-[12px] font-normal text-ink-3 [font-stretch:100%]">of 6</span>
              </p>
            </div>
            <div className="min-w-0 px-3.5 py-3">
              <p className="text-[11.5px] text-ink-3">Needs attention</p>
              <p className="mt-1 flex items-center gap-1.5 truncate text-[12.5px] font-medium text-critical-text">
                <XCircle className="size-3.5 shrink-0" />
                <span className="truncate">Report builder</span>
              </p>
            </div>
            <div className="px-3.5 py-3">
              <p className="text-[11.5px] text-ink-3">Uptime, 30 days</p>
              <p className="tnum mt-0.5 text-[22px] font-semibold leading-none text-ink stretch-wide">99.2%</p>
            </div>
          </Card>
          <div className="mt-4 flex items-center justify-between gap-3">
            <MockSegmented items={['All bots', 'By owner']} active={0} />
            <span className="hidden h-7 w-40 items-center gap-1.5 rounded-[var(--radius-control)] border border-line bg-surface px-2 text-[12px] text-ink-3 md:flex">
              <Search className="size-3.5" />
              Search bots
            </span>
          </div>
          <Card className="mt-3 overflow-hidden">
            <ul className="divide-y divide-line-soft">
              {rows.map((r) => (
                <li key={r.name} className="grid grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] items-center gap-3 px-3.5 py-2.5 md:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)_minmax(0,0.95fr)_auto_3.5rem]">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <TemplateGlyph template={r.template} size={28} />
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-semibold text-ink">{r.name}</p>
                      <p className="truncate text-[11.5px] text-ink-3">{BOT_TEMPLATES[r.template].label}</p>
                    </div>
                  </div>
                  <div className="min-w-0">
                    <Pill status={r.status} label={r.label} />
                    <p className="tnum mt-0.5 truncate text-[11.5px] text-ink-3">{r.detail}</p>
                  </div>
                  <p className="hidden truncate text-[12px] text-ink-2 md:block">{r.schedule}</p>
                  <span className="hidden md:block">
                    <Face id={r.owner} size={22} />
                  </span>
                  <div className="hidden md:block">
                    <Sparkline values={r.cpu} color={r.cpu.every((v) => v === 0) ? 'var(--color-line)' : SERIES[0]} height={20} />
                  </div>
                </li>
              ))}
            </ul>
          </Card>
        </AppScene>
      </AppFrame>
      <Mock className="absolute -bottom-8 right-3 hidden w-[290px] sm:block lg:-right-4">
        <Floating className="flex gap-2.5 p-3.5">
          <XCircle className="mt-0.5 size-4 shrink-0 text-critical-text" />
          <div className="min-w-0 text-[12.5px]">
            <p className="font-semibold text-ink">price-watcher crashed</p>
            <p className="mt-0.5 leading-snug text-ink-2">Out of memory. It’s restarting on its own, and Ryan Mitchell was alerted.</p>
          </div>
        </Floating>
      </Mock>
    </div>
  )
}
