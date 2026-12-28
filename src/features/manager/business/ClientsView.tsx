import { useState } from 'react'
import { AlertTriangle, Handshake, MessageSquarePlus, Pencil, Plus } from 'lucide-react'
import { Button, EmptyState, IconButton, Panel, toast } from '@/components/ui'
import { useManager, type Client } from '@/store/manager'
import { useNow } from '@/lib/hooks'
import { fmtMoney, relativeTime, sum } from '@/lib/utils'
import { daysFromToday } from '../lib'
import { SearchInput } from '../components/SearchInput'
import { StatStrip, Toolbar } from '../components/Toolbar'
import { TableWrap, Td, Th, rowClass } from '../components/Table'
import { CLIENT_STAGE, STAGE_ORDER } from './businessMeta'
import { ClientDialog } from './ClientDialog'

const STALE_DAYS = 14

export function ClientsView() {
  const clients = useManager((s) => s.clients)
  const logContact = useManager((s) => s.logContact)
  const now = useNow(60_000)
  const [query, setQuery] = useState('')
  const [dialog, setDialog] = useState<{ client?: Client } | null>(null)

  const sinceContact = (c: Client) => -daysFromToday(c.lastContact, now)
  const isStale = (c: Client) => c.stage !== 'paused' && sinceContact(c) >= STALE_DAYS
  const q = query.trim().toLowerCase()
  const visible = q ? clients.filter((c) => `${c.name} ${c.contact} ${c.email}`.toLowerCase().includes(q)) : clients
  const value = (stages: Client['stage'][]) => sum(clients.filter((c) => stages.includes(c.stage)).map((c) => c.value))
  const stale = clients.filter(isStale)

  return (
    <div>
      <StatStrip
        items={[
          { label: 'Open pipeline', value: fmtMoney(value(['lead', 'proposal'])), sub: 'Leads and proposals' },
          { label: 'Active contracts', value: fmtMoney(value(['active'])), sub: `${clients.filter((c) => c.stage === 'active').length} clients` },
          { label: 'Clients', value: clients.length, sub: `${clients.filter((c) => c.stage === 'lead').length} new leads` },
          {
            label: 'Need a follow-up',
            value: <span className={stale.length ? 'text-warn-text' : undefined}>{stale.length}</span>,
            sub: `No contact in ${STALE_DAYS}+ days`,
          },
        ]}
      />

      <Toolbar
        actions={
          <Button icon={<Plus className="size-4" aria-hidden />} onClick={() => setDialog({})}>
            Add client
          </Button>
        }
      >
        <SearchInput value={query} onChange={setQuery} label="Search clients" placeholder="Search by company, person or email" />
      </Toolbar>

      <Panel>
        {visible.length === 0 ? (
          <EmptyState
            icon={<Handshake className="size-5" />}
            title={clients.length ? `No clients match “${query}”` : 'No clients yet'}
            description={clients.length ? 'Check the spelling or clear the search.' : 'Add a lead or a current client to start tracking your pipeline.'}
          />
        ) : (
          <TableWrap label="Client pipeline by stage" minWidth={820}>
            <thead>
              <tr>
                <Th>Client</Th>
                <Th>Contact details</Th>
                <Th className="text-right">Value</Th>
                <Th>Last contact</Th>
                <Th>
                  <span className="sr-only">Actions</span>
                </Th>
              </tr>
            </thead>
            {STAGE_ORDER.map((stage) => {
              const rows = visible.filter((c) => c.stage === stage).sort((a, b) => b.value - a.value)
              const meta = CLIENT_STAGE[stage]
              return (
                <tbody key={stage}>
                  <tr className="border-t border-line bg-paper/70">
                    <th scope="colgroup" colSpan={2} className="px-5 py-2 text-left">
                      <span className="inline-flex items-center gap-2 text-[13px] font-semibold text-ink">
                        <meta.Icon className="size-4 text-ink-3" aria-hidden />
                        {meta.label}
                        <span className="tnum rounded bg-ink/[0.06] px-1.5 text-[11.5px] font-medium text-ink-3">{rows.length}</span>
                      </span>
                    </th>
                    <td className="tnum px-4 py-2 text-right text-[13px] font-semibold text-ink">{fmtMoney(sum(rows.map((r) => r.value)))}</td>
                    <td colSpan={2} />
                  </tr>
                  {rows.length === 0 && (
                    <tr className="border-t border-line-soft">
                      <td colSpan={5} className="px-5 py-3 text-[13px] text-ink-3">
                        No clients in this stage.
                      </td>
                    </tr>
                  )}
                  {rows.map((c) => (
                      <tr key={c.id} className={rowClass}>
                        <Td>
                          <p className="font-medium text-ink">{c.name}</p>
                          <p className="text-[12.5px] text-ink-3">{c.contact}</p>
                        </Td>
                        <Td>
                          <a href={`mailto:${c.email}`} className="text-[13px] text-night hover:underline">
                            {c.email}
                          </a>
                          {c.phone && <p className="tnum text-[12.5px] text-ink-3">{c.phone}</p>}
                        </Td>
                        <Td className="tnum text-right font-medium text-ink">{fmtMoney(c.value)}</Td>
                        <Td>
                          {isStale(c) ? (
                            <span className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-warn-text">
                              <AlertTriangle className="size-3.5" aria-hidden />
                              No contact in {sinceContact(c)} days
                            </span>
                          ) : (
                            <span className="text-[13px] text-ink-2">{sinceContact(c) === 0 ? 'Today' : relativeTime(c.lastContact)}</span>
                          )}
                        </Td>
                        <Td>
                          <div className="flex items-center justify-end gap-1">
                            <Button
                              variant="secondary"
                              size="sm"
                              icon={<MessageSquarePlus className="size-3.5" aria-hidden />}
                              onClick={() => {
                                logContact(c.id)
                                toast('Contact logged', { tone: 'success', description: `Last contact with ${c.contact} set to today.` })
                              }}
                            >
                              Log contact
                            </Button>
                            <IconButton label={`Edit ${c.name}`} size="icon-sm" onClick={() => setDialog({ client: c })}>
                              <Pencil className="size-4" />
                            </IconButton>
                          </div>
                        </Td>
                      </tr>
                  ))}
                </tbody>
              )
            })}
          </TableWrap>
        )}
      </Panel>

      <ClientDialog key={dialog?.client?.id ?? 'new'} open={!!dialog} onClose={() => setDialog(null)} client={dialog?.client} />
    </div>
  )
}
