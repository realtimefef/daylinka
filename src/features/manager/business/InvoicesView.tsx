import { useMemo, useState } from 'react'
import { CheckCircle2, FileText, Pencil, Plus, Printer, Send } from 'lucide-react'
import { Button, EmptyState, IconButton, Panel, PanelHeader, Segmented, toast } from '@/components/ui'
import { BarChart } from '@/components/charts/Charts'
import { useAuth } from '@/store/auth'
import { invoiceState, invoiceTotals, useManager, type Invoice, type InvoiceState } from '@/store/manager'
import { fmtMoney, sum } from '@/lib/utils'
import { daysFromToday, dueInfo, fmtDayKey, plural } from '../lib'
import { DueFlag } from '../components/DueFlag'
import { StatStrip, Toolbar } from '../components/Toolbar'
import { TableWrap, Td, Th, rowClass } from '../components/Table'
import { INVOICE_STATE, MetaBadge } from './businessMeta'
import { InvoiceDialog } from './InvoiceDialog'
import { printInvoice } from './printInvoice'

type Filter = 'all' | 'unpaid' | 'paid' | 'draft'

const FILTER_MATCH: Record<Filter, (s: InvoiceState) => boolean> = {
  all: () => true,
  unpaid: (s) => s === 'sent' || s === 'overdue',
  paid: (s) => s === 'paid',
  draft: (s) => s === 'draft',
}

function useRevenueByMonth(invoices: Invoice[]) {
  return useMemo(() => {
    const now = new Date()
    return Array.from({ length: 6 }, (_, i) => {
      const start = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1)
      const end = new Date(start.getFullYear(), start.getMonth() + 1, 1)
      const value = sum(
        invoices
          .filter((inv) => inv.status === 'paid' && inv.paidAt && new Date(inv.paidAt) >= start && new Date(inv.paidAt) < end)
          .map((inv) => invoiceTotals(inv).total),
      )
      return {
        label: start.toLocaleDateString(undefined, { month: 'short' }),
        detail: start.toLocaleDateString(undefined, { month: 'long', year: 'numeric' }),
        value,
      }
    })
  }, [invoices])
}

export function InvoicesView() {
  const invoices = useManager((s) => s.invoices)
  const clients = useManager((s) => s.clients)
  const markInvoiceSent = useManager((s) => s.markInvoiceSent)
  const markInvoicePaid = useManager((s) => s.markInvoicePaid)
  const user = useAuth((s) => s.user)
  const [filter, setFilter] = useState<Filter>('all')
  const [dialog, setDialog] = useState<{ invoice?: Invoice } | null>(null)

  const clientById = new Map(clients.map((c) => [c.id, c]))
  const revenue = useRevenueByMonth(invoices)
  const enriched = invoices.map((inv) => ({ inv, state: invoiceState(inv), total: invoiceTotals(inv).total }))
  const unpaid = enriched.filter((e) => e.state === 'sent' || e.state === 'overdue')
  const overdue = enriched.filter((e) => e.state === 'overdue')
  const paid30 = enriched.filter((e) => e.state === 'paid' && e.inv.paidAt && Date.now() - new Date(e.inv.paidAt).getTime() <= 30 * 86400000)
  const drafts = enriched.filter((e) => e.state === 'draft')
  const rows = enriched
    .filter((e) => FILTER_MATCH[filter](e.state))
    .sort((a, b) => b.inv.issued.localeCompare(a.inv.issued) || b.inv.number.localeCompare(a.inv.number))

  const sixMonthTotal = sum(revenue.map((r) => r.value))
  const topClients = useMemo(() => {
    const cutoff = new Date()
    cutoff.setMonth(cutoff.getMonth() - 6)
    const byClient = new Map<string, number>()
    invoices
      .filter((i) => i.status === 'paid' && i.paidAt && new Date(i.paidAt) >= cutoff)
      .forEach((i) => byClient.set(i.clientId, (byClient.get(i.clientId) ?? 0) + invoiceTotals(i).total))
    return [...byClient.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5)
  }, [invoices])

  const print = (inv: Invoice) => {
    const ok = printInvoice(inv, clientById.get(inv.clientId), {
      org: user?.org ?? 'Your business',
      name: user?.name ?? '',
      email: user?.email ?? '',
    })
    if (!ok) toast('Print window was blocked', { tone: 'error', description: 'Allow pop-ups for this site in your browser, then choose Print invoice again.' })
  }

  return (
    <div>
      <StatStrip
        items={[
          { label: 'Outstanding', value: fmtMoney(sum(unpaid.map((e) => e.total))), sub: plural(unpaid.length, 'unpaid invoice') },
          {
            label: 'Overdue',
            value: <span className={overdue.length ? 'text-critical-text' : undefined}>{fmtMoney(sum(overdue.map((e) => e.total)))}</span>,
            sub: overdue.length ? `${plural(overdue.length, 'invoice')} past due` : 'Nothing past due',
          },
          { label: 'Paid in the last 30 days', value: fmtMoney(sum(paid30.map((e) => e.total))), sub: plural(paid30.length, 'payment') },
          { label: 'Drafts', value: drafts.length, sub: 'Not sent yet' },
        ]}
      />

      <div className="mb-5 grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <Panel>
          <PanelHeader title="Payments received" description={`${fmtMoney(sixMonthTotal)} over the last 6 months`} />
          <div className="px-5 py-4">
            <BarChart data={revenue} ariaLabel="Paid revenue per month for the last 6 months" formatValue={(n) => fmtMoney(n, 'USD', true)} height={210} />
          </div>
        </Panel>
        <Panel>
          <PanelHeader title="Top clients" description="By payments in the last 6 months" />
          {topClients.length === 0 ? (
            <p className="px-5 py-4 text-[13.5px] text-ink-3">Paid invoices show up here.</p>
          ) : (
            <ol className="divide-y divide-line-soft">
              {topClients.map(([clientId, amount]) => (
                <li key={clientId} className="flex items-center justify-between gap-3 px-5 py-2.5">
                  <span className="truncate text-[13.5px] text-ink">{clientById.get(clientId)?.name ?? 'Former client'}</span>
                  <span className="tnum shrink-0 text-[13.5px] font-medium text-ink">{fmtMoney(amount)}</span>
                </li>
              ))}
            </ol>
          )}
        </Panel>
      </div>

      <Toolbar
        actions={
          <Button icon={<Plus className="size-4" aria-hidden />} onClick={() => setDialog({})}>
            Create invoice
          </Button>
        }
      >
        <Segmented<Filter>
          label="Show invoices"
          value={filter}
          onChange={setFilter}
          items={[
            { value: 'all', label: 'All' },
            { value: 'unpaid', label: 'Unpaid' },
            { value: 'paid', label: 'Paid' },
            { value: 'draft', label: 'Drafts' },
          ]}
        />
      </Toolbar>

      <Panel>
        {rows.length === 0 ? (
          <EmptyState
            icon={<FileText className="size-5" />}
            title={invoices.length ? 'No invoices in this view' : 'No invoices yet'}
            description={invoices.length ? 'Pick another filter to see the rest.' : 'Create an invoice with line items and tax, then print it or mark it sent.'}
          />
        ) : (
          <TableWrap label="Invoices" minWidth={880}>
            <thead>
              <tr>
                <Th>Invoice</Th>
                <Th>Issued</Th>
                <Th>Due</Th>
                <Th className="text-right">Amount</Th>
                <Th>Status</Th>
                <Th>
                  <span className="sr-only">Actions</span>
                </Th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ inv, state, total }) => {
                const info = dueInfo(daysFromToday(inv.due), 7)
                return (
                  <tr key={inv.id} className={rowClass}>
                    <Td>
                      <p className="tnum font-medium text-ink">{inv.number}</p>
                      <p className="text-[12.5px] text-ink-3">{clientById.get(inv.clientId)?.name ?? 'Former client'}</p>
                    </Td>
                    <Td className="tnum text-[13px] text-ink-2">{fmtDayKey(inv.issued, { month: 'short', day: 'numeric', year: 'numeric' })}</Td>
                    <Td>
                      <p className="tnum text-[13px] text-ink-2">{fmtDayKey(inv.due, { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                      {(state === 'sent' || state === 'overdue') && <DueFlag tone={info.tone} text={info.text} />}
                      {state === 'paid' && inv.paidAt && (
                        <p className="tnum text-[12.5px] text-ink-3">Paid {new Date(inv.paidAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</p>
                      )}
                    </Td>
                    <Td className="tnum text-right font-medium text-ink">{fmtMoney(total)}</Td>
                    <Td>
                      <MetaBadge meta={INVOICE_STATE[state]} />
                    </Td>
                    <Td>
                      <div className="flex items-center justify-end gap-1">
                        {state === 'draft' && (
                          <Button
                            variant="secondary"
                            size="sm"
                            icon={<Send className="size-3.5" aria-hidden />}
                            onClick={() => {
                              markInvoiceSent(inv.id)
                              toast('Invoice marked as sent', { tone: 'success', description: `${inv.number} is now waiting for payment.` })
                            }}
                          >
                            Mark sent
                          </Button>
                        )}
                        {(state === 'sent' || state === 'overdue') && (
                          <Button
                            variant="secondary"
                            size="sm"
                            icon={<CheckCircle2 className="size-3.5" aria-hidden />}
                            onClick={() => {
                              markInvoicePaid(inv.id)
                              toast('Invoice marked as paid', { tone: 'success', description: `${fmtMoney(total)} from ${clientById.get(inv.clientId)?.name ?? 'your client'}.` })
                            }}
                          >
                            Mark paid
                          </Button>
                        )}
                        <IconButton label={`Print invoice ${inv.number}`} size="icon-sm" onClick={() => print(inv)}>
                          <Printer className="size-4" />
                        </IconButton>
                        {state === 'draft' && (
                          <IconButton label={`Edit ${inv.number}`} size="icon-sm" onClick={() => setDialog({ invoice: inv })}>
                            <Pencil className="size-4" />
                          </IconButton>
                        )}
                      </div>
                    </Td>
                  </tr>
                )
              })}
            </tbody>
          </TableWrap>
        )}
      </Panel>

      <InvoiceDialog key={dialog?.invoice?.id ?? 'new'} open={!!dialog} onClose={() => setDialog(null)} invoice={dialog?.invoice} />
    </div>
  )
}
