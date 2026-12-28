import { useState, type FormEvent } from 'react'
import { Trash2 } from 'lucide-react'
import { Button, Dialog, Field, Input, Segmented, Select, toast } from '@/components/ui'
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES, useTracker, type Txn, type TxnKind } from '@/store/tracker'
import { dateKey, fmtDate, fmtMoney, parseDateKey } from '@/lib/utils'
import { parseNumber } from '../lib'

interface Draft {
  kind: TxnKind
  amount: string
  category: string
  date: string
  note: string
}

function draftFrom(txn: Txn | undefined): Draft {
  if (txn) return { kind: txn.kind, amount: String(txn.amount), category: txn.category, date: txn.date, note: txn.note ?? '' }
  return { kind: 'expense', amount: '', category: 'Groceries', date: dateKey(), note: '' }
}

function categoriesFor(kind: TxnKind, current: string): string[] {
  const list: string[] = kind === 'expense' ? [...EXPENSE_CATEGORIES] : [...INCOME_CATEGORIES]
  return current && !list.includes(current) ? [...list, current] : list
}

/** Log a new transaction, or edit one when `txn` is given. */
export function TxnDialog({ open, txn, onClose }: { open: boolean; txn?: Txn; onClose: () => void }) {
  return open ? <TxnForm key={txn?.id ?? 'new'} txn={txn} onClose={onClose} /> : null
}

function TxnForm({ txn, onClose }: { txn?: Txn; onClose: () => void }) {
  const addTxn = useTracker((s) => s.addTxn)
  const updateTxn = useTracker((s) => s.updateTxn)
  const deleteTxn = useTracker((s) => s.deleteTxn)
  const currency = useTracker((s) => s.currency)
  const [draft, setDraft] = useState<Draft>(() => draftFrom(txn))
  const [errors, setErrors] = useState<{ amount?: string; date?: string }>({})
  const editing = !!txn

  const setKind = (kind: TxnKind) => {
    const list = categoriesFor(kind, '')
    setDraft((d) => ({ ...d, kind, category: list.includes(d.category) ? d.category : list[0]! }))
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const amount = parseNumber(draft.amount)
    const next: typeof errors = {}
    if (amount === null || amount <= 0) next.amount = 'Enter an amount greater than zero, like 12.50.'
    if (!/^\d{4}-\d{2}-\d{2}$/.test(draft.date)) next.date = 'Pick the date the money moved.'
    setErrors(next)
    if (Object.keys(next).length || amount === null) return
    const value = Math.round(amount * 100) / 100
    const data = { kind: draft.kind, amount: value, category: draft.category, date: draft.date, note: draft.note.trim() || undefined }
    const when = fmtDate(parseDateKey(draft.date), { month: 'short', day: 'numeric' })
    if (txn) {
      updateTxn(txn.id, data)
      toast('Transaction updated', { tone: 'success', description: `${fmtMoney(value, currency)} for ${draft.category} on ${when}.` })
    } else {
      addTxn(data)
      toast(draft.kind === 'expense' ? 'Expense logged' : 'Income logged', {
        tone: 'success',
        description: `${fmtMoney(value, currency)} for ${draft.category} on ${when}.`,
      })
    }
    onClose()
  }

  const verb = editing ? 'Save changes' : draft.kind === 'expense' ? 'Log expense' : 'Log income'

  return (
    <Dialog
      open
      onClose={onClose}
      title={editing ? 'Edit transaction' : 'Log a transaction'}
      description={editing ? undefined : 'Money in or out. It counts toward the month it happened in.'}
      footer={
        <>
          {txn && (
            <Button
              variant="ghost"
              className="mr-auto text-critical-text! hover:bg-critical-soft!"
              icon={<Trash2 className="size-4" />}
              onClick={() => {
                deleteTxn(txn.id)
                toast('Transaction deleted', { description: `${txn.note || txn.category} is no longer counted.` })
                onClose()
              }}
            >
              Delete transaction
            </Button>
          )}
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="txn-form">
            {verb}
          </Button>
        </>
      }
    >
      <form id="txn-form" onSubmit={submit} noValidate className="flex flex-col gap-4">
        <Segmented<TxnKind>
          label="Transaction type"
          value={draft.kind}
          onChange={setKind}
          items={[
            { value: 'expense', label: 'Expense' },
            { value: 'income', label: 'Income' },
          ]}
          className="self-start"
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label={`Amount (${currency})`} error={errors.amount}>
            {(id) => (
              <Input
                id={id}
                inputMode="decimal"
                className="tnum"
                placeholder="0.00"
                value={draft.amount}
                onChange={(e) => setDraft({ ...draft, amount: e.target.value })}
                aria-invalid={!!errors.amount}
                data-autofocus
              />
            )}
          </Field>
          <Field label="Date" error={errors.date}>
            {(id) => (
              <Input id={id} type="date" value={draft.date} onChange={(e) => setDraft({ ...draft, date: e.target.value })} aria-invalid={!!errors.date} />
            )}
          </Field>
        </div>
        <Field label="Category">
          {(id) => (
            <Select id={id} value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value })}>
              {categoriesFor(draft.kind, draft.category).map((c) => (
                <option key={c}>{c}</option>
              ))}
            </Select>
          )}
        </Field>
        <Field label="Note" optional hint="What it was for, so you recognise it later.">
          {(id) => (
            <Input
              id={id}
              value={draft.note}
              maxLength={120}
              placeholder={draft.kind === 'expense' ? 'Weekly groceries' : 'Paycheck'}
              onChange={(e) => setDraft({ ...draft, note: e.target.value })}
            />
          )}
        </Field>
      </form>
    </Dialog>
  )
}
