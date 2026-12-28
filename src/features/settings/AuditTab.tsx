import { useMemo, useState } from 'react'
import { Download, Search } from 'lucide-react'
import { Badge, Button, Input, Panel, Segmented } from '@/components/ui'
import { useWorkspace, type AuditEvent } from '@/store/workspace'
import { fmtDateTime } from '@/lib/utils'

type Area = 'all' | AuditEvent['area']

export function AuditTab() {
  const audit = useWorkspace((s) => s.audit)
  const [area, setArea] = useState<Area>('all')
  const [query, setQuery] = useState('')

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase()
    return audit.filter((e) => (area === 'all' || e.area === area) && (!q || `${e.actor} ${e.action} ${e.target}`.toLowerCase().includes(q)))
  }, [audit, area, query])

  const exportCsv = () => {
    const esc = (v: string) => `"${v.replace(/"/g, '""')}"`
    const csv = ['Time,Actor,Action,Target,Area,IP', ...rows.map((e) => [e.at, e.actor, e.action, e.target, e.area, e.ip].map(esc).join(','))].join('\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
    const a = Object.assign(document.createElement('a'), { href: url, download: 'daylinka-audit-log.csv' })
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <Panel>
      <div className="flex flex-wrap items-center gap-3 border-b border-line-soft px-5 py-4">
        <div className="overflow-x-auto">
          <Segmented<Area>
            size="sm"
            label="Filter by area"
            value={area}
            onChange={setArea}
            items={(['all', 'Access', 'Meet', 'Compute', 'Workspace', 'Billing'] as Area[]).map((a) => ({ value: a, label: a === 'all' ? 'Everything' : a }))}
          />
        </div>
        <div className="relative ml-auto w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-3" aria-hidden />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search people, actions, targets" aria-label="Search audit log" className="h-9 pl-9" />
        </div>
        <Button size="sm" variant="secondary" icon={<Download className="size-4" />} onClick={exportCsv}>
          Export CSV
        </Button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="text-[12.5px] text-ink-3">
            <tr className="border-b border-line-soft">
              <th className="px-5 py-2.5 font-medium">When</th>
              <th className="px-3 py-2.5 font-medium">Who</th>
              <th className="px-3 py-2.5 font-medium">What happened</th>
              <th className="px-3 py-2.5 font-medium">Area</th>
              <th className="px-5 py-2.5 font-medium">IP address</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line-soft">
            {rows.map((e) => (
              <tr key={e.id}>
                <td className="tnum whitespace-nowrap px-5 py-3 text-ink-3">{fmtDateTime(e.at)}</td>
                <td className="px-3 py-3 text-ink">{e.actor}</td>
                <td className="px-3 py-3 text-ink-2">
                  {e.action} <span className="text-ink">{e.target}</span>
                </td>
                <td className="px-3 py-3">
                  <Badge>{e.area}</Badge>
                </td>
                <td className="tnum px-5 py-3 font-mono text-[12.5px] text-ink-3">{e.ip}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && <p className="px-5 py-10 text-center text-sm text-ink-3">No events match these filters. Try another area or clear the search.</p>}
      </div>
    </Panel>
  )
}
