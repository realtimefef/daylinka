import { cn } from '@/lib/utils'
import { Card, Mock } from '../kit'
import { POWER_MODES, breakdown, planById, usd } from './pricing'

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

/** Power settings for a GPU machine on office hours: the week it's on, and what that costs. */
export function PowerMock() {
  const plan = planById('gpu')
  const picked = 'weekdays'
  const cost = breakdown(plan, picked)
  return (
    <Mock>
      <Card className="p-4 sm:p-5">
        <div className="flex items-baseline justify-between gap-3">
          <p className="heading text-[14px] text-ink">Power</p>
          <p className="truncate text-[11.5px] text-ink-3">Render box, {plan.name}</p>
        </div>
        <ul className="mt-3 divide-y divide-line-soft overflow-hidden rounded-[var(--radius-control)] border border-line">
          {POWER_MODES.map((m) => {
            const on = m.id === picked
            return (
              <li key={m.id} className={cn('flex items-center gap-3 px-3 py-2.5', on && 'bg-night-soft/50')}>
                <span className={cn('grid size-3.5 shrink-0 place-items-center rounded-full border-2', on ? 'border-night' : 'border-line')}>
                  {on && <span className="size-1.5 rounded-full bg-night-fill" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[12.5px] font-medium text-ink">{m.label}</span>
                  <span className="block truncate text-[11px] text-ink-3">{m.detail}</span>
                </span>
                <span className="tnum shrink-0 text-[12.5px] text-ink-2">{usd(breakdown(plan, m.id).total)}/mo</span>
              </li>
            )
          })}
        </ul>

        <div className="mt-4">
          <div className="grid grid-cols-[2.2rem_minmax(0,1fr)] items-center gap-x-2 gap-y-[3px]">
            {DAYS.map((d, di) => (
              <div key={d} className="contents">
                <span className="text-[10.5px] text-ink-3">{d}</span>
                <span className="grid grid-cols-24 gap-[2px]">
                  {Array.from({ length: 24 }, (_, h) => {
                    const lit = di < 5 && h >= 8 && h < 20
                    return <span key={h} className={cn('h-2.5 rounded-[2px]', lit ? 'bg-night-fill' : 'bg-line-soft')} />
                  })}
                </span>
              </div>
            ))}
            <span />
            <span className="relative mt-1 h-3.5 text-[10px] text-ink-3">
              {[0, 8, 20, 24].map((h) => (
                <span key={h} className={cn('tnum absolute', h === 0 ? '' : h === 24 ? '-translate-x-full' : '-translate-x-1/2')} style={{ left: `${(h / 24) * 100}%` }}>
                  {String(h).padStart(2, '0')}:00
                </span>
              ))}
            </span>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4 rounded-[var(--radius-control)] bg-paper px-3.5 py-3">
          <dl className="grid grid-cols-[auto_auto] gap-x-4 gap-y-0.5 text-[11.5px]">
            <dt className="text-ink-3">On for about</dt>
            <dd className="tnum text-right text-ink">{cost.hours} h a month</dd>
            <dt className="text-ink-3">Compute</dt>
            <dd className="tnum text-right text-ink">{usd(cost.compute)}</dd>
            <dt className="text-ink-3">Disk, all month</dt>
            <dd className="tnum text-right text-ink">{usd(cost.storage)}</dd>
          </dl>
          <p className="tnum text-right text-[24px] font-semibold leading-none text-ink stretch-wide">
            {usd(cost.total)}
            <span className="block pt-1 text-[11px] font-normal text-good-text [font-stretch:100%]">Saves {usd(Math.round((plan.price - cost.total) * 100) / 100)} on 24×7</span>
          </p>
        </div>
      </Card>
    </Mock>
  )
}
