import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Field, Input, Select } from '@/components/ui'
import { BillingToggle } from './PlanCards'
import { BOT_ADDON, PC_PLANS, PC_SCHEDULES, pcMonthly, planById, usd, YEARLY_MONTHS_CHARGED, type Billing } from './plans'

type PaidPlan = 'business' | 'personal'

function toCount(value: string, min: number, max: number) {
  const n = Math.floor(Number(value))
  if (!Number.isFinite(n)) return min
  return Math.min(max, Math.max(min, n))
}

/** Seats, cloud PCs and extra bots in, a monthly and a yearly total out. */
export function CostEstimator() {
  const [plan, setPlan] = useState<PaidPlan>('business')
  const [members, setMembers] = useState('12')
  const [billing, setBilling] = useState<Billing>('yearly')
  const [pcs, setPcs] = useState('2')
  const [pcPlan, setPcPlan] = useState<string>(PC_PLANS[1]!.id)
  const [schedule, setSchedule] = useState<string>(PC_SCHEDULES[1]!.id)
  const [bots, setBots] = useState('0')

  const info = planById(plan)
  const seatPrice = info.monthly ?? 0
  const seats = plan === 'personal' ? 1 : toCount(members, 1, 2000)
  const pcCount = toCount(pcs, 0, 200)
  const botCount = toCount(bots, 0, 200)
  const machine = PC_PLANS.find((p) => p.id === pcPlan) ?? PC_PLANS[0]!
  const sched = PC_SCHEDULES.find((s) => s.id === schedule) ?? PC_SCHEDULES[0]!

  const seatMonthly = billing === 'yearly' ? (seats * seatPrice * YEARLY_MONTHS_CHARGED) / 12 : seats * seatPrice
  const pcEach = pcMonthly(machine.price, sched)
  const pcMonthlyTotal = pcCount * pcEach
  const botMonthly = botCount * BOT_ADDON.alwaysOn
  const perMonth = seatMonthly + pcMonthlyTotal + botMonthly
  const perYear = (billing === 'yearly' ? seats * seatPrice * YEARLY_MONTHS_CHARGED : seats * seatPrice * 12) + 12 * (pcMonthlyTotal + botMonthly)
  const yearlySaving = seats * seatPrice * (12 - YEARLY_MONTHS_CHARGED)
  const seatUnit = billing === 'yearly' ? (seatPrice * YEARLY_MONTHS_CHARGED) / 12 : seatPrice

  return (
    <div className="grid grid-cols-1 overflow-hidden rounded-[var(--radius-showcase)] border border-line bg-surface lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
      <form className="flex flex-col gap-8 p-6 sm:p-8" onSubmit={(e) => e.preventDefault()} aria-label="Cost estimator">
        <fieldset className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <legend className="heading mb-4 text-[17px] text-ink">People</legend>
          <Field label="Plan">
            {(id) => (
              <Select id={id} value={plan} onChange={(e) => setPlan(e.target.value as PaidPlan)}>
                <option value="business">Business, $18 per member</option>
                <option value="personal">Personal, $8 for one person</option>
              </Select>
            )}
          </Field>
          <Field label="Members" hint={plan === 'personal' ? 'Personal is for one person.' : 'Guests are free and not counted.'}>
            {(id) => (
              <Input
                id={id}
                type="number"
                inputMode="numeric"
                min={1}
                max={2000}
                step={1}
                value={plan === 'personal' ? '1' : members}
                disabled={plan === 'personal'}
                onChange={(e) => setMembers(e.target.value)}
                onBlur={() => setMembers(String(toCount(members, 1, 2000)))}
                className="tnum"
              />
            )}
          </Field>
          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <p className="text-[13px] font-medium text-ink-2" aria-hidden>
              Billing period
            </p>
            <div className="overflow-x-auto">
              <BillingToggle value={billing} onChange={setBilling} />
            </div>
          </div>
        </fieldset>

        <div className="border-t border-line pt-7">
          <fieldset className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <legend className="heading mb-4 text-[17px] text-ink">Machines and bots</legend>
            <Field label="Cloud PCs">
              {(id) => (
                <Input
                  id={id}
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={200}
                  step={1}
                  value={pcs}
                  onChange={(e) => setPcs(e.target.value)}
                  onBlur={() => setPcs(String(toCount(pcs, 0, 200)))}
                  className="tnum"
                />
              )}
            </Field>
            <Field label="Machine size">
              {(id) => (
                <Select id={id} value={pcPlan} onChange={(e) => setPcPlan(e.target.value)} disabled={pcCount === 0}>
                  {PC_PLANS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}, {p.vcpu} vCPU, {p.ramGb} GB
                    </option>
                  ))}
                </Select>
              )}
            </Field>
            <Field label="Power schedule" className="sm:col-span-2">
              {(id) => (
                <Select id={id} value={schedule} onChange={(e) => setSchedule(e.target.value)} disabled={pcCount === 0}>
                  {PC_SCHEDULES.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.label}
                    </option>
                  ))}
                </Select>
              )}
            </Field>
            <Field label="Extra always-on bots" hint={`${info.name} includes ${plan === 'business' ? '10 per workspace' : '3'}. Each extra bot is ${usd(BOT_ADDON.alwaysOn)} a month.`} className="sm:col-span-2">
              {(id) => (
                <Input
                  id={id}
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={200}
                  step={1}
                  value={bots}
                  onChange={(e) => setBots(e.target.value)}
                  onBlur={() => setBots(String(toCount(bots, 0, 200)))}
                  className="tnum sm:max-w-[50%]"
                />
              )}
            </Field>
          </fieldset>
        </div>
      </form>

      <div className="flex flex-col border-t border-line bg-paper p-6 sm:p-8 lg:border-l lg:border-t-0" aria-live="polite">
        <h3 className="heading text-[17px] text-ink">Your estimate</h3>
        <dl className="mt-5 grid grid-cols-2 gap-4">
          <div>
            <dt className="text-[13px] text-ink-3">{billing === 'yearly' ? 'Per month, on average' : 'Per month'}</dt>
            <dd className="tnum mt-1 text-[38px] font-bold leading-none text-ink stretch-cond sm:text-[44px]">{usd(perMonth)}</dd>
          </div>
          <div>
            <dt className="text-[13px] text-ink-3">Per year</dt>
            <dd className="tnum mt-1 text-[38px] font-bold leading-none text-ink stretch-cond sm:text-[44px]">{usd(perYear)}</dd>
          </div>
        </dl>

        <dl className="mt-7 divide-y divide-line border-y border-line text-[14px]">
          <div className="flex justify-between gap-4 py-3">
            <dt className="text-ink-2">
              {plan === 'personal' ? 'Personal plan' : `${seats.toLocaleString('en-US')} ${seats === 1 ? 'member' : 'members'} at ${usd(seatUnit)}`}
            </dt>
            <dd className="tnum font-medium text-ink">{usd(seatMonthly)}</dd>
          </div>
          <div className="flex justify-between gap-4 py-3">
            <dt className="text-ink-2">{pcCount === 0 ? 'No cloud PCs' : `${pcCount} ${machine.name} ${pcCount === 1 ? 'machine' : 'machines'}, ${sched.short.toLowerCase()}`}</dt>
            <dd className="tnum font-medium text-ink">{usd(pcMonthlyTotal)}</dd>
          </div>
          <div className="flex justify-between gap-4 py-3">
            <dt className="text-ink-2">{botCount === 0 ? 'No extra bots' : `${botCount} extra ${botCount === 1 ? 'bot' : 'bots'}`}</dt>
            <dd className="tnum font-medium text-ink">{usd(botMonthly)}</dd>
          </div>
        </dl>
        <p className="mt-2 text-right text-[12px] text-ink-3">Amounts per month</p>

        <p className="mt-6 rounded-[var(--radius-control)] bg-surface px-4 py-3 text-[14px] leading-relaxed text-ink-2">
          {billing === 'yearly' ? (
            <>
              Yearly billing saves <span className="tnum font-semibold text-ink">{usd(yearlySaving)}</span> a year on seats. Seats are paid up front; machines and bots are billed
              monthly for what they used.
            </>
          ) : (
            <>
              Switch to yearly billing and save <span className="tnum font-semibold text-ink">{usd(yearlySaving)}</span> a year on seats. Machines and bots are always billed monthly.
            </>
          )}
        </p>

        <div className="mt-auto pt-6 text-[13.5px] leading-relaxed text-ink-3">
          {plan === 'business' && seats >= 50 ? (
            <p>
              At {seats.toLocaleString('en-US')} members, Enterprise is often the better fit.{' '}
              <Link to="/company/contact" className="font-semibold text-night hover:underline">
                Ask sales for a quote
              </Link>
            </p>
          ) : (
            <p>Prices exclude tax. Estimates for scheduled machines assume typical hours; you pay for the hours a machine is actually on.</p>
          )}
        </div>
      </div>
    </div>
  )
}
