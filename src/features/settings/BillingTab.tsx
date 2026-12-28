import { useState } from 'react'
import { CreditCard, Download, FileText } from 'lucide-react'
import { BarChart } from '@/components/charts/Charts'
import { Badge, Button, Dialog, Panel, PanelHeader, Progress, toast } from '@/components/ui'
import { useAuth, type Plan } from '@/store/auth'
import { addDays, cn, fmtDate, fmtMoney } from '@/lib/utils'

const PLANS: { name: Plan; price: string; text: string }[] = [
  { name: 'Free', price: '$0', text: 'Student plan with a school email' },
  { name: 'Personal', price: '$8 / month', text: 'Three always-on bots and the documents vault' },
  { name: 'Business', price: '$18 / member / month', text: 'Team rooms, interview kits, invoices and admin roles' },
  { name: 'Enterprise', price: 'Custom', text: 'SSO, SCIM, audit log, data residency and an SLA' },
]

const usage = [
  { label: 'Bot runtime', used: 1840, limit: 3000, unit: 'hours' },
  { label: 'Cloud PC hours', used: 612, limit: 1000, unit: 'hours' },
  { label: 'Meeting minutes', used: 18450, limit: 50000, unit: 'minutes' },
  { label: 'Storage', used: 182, limit: 250, unit: 'GB' },
]

const months = Array.from({ length: 6 }, (_, i) => {
  const d = new Date()
  d.setMonth(d.getMonth() - (5 - i))
  return d
})
const spend = [1820, 1940, 2210, 2105, 2480, 2364]

export function BillingTab() {
  const user = useAuth((s) => s.user)!
  const update = useAuth((s) => s.update)
  const [choosing, setChoosing] = useState(false)
  const renews = addDays(new Date(), 19)

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <Panel>
        <PanelHeader
          title="Plan"
          actions={
            <Button size="sm" variant="secondary" onClick={() => setChoosing(true)}>
              Change plan
            </Button>
          }
        />
        <div className="p-5">
          <p className="heading text-[24px] text-ink">{user.plan}</p>
          <p className="mt-1 text-[13.5px] text-ink-3">{PLANS.find((p) => p.name === user.plan)?.text}. Renews {fmtDate(renews, { month: 'long', day: 'numeric' })}.</p>
          <ul className="mt-6 flex flex-col gap-4">
            {usage.map((u) => {
              const pct = (u.used / u.limit) * 100
              return (
                <li key={u.label}>
                  <div className="mb-1.5 flex justify-between text-[13.5px]">
                    <span className="text-ink">{u.label}</span>
                    <span className="tnum text-ink-3">
                      {u.used.toLocaleString()} of {u.limit.toLocaleString()} {u.unit}
                    </span>
                  </div>
                  <Progress value={pct} tone={pct > 85 ? 'critical' : 'night'} label={`${u.label} usage`} />
                </li>
              )
            })}
          </ul>
        </div>
      </Panel>

      <Panel>
        <PanelHeader title="Spend, last 6 months" description="Plan seats plus compute billed per hour." />
        <div className="p-5">
          <BarChart
            ariaLabel="Monthly spend for the last six months"
            data={months.map((m, i) => ({ label: fmtDate(m, { month: 'short' }), value: spend[i]!, detail: fmtDate(m, { month: 'long', year: 'numeric' }) }))}
            formatValue={(n) => fmtMoney(n, 'USD', true)}
            height={220}
          />
        </div>
      </Panel>

      <Panel>
        <PanelHeader title="Payment method" />
        <div className="flex items-center gap-4 p-5">
          <span className="grid h-10 w-14 place-items-center rounded-md border border-line bg-paper">
            <CreditCard className="size-5 text-ink-2" aria-hidden />
          </span>
          <div className="flex-1">
            <p className="text-sm font-medium text-ink">Card ending 4242</p>
            <p className="text-[12.5px] text-ink-3">Expires 08/2029, billing email {user.email}</p>
          </div>
          <Button size="sm" variant="secondary" onClick={() => toast('Secure card form opened', { description: 'Card details are handled by the payment provider, never stored by Daylinka.' })}>
            Update card
          </Button>
        </div>
      </Panel>

      <Panel>
        <PanelHeader title="Invoices" />
        <ul className="divide-y divide-line-soft">
          {months
            .slice()
            .reverse()
            .slice(0, 4)
            .map((m, i) => (
              <li key={m.toISOString()} className="flex items-center gap-3 px-5 py-3">
                <FileText className="size-4 text-ink-3" aria-hidden />
                <span className="flex-1 text-sm text-ink">{fmtDate(m, { month: 'long', year: 'numeric' })}</span>
                <span className="tnum text-sm text-ink-2">{fmtMoney(spend[5 - i]!)}</span>
                <Badge tone={i === 0 ? 'warn' : 'good'}>{i === 0 ? 'Upcoming' : 'Paid'}</Badge>
                <button
                  type="button"
                  aria-label={`Download invoice for ${fmtDate(m, { month: 'long', year: 'numeric' })}`}
                  disabled={i === 0}
                  onClick={() => {
                    const text = `Daylinka invoice\n${fmtDate(m, { month: 'long', year: 'numeric' })}\nWorkspace: ${user.org}\nTotal: ${fmtMoney(spend[5 - i]!)}\n`
                    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain' }))
                    const a = Object.assign(document.createElement('a'), { href: url, download: `daylinka-invoice-${m.getFullYear()}-${m.getMonth() + 1}.txt` })
                    a.click()
                    URL.revokeObjectURL(url)
                  }}
                  className="grid size-8 place-items-center rounded-md text-ink-3 hover:bg-ink/5 hover:text-ink disabled:opacity-30"
                >
                  <Download className="size-4" />
                </button>
              </li>
            ))}
        </ul>
      </Panel>

      <Dialog open={choosing} onClose={() => setChoosing(false)} title="Change plan" description="Changes apply now. We prorate the difference on your next invoice." size="lg">
        <div role="radiogroup" aria-label="Plans" className="grid gap-2">
          {PLANS.map((p) => (
            <button
              key={p.name}
              type="button"
              role="radio"
              aria-checked={user.plan === p.name}
              onClick={() => {
                update({ plan: p.name })
                setChoosing(false)
                toast('Plan changed', { tone: 'success', description: `You’re now on ${p.name}.` })
              }}
              className={cn(
                'flex items-center justify-between gap-4 rounded-[var(--radius-control)] border p-4 text-left transition-colors',
                user.plan === p.name ? 'border-night bg-night-soft' : 'border-line hover:border-ink-3/40',
              )}
            >
              <span>
                <span className="block font-semibold text-ink">{p.name}</span>
                <span className="block text-[13px] text-ink-3">{p.text}</span>
              </span>
              <span className="tnum shrink-0 text-sm text-ink-2">{p.price}</span>
            </button>
          ))}
        </div>
      </Dialog>
    </div>
  )
}
