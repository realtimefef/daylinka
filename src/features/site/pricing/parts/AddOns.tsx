import { Bot, HardDrive } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { BOT_ADDON, PC_PLANS, PC_SCHEDULES, pcDiskOnly, pcHours, pcMonthly, PLANS, STORAGE_ADDON, STORAGE_INCLUDED, usd } from './plans'

function specs(p: (typeof PC_PLANS)[number]) {
  return `${p.vcpu} vCPU, ${p.ramGb} GB memory, ${p.storageGb} GB disk${p.gpu ? `, ${p.gpu}` : ''}`
}

/** Per-machine prices for each size, on each power schedule. */
export function CloudPcPrices() {
  const [always, workday, sleep] = [PC_SCHEDULES[0]!, PC_SCHEDULES[1]!, PC_SCHEDULES[2]!]
  return (
    <div>
      <div className="overflow-x-auto rounded-[var(--radius-panel)] border border-line bg-surface">
        <table className="w-full min-w-[760px] text-left text-[14px]">
          <caption className="sr-only">Cloud PC prices per machine, per month, by size and power schedule</caption>
          <thead>
            <tr className="border-b border-line align-bottom">
              <th scope="col" className="w-[32%] px-5 py-4 text-[13px] font-medium text-ink-3">
                Machine
              </th>
              <th scope="col" className="px-4 py-4 font-semibold text-ink">
                {always.label}
                <span className="tnum block text-[12px] font-normal text-ink-3">{pcHours(always)} hours a month</span>
              </th>
              <th scope="col" className="px-4 py-4 font-semibold text-ink">
                {workday.label}
                <span className="tnum block text-[12px] font-normal text-ink-3">About {pcHours(workday)} hours</span>
              </th>
              <th scope="col" className="px-4 py-4 font-semibold text-ink">
                {sleep.label}
                <span className="tnum block text-[12px] font-normal text-ink-3">About {pcHours(sleep)} hours</span>
              </th>
              <th scope="col" className="px-4 py-4 font-semibold text-ink">
                Switched off
                <span className="block text-[12px] font-normal text-ink-3">Disk only</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {PC_PLANS.map((p) => (
              <tr key={p.id} className="border-b border-line-soft last:border-0">
                <th scope="row" className="px-5 py-3.5 font-normal">
                  <span className="block font-semibold text-ink">{p.name}</span>
                  <span className="block text-[12.5px] text-ink-3">{specs(p)}</span>
                </th>
                <td className="tnum px-4 py-3.5 font-semibold text-ink">{usd(pcMonthly(p.price, always))}</td>
                <td className="tnum px-4 py-3.5 text-ink">{usd(pcMonthly(p.price, workday))}</td>
                <td className="tnum px-4 py-3.5 text-ink">{usd(pcMonthly(p.price, sleep))}</td>
                <td className="tnum px-4 py-3.5 text-ink-2">{usd(pcDiskOnly(p.price))}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-4 max-w-[86ch] text-[13.5px] leading-relaxed text-ink-3">
        Prices are per machine, per month, in US dollars. The disk is billed all month; compute is billed only for the hours a machine is on, so scheduled and auto-sleep
        prices are estimates based on typical hours. The Student plan includes 20 hours a month on a Starter machine.
      </p>
    </div>
  )
}

function AddOnCard({
  icon: Icon,
  title,
  price,
  unit,
  text,
  included,
}: {
  icon: LucideIcon
  title: string
  price: string
  unit: string
  text: string
  included: { plan: string; value: string }[]
}) {
  return (
    <div className="flex flex-col rounded-[var(--radius-panel)] border border-line bg-surface p-6 sm:p-7">
      <div className="flex items-center gap-3">
        <span className="grid size-9 place-items-center rounded-[10px] bg-night-soft text-night">
          <Icon className="size-[18px]" aria-hidden />
        </span>
        <h4 className="heading text-[18px] text-ink">{title}</h4>
      </div>
      <p className="mt-5 flex items-baseline gap-2">
        <span className="tnum text-[40px] font-bold leading-none text-ink stretch-cond">{price}</span>
        <span className="text-[14px] text-ink-3">{unit}</span>
      </p>
      <p className="mt-3 text-[14.5px] leading-relaxed text-ink-2">{text}</p>
      <dl className="mt-6 divide-y divide-line-soft border-t border-line text-[13.5px]">
        {included.map((i) => (
          <div key={i.plan} className="flex justify-between gap-4 py-2.5">
            <dt className="text-ink-3">Included on {i.plan}</dt>
            <dd className="tnum text-right font-medium text-ink">{i.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

/** Bot runtime and storage beyond what a plan includes. */
export function OtherAddOns() {
  const names = Object.fromEntries(PLANS.map((p) => [p.id, p.name])) as Record<(typeof PLANS)[number]['id'], string>
  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
      <AddOnCard
        icon={Bot}
        title="Extra bot runtime"
        price={usd(BOT_ADDON.alwaysOn)}
        unit="per always-on bot, per month"
        text={`For scheduled jobs, extra runtime is ${usd(BOT_ADDON.scheduledBlock)} per ${BOT_ADDON.scheduledBlockHours} hours beyond what your plan includes. Bots restart themselves after a crash at no extra cost.`}
        included={[
          { plan: names.student, value: '1 scheduled bot, 100 hours' },
          { plan: names.personal, value: '3 always-on bots' },
          { plan: names.business, value: '10 always-on bots' },
          { plan: names.enterprise, value: 'Sized to your agreement' },
        ]}
      />
      <AddOnCard
        icon={HardDrive}
        title="Extra storage"
        price={usd(STORAGE_ADDON.per100Gb)}
        unit="per 100 GB, per month"
        text="Storage covers files, the documents vault, bot logs and cloud PC snapshots. A cloud PC’s own disk is part of the machine price."
        included={[
          { plan: names.student, value: STORAGE_INCLUDED.student },
          { plan: names.personal, value: STORAGE_INCLUDED.personal },
          { plan: names.business, value: `${STORAGE_INCLUDED.business}, pooled` },
          { plan: names.enterprise, value: STORAGE_INCLUDED.enterprise },
        ]}
      />
    </div>
  )
}
