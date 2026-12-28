import { useId, useState, type FormEvent } from 'react'
import { Plus, X } from 'lucide-react'
import { Button, Dialog, Field, IconButton, Input, Select, toast } from '@/components/ui'
import { invoiceTotals, nextInvoiceNumber, useManager, type Invoice } from '@/store/manager'
import { addDays, dateKey, fmtMoney, uid } from '@/lib/utils'
import { ConfirmInline } from '../components/ConfirmInline'

interface InvoiceDialogProps {
  open: boolean
  onClose: () => void
  invoice?: Invoice
}

interface LineDraft {
  id: string
  description: string
  qty: string
  rate: string
}

export function InvoiceDialog(props: InvoiceDialogProps) {
  if (!props.open) return null
  return <InvoiceDialogBody {...props} />
}

const num = (value: string) => {
  const n = Number(value)
  return Number.isFinite(n) ? n : 0
}

function InvoiceDialogBody({ onClose, invoice }: InvoiceDialogProps) {
  const clients = useManager((s) => s.clients)
  const invoices = useManager((s) => s.invoices)
  const addInvoice = useManager((s) => s.addInvoice)
  const updateInvoice = useManager((s) => s.updateInvoice)
  const removeInvoice = useManager((s) => s.removeInvoice)
  const formId = useId()
  const today = new Date()
  const [clientId, setClientId] = useState(invoice?.clientId ?? clients.find((c) => c.stage === 'active')?.id ?? clients[0]?.id ?? '')
  const [number, setNumber] = useState(invoice?.number ?? nextInvoiceNumber(invoices))
  const [issued, setIssued] = useState(invoice?.issued ?? dateKey(today))
  const [due, setDue] = useState(invoice?.due ?? dateKey(addDays(today, 30)))
  const [taxRate, setTaxRate] = useState(String(invoice?.taxRate ?? 8.5))
  const [items, setItems] = useState<LineDraft[]>(
    invoice?.items.map((i) => ({ id: i.id, description: i.description, qty: String(i.qty), rate: String(i.rate) })) ?? [{ id: uid('li'), description: '', qty: '1', rate: '' }],
  )
  const [errors, setErrors] = useState<Record<string, string>>({})

  const parsed = items.map((i) => ({ id: i.id, description: i.description.trim(), qty: num(i.qty), rate: num(i.rate) }))
  const totals = invoiceTotals({ items: parsed, taxRate: num(taxRate) })
  const patchItem = (id: string, patch: Partial<LineDraft>) => setItems((list) => list.map((i) => (i.id === id ? { ...i, ...patch } : i)))

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const next: Record<string, string> = {}
    if (!clientId) next.client = 'Pick who this invoice is for. Add the client first if they’re new.'
    if (!number.trim()) next.number = 'Enter an invoice number.'
    else if (invoices.some((i) => i.number === number.trim() && i.id !== invoice?.id)) next.number = `${number.trim()} is already used. Pick another number.`
    if (!issued || !due) next.dates = 'Set both the issue date and the due date.'
    else if (due < issued) next.dates = 'The due date can’t be before the issue date.'
    const tax = Number(taxRate)
    if (!Number.isFinite(tax) || tax < 0 || tax > 100) next.tax = 'Use a tax rate from 0 to 100.'
    const filled = parsed.filter((i) => i.description || i.rate)
    if (filled.length === 0) next.items = 'Add at least one line item with a description and rate.'
    else if (filled.some((i) => !i.description)) next.items = 'Every line item needs a description.'
    else if (filled.some((i) => i.qty <= 0 || i.rate < 0)) next.items = 'Quantities must be above zero and rates can’t be negative.'
    setErrors(next)
    if (Object.keys(next).length) return
    const data = { clientId, number: number.trim(), issued, due, taxRate: tax, items: filled }
    if (invoice) {
      updateInvoice(invoice.id, data)
      toast('Invoice updated', { tone: 'success' })
    } else {
      const created = addInvoice({ ...data, status: 'draft' })
      toast('Invoice created', { tone: 'success', description: `${created.number} is saved as a draft. Mark it sent when it goes out.` })
    }
    onClose()
  }

  return (
    <Dialog
      open
      onClose={onClose}
      title={invoice ? `Edit ${invoice.number}` : 'Create invoice'}
      size="xl"
      footer={
        <>
          {invoice && (
            <ConfirmInline
              label="Delete draft"
              confirmLabel="Delete invoice"
              onConfirm={() => {
                removeInvoice(invoice.id)
                toast('Invoice deleted')
                onClose()
              }}
            />
          )}
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form={formId}>
            {invoice ? 'Save changes' : 'Create invoice'}
          </Button>
        </>
      }
    >
      <form id={formId} onSubmit={submit} className="flex flex-col gap-5" noValidate>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="Client" error={errors.client} className="sm:col-span-2">
            {(id) => (
              <Select id={id} value={clientId} onChange={(e) => setClientId(e.target.value)} aria-invalid={!!errors.client}>
                {clients.length === 0 && <option value="">No clients yet</option>}
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <Field label="Invoice number" error={errors.number}>
            {(id) => <Input id={id} value={number} onChange={(e) => setNumber(e.target.value)} aria-invalid={!!errors.number} className="tnum" />}
          </Field>
          <Field label="Tax rate (%)" error={errors.tax}>
            {(id) => <Input id={id} type="number" min={0} max={100} step={0.5} value={taxRate} onChange={(e) => setTaxRate(e.target.value)} aria-invalid={!!errors.tax} className="tnum" />}
          </Field>
          <Field label="Issue date">
            {(id) => <Input id={id} type="date" value={issued} onChange={(e) => setIssued(e.target.value)} aria-invalid={!!errors.dates} className="tnum" />}
          </Field>
          <Field label="Due date" error={errors.dates}>
            {(id) => <Input id={id} type="date" value={due} onChange={(e) => setDue(e.target.value)} aria-invalid={!!errors.dates} className="tnum" />}
          </Field>
        </div>

        <fieldset>
          <legend className="mb-2 text-[13px] font-medium text-ink-2">Line items</legend>
          <div className="hidden grid-cols-[1fr_80px_120px_110px_40px] gap-2 px-0.5 pb-1.5 text-[12px] text-ink-3 sm:grid" aria-hidden>
            <span>Description</span>
            <span className="text-right">Qty</span>
            <span className="text-right">Rate</span>
            <span className="text-right">Amount</span>
            <span />
          </div>
          <ul className="flex flex-col gap-2">
            {items.map((item, index) => {
              const amount = num(item.qty) * num(item.rate)
              return (
                <li key={item.id} className="grid grid-cols-[1fr_1fr_40px] gap-2 border-b border-line-soft pb-2 sm:grid-cols-[1fr_80px_120px_110px_40px] sm:items-center sm:border-0 sm:pb-0">
                  <Input aria-label={`Description, line ${index + 1}`} value={item.description} onChange={(e) => patchItem(item.id, { description: e.target.value })} placeholder="What you delivered" className="col-span-3 sm:col-span-1" />
                  <Input aria-label={`Quantity, line ${index + 1}`} type="number" min={0} step={1} value={item.qty} onChange={(e) => patchItem(item.id, { qty: e.target.value })} className="tnum text-right" />
                  <Input aria-label={`Rate in USD, line ${index + 1}`} type="number" min={0} step={10} value={item.rate} onChange={(e) => patchItem(item.id, { rate: e.target.value })} placeholder="0" className="tnum text-right" />
                  <span className="tnum order-last col-span-3 self-center text-right text-[13.5px] font-medium text-ink sm:order-none sm:col-span-1">
                    <span className="mr-1 text-[12px] font-normal text-ink-3 sm:hidden">Amount</span>
                    {fmtMoney(amount)}
                  </span>
                  <IconButton label={`Remove line ${index + 1}`} disabled={items.length === 1} onClick={() => setItems((list) => list.filter((i) => i.id !== item.id))}>
                    <X className="size-4" />
                  </IconButton>
                </li>
              )
            })}
          </ul>
          {errors.items && (
            <p className="mt-2 text-[12.5px] text-critical-text" role="alert">
              {errors.items}
            </p>
          )}
          <Button variant="secondary" size="sm" className="mt-3" icon={<Plus className="size-4" aria-hidden />} onClick={() => setItems((list) => [...list, { id: uid('li'), description: '', qty: '1', rate: '' }])}>
            Add line item
          </Button>
        </fieldset>

        <dl className="ml-auto w-full max-w-xs text-[14px]" aria-live="polite">
          <div className="flex justify-between py-1">
            <dt className="text-ink-3">Subtotal</dt>
            <dd className="tnum text-ink">{fmtMoney(totals.subtotal)}</dd>
          </div>
          <div className="flex justify-between py-1">
            <dt className="text-ink-3">Tax ({num(taxRate)}%)</dt>
            <dd className="tnum text-ink">{fmtMoney(totals.tax)}</dd>
          </div>
          <div className="mt-1 flex justify-between border-t border-ink pt-2 text-[16px] font-semibold">
            <dt className="text-ink">Total</dt>
            <dd className="tnum text-ink">{fmtMoney(totals.total)}</dd>
          </div>
        </dl>
      </form>
    </Dialog>
  )
}
