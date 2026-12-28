import { useState, type ReactNode } from 'react'
import { Copy } from 'lucide-react'
import { Button, IconButton, toast } from '@/components/ui'
import { MemberChip, useMemberMap } from '@/features/bots/people'
import { estimateLatency, useCompute, type CloudPc, type PcPower } from '@/store/compute'
import { useMe, type TeamMember } from '@/store/team'
import { fmtDate, fmtMoney } from '@/lib/utils'
import { OsGlyph } from './OsGlyph'
import { PcMetricsChart } from './PcMetricsChart'
import { PowerEditor, powerError } from './PowerEditor'
import { OS_INFO, describePower, describeSize } from './pcMeta'

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-1 gap-0.5 py-2.5 sm:grid-cols-[150px_minmax(0,1fr)] sm:gap-3">
      <dt className="text-[13px] text-ink-3">{label}</dt>
      <dd className="min-w-0 text-[13.5px] text-ink">{children}</dd>
    </div>
  )
}

function PowerRow({ pc }: { pc: CloudPc }) {
  const setPower = useCompute((s) => s.setPower)
  const [draft, setDraft] = useState<PcPower | null>(null)

  if (!draft) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span>{describePower(pc.power)}</span>
        <Button variant="ghost" size="sm" onClick={() => setDraft(pc.power)}>
          Change
        </Button>
      </div>
    )
  }
  const error = powerError(draft)
  return (
    <div className="flex flex-col gap-3">
      <PowerEditor value={draft} onChange={setDraft} />
      <div className="flex justify-end gap-2">
        <Button variant="secondary" size="sm" onClick={() => setDraft(null)}>
          Cancel
        </Button>
        <Button
          size="sm"
          disabled={!!error}
          onClick={() => {
            setPower(pc.id, draft)
            setDraft(null)
            toast('Power settings saved', { description: `${pc.name} is set to “${describePower(draft)}”.` })
          }}
        >
          Save power settings
        </Button>
      </div>
    </div>
  )
}

function PeopleRows({ pc }: { pc: CloudPc }) {
  const members = useMemberMap()
  const me = useMe()
  const owner = pc.ownerId ? members.get(pc.ownerId) : undefined
  const shared = pc.sharedWith.map((id) => members.get(id)).filter((m): m is TeamMember => !!m)
  return (
    <>
      <Row label="Owner">
        <MemberChip member={owner} meId={me.id} />
        {owner && <span className="block text-[12.5px] text-ink-3">{owner.title}</span>}
      </Row>
      <Row label="Shared with">
        {shared.length ? (
          <ul className="flex flex-col gap-1.5">
            {shared.map((m) => (
              <li key={m.id}>
                <MemberChip member={m} meId={me.id} />
              </li>
            ))}
          </ul>
        ) : (
          <span className="text-ink-3">No one else. Add people in Settings so they can connect.</span>
        )}
      </Row>
    </>
  )
}

export function PcOverview({ pc }: { pc: CloudPc }) {
  const copyIp = async () => {
    try {
      await navigator.clipboard.writeText(pc.ip)
      toast('IP address copied')
    } catch {
      toast('Couldn’t copy the IP address', { tone: 'error', description: 'Your browser blocked clipboard access. Select the address and copy it instead.' })
    }
  }

  return (
    <div className="flex flex-col gap-7">
      <section aria-labelledby="pc-live">
        <h3 id="pc-live" className="heading mb-3 text-[14.5px] text-ink">
          Live load
        </h3>
        <PcMetricsChart pc={pc} />
      </section>
      <section aria-labelledby="pc-specs">
        <h3 id="pc-specs" className="heading mb-1 text-[14.5px] text-ink">
          Machine
        </h3>
        <dl className="divide-y divide-line-soft">
          <Row label="Operating system">
            <span className="flex items-center gap-2">
              <OsGlyph os={pc.os} size={20} />
              {OS_INFO[pc.os].label}
            </span>
          </Row>
          <Row label="Plan">
            <span className="font-medium">{pc.size.plan}</span>
            <span className="tnum block text-[12.5px] text-ink-3">{describeSize(pc.size)}</span>
          </Row>
          <Row label="Region">
            {pc.region}
            <span className="tnum block text-[12.5px] text-ink-3">About {estimateLatency(pc.region)} ms from you</span>
          </Row>
          <Row label="IP address">
            <span className="flex items-center gap-1">
              <span className="tnum font-mono text-[13px]">{pc.ip}</span>
              <IconButton label="Copy IP address" size="icon-sm" onClick={copyIp}>
                <Copy className="size-3.5" />
              </IconButton>
            </span>
          </Row>
          <PeopleRows pc={pc} />
          <Row label="Created">
            <span className="tnum">{fmtDate(pc.createdAt, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
          </Row>
          <Row label="Power">
            <PowerRow pc={pc} />
          </Row>
          <Row label="Estimated cost">
            <span className="tnum">{fmtMoney(pc.monthlyCost)} a month</span>
          </Row>
        </dl>
      </section>
    </div>
  )
}
