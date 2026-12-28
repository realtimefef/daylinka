import { useState } from 'react'
import { CheckCircle2, RotateCcw } from 'lucide-react'
import { Segmented } from '@/components/ui'
import { MoreLinks } from './MoreLinks'

const logs: { time: string; level: 'info' | 'warn' | 'error'; text: string }[] = [
  { time: '06:00:01', level: 'info', text: 'Fetched 1,240 listings in 3.2s' },
  { time: '06:00:02', level: 'info', text: '14 prices dropped, posted to #deals' },
  { time: '06:12:40', level: 'warn', text: 'Source rate limit reached, retrying in 30s' },
  { time: '06:13:11', level: 'info', text: 'Retry succeeded' },
  { time: '07:02:09', level: 'error', text: 'Process exited with code 137 (out of memory)' },
  { time: '07:02:10', level: 'info', text: 'Auto-restart 1 of 5, starting' },
  { time: '07:02:14', level: 'info', text: 'Running again on node 22 in Frankfurt' },
]

const levelColor = { info: 'text-[#9fe3c4]', warn: 'text-[#f5c983]', error: 'text-[#ff9a9a]' }

const plans = [
  { value: 'starter', label: 'Starter', spec: '2 vCPU, 4 GB RAM, 64 GB SSD', price: 19 },
  { value: 'standard', label: 'Standard', spec: '4 vCPU, 16 GB RAM, 128 GB SSD', price: 49 },
  { value: 'pro', label: 'Pro', spec: '8 vCPU, 32 GB RAM, 256 GB SSD', price: 99 },
  { value: 'gpu', label: 'GPU', spec: '8 vCPU, 32 GB RAM, 512 GB SSD, 24 GB GPU', price: 279 },
] as const

type PlanValue = (typeof plans)[number]['value']
type Power = 'always' | 'weekdays'

function PcEstimator() {
  const [plan, setPlan] = useState<PlanValue>('standard')
  const [power, setPower] = useState<Power>('always')
  const p = plans.find((x) => x.value === plan)!
  const price = power === 'always' ? p.price : Math.round(p.price * 0.45)
  return (
    <div className="rounded-[var(--radius-panel)] border border-white/10 bg-white/[0.04] p-5">
      <p className="heading text-[16px]">Price a cloud PC</p>
      <div className="mt-4 flex flex-col gap-4">
        <div className="overflow-x-auto [&_[role=radiogroup]]:bg-white/10 [&_[role=radio][aria-checked=false]]:text-white/65">
          <Segmented<PlanValue> label="Machine size" value={plan} onChange={setPlan} items={plans.map((x) => ({ value: x.value, label: x.label }))} />
        </div>
        <p className="text-[14px] text-white/70">{p.spec}</p>
        <div className="[&_[role=radiogroup]]:bg-white/10 [&_[role=radio][aria-checked=false]]:text-white/65">
          <Segmented<Power>
            label="Power schedule"
            value={power}
            onChange={setPower}
            items={[
              { value: 'always', label: 'Always on, 24×7' },
              { value: 'weekdays', label: 'Weekdays 08:00–20:00' },
            ]}
          />
        </div>
        <div className="flex items-end justify-between border-t border-white/10 pt-4">
          <p className="text-[13.5px] text-white/60">Estimated monthly cost, storage included</p>
          <p className="tnum text-[34px] font-bold leading-none stretch-cond" aria-live="polite">
            ${price}
            <span className="text-[14px] font-normal text-white/55">/mo</span>
          </p>
        </div>
      </div>
    </div>
  )
}

export function ComputeSection() {
  return (
    <section id="compute" className="on-dark scroll-mt-16 bg-night-deep text-white">
      <div className="mx-auto max-w-[1240px] px-5 py-20 sm:px-8 lg:py-28">
        <div className="max-w-[760px]">
          <h2 className="display text-[36px] sm:text-[46px]">Computers and bots that keep working after you log off.</h2>
          <p className="mt-5 max-w-[56ch] text-[16.5px] leading-relaxed text-white/70">
            Close the laptop and your scraper keeps scraping, your Discord bot keeps answering and your cloud PC keeps rendering. When something crashes, Daylinka
            restarts it and tells you why.
          </p>
          <MoreLinks
            dark
            className="mt-6"
            links={[
              { to: '/product/bot-runner', label: 'Bot runner' },
              { to: '/product/automations', label: 'Automations' },
              { to: '/product/cloud-pcs', label: 'Cloud PCs' },
            ]}
          />
        </div>

        <div className="mt-14 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
          <div className="overflow-hidden rounded-[var(--radius-panel)] border border-white/10 bg-[#0a1238]">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-white/10 px-4 py-3 text-[13px]">
              <span className="font-medium">price-monitor</span>
              <span className="flex items-center gap-1.5 text-[#9fe3c4]">
                <CheckCircle2 className="size-3.5" aria-hidden />
                Running for 6d 4h
              </span>
              <span className="flex items-center gap-1.5 text-white/55">
                <RotateCcw className="size-3.5" aria-hidden />
                Auto-restart on
              </span>
              <span className="ml-auto text-white/65">Every day at 06:00, Frankfurt</span>
            </div>
            <ol className="px-4 py-4 font-mono text-[12.5px] leading-[1.9]" aria-label="Example bot log">
              {logs.map((l) => (
                <li key={l.time} className="grid grid-cols-[auto_3.2rem_minmax(0,1fr)] gap-3">
                  <span className="tnum text-white/60">{l.time}</span>
                  <span className={levelColor[l.level]}>{l.level}</span>
                  <span className="text-white/85">{l.text}</span>
                </li>
              ))}
            </ol>
          </div>
          <PcEstimator />
        </div>

        <div className="mt-14 grid grid-cols-1 gap-10 border-t border-white/10 pt-10 md:grid-cols-2">
          <div>
            <h3 className="heading text-[20px]">Bot runner</h3>
            <ul className="mt-4 flex flex-col gap-3 text-[15px] text-white/75">
              <li>Templates for Discord, Telegram and Slack bots, scrapers, webhooks and scheduled jobs.</li>
              <li>Deploy from a Git branch or upload a script. Node, Python, Go or your own container.</li>
              <li>Run always on, at set times, or on a cron schedule you can read in plain words.</li>
              <li>Live logs, CPU and memory charts, secrets, one-click rollback.</li>
            </ul>
          </div>
          <div>
            <h3 className="heading text-[20px]">Cloud PCs</h3>
            <ul className="mt-4 flex flex-col gap-3 text-[15px] text-white/75">
              <li>Windows 11 or Linux desktops with up to 8 vCPU, 32 GB RAM and a 24 GB GPU.</li>
              <li>Keep them on 24×7, on working hours, or asleep until you connect.</li>
              <li>Snapshots before risky changes, restore in a minute.</li>
              <li>Clipboard, file transfer, audio and multi-monitor straight from the browser.</li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
