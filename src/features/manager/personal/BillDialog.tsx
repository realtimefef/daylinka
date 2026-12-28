import { useId, useState, type FormEvent } from 'react'
import { Button, Dialog, Field, Input, Select, Switch, toast } from '@/components/ui'
import { useManager, type Bill, type BillRecurrence } from '@/store/manager'
import { addDays, dateKey } from '@/lib/utils'
import { ConfirmInline } from '../components/ConfirmInline'
import { BILL_CATEGORIES, RECURRENCE } from './personalMeta'

interface BillDialogProps {
  open: boolean
  onClose: () => void
  bill?: Bill
}

export function BillDialog(props: BillDialogProps) {
  if (!props.open) return null
  return <BillDialogBody {...props} />
}

function BillDialogBody({ onClose, bill }: BillDialogProps) {
  const bills = useManager((s) => s.bills)
  const addBill = useManager((s) => s.addBill)
  const updateBill = useManager((s) => s.updateBill)
  const removeBill = useManager((s) => s.removeBill)
  const formId = useId()
  const listId = useId()
  const [name, setName] = useState(bill?.name ?? '')
  const [category, setCategory] = useState(bill?.category ?? '')
  const [amount, setAmount] = useState(bill ? String(bill.amount) : '')
  const [due, setDue] = useState(bill?.due ?? dateKey(addDays(new Date(), 7)))
  const [recurring, setRecurring] = useState<BillRecurrence>(bill?.recurring ?? 'monthly')
  const [autopay, setAutopay] = useState(bill?.autopay ?? false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const categories = [...new Set([...BILL_CATEGORIES, ...bills.map((b) => b.category)])].sort()

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const next: Record<string, string> = {}
    const value = Number(amount)
    if (!name.trim()) next.name = 'Enter what the bill is for, like “Electricity”.'
    if (!amount.trim() || !Number.isFinite(value) || value <= 0) next.amount = 'Enter the amount due, above zero.'
    if (!due) next.due = 'Pick the next due date.'
    setErrors(next)
    if (Object.keys(next).length) return
    const data = { name: name.trim(), category: category.trim() || 'Other', amount: Math.round(value * 100) / 100, due, recurring, autopay }
    if (bill) {
      // Moving the due date of a paid one-time bill reopens it.
      updateBill(bill.id, { ...data, paid: bill.paid && bill.due === due })
      toast('Bill updated', { tone: 'success' })
    } else {
      addBill({ ...data, paid: false })
      toast('Bill added', { tone: 'success', description: `${data.name} shows up in your upcoming bills.` })
    }
    onClose()
  }

  return (
    <Dialog
      open
      onClose={onClose}
      title={bill ? `Edit ${bill.name}` : 'Add bill'}
      description={bill ? undefined : 'Recurring bills move to their next due date when you mark them paid.'}
      footer={
        <>
          {bill && (
            <ConfirmInline
              label="Delete"
              confirmLabel="Delete bill"
              onConfirm={() => {
                removeBill(bill.id)
                toast('Bill deleted', { description: `${bill.name} is no longer tracked.` })
                onClose()
              }}
            />
          )}
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form={formId}>
            {bill ? 'Save changes' : 'Add bill'}
          </Button>
        </>
      }
    >
      <form id={formId} onSubmit={submit} className="flex flex-col gap-4" noValidate>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-[minmax(0,1fr)_180px]">
          <Field label="Name" error={errors.name}>
            {(id) => <Input id={id} value={name} onChange={(e) => setName(e.target.value)} aria-invalid={!!errors.name} autoComplete="off" />}
          </Field>
          <Field label="Category" optional>
            {(id) => (
              <>
                <Input id={id} value={category} onChange={(e) => setCategory(e.target.value)} list={listId} autoComplete="off" />
                <datalist id={listId}>
                  {categories.map((c) => (
                    <option key={c} value={c} />
                  ))}
                </datalist>
              </>
            )}
          </Field>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Field label="Amount (USD)" error={errors.amount}>
            {(id) => (
              <Input
                id={id}
                type="number"
                inputMode="decimal"
                min={0}
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                aria-invalid={!!errors.amount}
                className="tnum"
              />
            )}
          </Field>
          <Field label="Next due" error={errors.due}>
            {(id) => <Input id={id} type="date" value={due} onChange={(e) => setDue(e.target.value)} aria-invalid={!!errors.due} className="tnum" />}
          </Field>
          <Field label="Repeats">
            {(id) => (
              <Select id={id} value={recurring} onChange={(e) => setRecurring(e.target.value as BillRecurrence)}>
                {(Object.keys(RECURRENCE) as BillRecurrence[]).map((r) => (
                  <option key={r} value={r}>
                    {RECURRENCE[r].label}
                  </option>
                ))}
              </Select>
            )}
          </Field>
        </div>
        <Switch
          checked={autopay}
          onChange={setAutopay}
          label="Paid automatically"
          description="Autopay bills are labeled so you know you don’t need to act. You can still mark them paid."
        />
      </form>
    </Dialog>
  )
}
