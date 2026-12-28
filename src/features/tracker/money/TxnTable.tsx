import { useMemo, useState } from 'react'
import { Download, Pencil, Plus, ReceiptText, Trash2 } from 'lucide-react'
import { Button, ConfirmDialog, EmptyState, IconButton, Panel, PanelHeader, Segmented, Select, toast } from '@/components/ui'
import { useTracker, type Txn, type TxnKind } from '@/store/tracker'
import { fmtDate, fmtMoney, parseDateKey } from '@/lib/utils'
import { downloadCsv, monthLabel } from '../lib'

type KindFilter = 'all' | TxnKind

export function TxnTable({ month, txns, onAdd, onEdit }: { month: string; txns: Txn[]; onAdd: () => void; onEdit: (t: Txn) => void }) {
  const currency = useTracker((s) => s.currency)
  const deleteTxn = useTracker((s) => s.deleteTxn)
  const [category, setCategory] = useState('all')
  const [kind, setKind] = useState<KindFilter>('all')
  const [pendingDelete, setPendingDelete] = useState<Txn | null>(null)

  const categories = useMemo(() => [...new Set(txns.map((t) => t.category))].sort(), [txns])
  const rows = useMemo(
    () =>
      txns
        .filter((t) => (kind === 'all' || t.kind === kind) && (category === 'all' || t.category === category))
        .sort((a, b) => b.date.localeCompare(a.date)),
    [txns, kind, category],
  )
  const filtered = kind !== 'all' || category !== 'all'

  const exportCsv = () => {
    downloadCsv(`daylinka-transactions-${month}.csv`, [
      ['Date', 'Type', 'Category', 'Note', `Amount (${currency})`],
      ...rows.map((t) => [t.date, t.kind === 'expense' ? 'Expense' : 'Income', t.category, t.note ?? '', t.kind === 'expense' ? -t.amount : t.amount]),
    ])
    toast('Transactions exported', { tone: 'success', description: `${rows.length} ${rows.length === 1 ? 'row' : 'rows'} from ${monthLabel(month)} saved as a CSV file.` })
  }

  return (
    <Panel>
      <PanelHeader
        title="Transactions"
        description={`${rows.length} in ${monthLabel(month)}${filtered ? ' matching your filters' : ''}`}
        actions={
          <>
            <Button variant="secondary" size="sm" icon={<Download className="size-4" />} onClick={exportCsv} disabled={!rows.length}>
              Export CSV
            </Button>
            <Button size="sm" icon={<Plus className="size-4" />} onClick={onAdd}>
              Log transaction
            </Button>
          </>
        }
      />
      <div className="flex flex-wrap items-center gap-3 border-b border-line-soft px-5 py-3">
        <Segmented<KindFilter>
          size="sm"
          label="Transaction type"
          value={kind}
          onChange={setKind}
          items={[
            { value: 'all', label: 'All' },
            { value: 'expense', label: 'Spending' },
            { value: 'income', label: 'Income' },
          ]}
        />
        <label className="sr-only" htmlFor="txn-category-filter">
          Category
        </label>
        <Select id="txn-category-filter" value={category} onChange={(e) => setCategory(e.target.value)} className="w-[12rem] [&_select]:h-8 [&_select]:text-[13px]">
          <option value="all">All categories</option>
          {categories.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </Select>
      </div>

      {rows.length === 0 ? (
        <EmptyState
          icon={<ReceiptText className="size-5" />}
          title={filtered ? 'No transactions match these filters' : `Nothing logged in ${monthLabel(month)}`}
          description={filtered ? 'Show all categories and types to see everything for this month.' : 'Log what you spend and earn to see where the month goes.'}
          action={
            filtered ? (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setKind('all')
                  setCategory('all')
                }}
              >
                Clear filters
              </Button>
            ) : (
              <Button size="sm" onClick={onAdd}>
                Log transaction
              </Button>
            )
          }
        />
      ) : (
        <div className="max-h-[560px] overflow-y-auto">
          <table className="w-full text-[13.5px]">
            <thead className="sticky top-0 z-[1] bg-surface">
              <tr className="border-b border-line-soft text-left text-[12.5px] text-ink-3">
                <th scope="col" className="w-[4.75rem] py-2 pl-5 pr-2 font-medium sm:w-[5.5rem]">
                  Date
                </th>
                <th scope="col" className="px-2 py-2 font-medium">
                  Description
                </th>
                <th scope="col" className="hidden px-2 py-2 font-medium sm:table-cell">
                  Category
                </th>
                <th scope="col" className="px-2 py-2 text-right font-medium">
                  Amount
                </th>
                <th scope="col" className="w-[3rem] py-2 pl-1 pr-3 sm:w-[5.5rem] sm:pr-4">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line-soft">
              {rows.map((t) => (
                <tr key={t.id} className="hover:bg-paper/60">
                  <td className="tnum py-2.5 pl-5 pr-2 text-ink-3">{fmtDate(parseDateKey(t.date), { month: 'short', day: 'numeric' })}</td>
                  <td className="max-w-0 px-2 py-2.5">
                    <p className="truncate text-ink">{t.note || t.category}</p>
                    <p className="truncate text-[12px] text-ink-3 sm:hidden">{t.category}</p>
                  </td>
                  <td className="hidden px-2 py-2.5 text-ink-2 sm:table-cell">{t.category}</td>
                  <td className="tnum whitespace-nowrap px-2 py-2.5 text-right font-medium text-ink">
                    {t.kind === 'income' ? '+' : '−'}
                    {fmtMoney(t.amount, currency)}
                  </td>
                  <td className="py-1.5 pl-1 pr-3 sm:pr-4">
                    <div className="flex justify-end">
                      <IconButton size="icon-sm" label={`Edit ${t.note || t.category}`} onClick={() => onEdit(t)}>
                        <Pencil className="size-3.5" />
                      </IconButton>
                      <IconButton size="icon-sm" className="hidden sm:inline-flex" label={`Delete ${t.note || t.category}`} onClick={() => setPendingDelete(t)}>
                        <Trash2 className="size-3.5" />
                      </IconButton>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        open={!!pendingDelete}
        onClose={() => setPendingDelete(null)}
        danger
        title="Delete this transaction?"
        description={
          pendingDelete
            ? `${fmtMoney(pendingDelete.amount, currency)} for ${pendingDelete.note || pendingDelete.category} on ${fmtDate(parseDateKey(pendingDelete.date))} will be removed from your totals. This can't be undone.`
            : ''
        }
        confirmLabel="Delete transaction"
        onConfirm={() => {
          if (!pendingDelete) return
          deleteTxn(pendingDelete.id)
          toast('Transaction deleted', { description: `${pendingDelete.note || pendingDelete.category} is no longer counted.` })
        }}
      />
    </Panel>
  )
}
