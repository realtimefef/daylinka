import { useState, type FormEvent } from 'react'
import { Button, Dialog, Field, Input, Select, toast } from '@/components/ui'
import { EXPENSE_CATEGORIES, useTracker } from '@/store/tracker'
import { parseNumber } from '../lib'

const CURRENCIES = ['USD', 'EUR', 'GBP', 'CAD', 'AUD', 'JPY', 'SGD', 'CHF']

export function BudgetDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  return open ? <BudgetForm onClose={onClose} /> : null
}

function BudgetForm({ onClose }: { onClose: () => void }) {
  const budgets = useTracker((s) => s.budgets)
  const currency = useTracker((s) => s.currency)
  const setBudget = useTracker((s) => s.setBudget)
  const setCurrency = useTracker((s) => s.setCurrency)
  const categories: string[] = [...EXPENSE_CATEGORIES, ...budgets.map((b) => b.category).filter((c) => !(EXPENSE_CATEGORIES as readonly string[]).includes(c))]
  const [limits, setLimits] = useState<Record<string, string>>(() =>
    Object.fromEntries(categories.map((c) => [c, String(budgets.find((b) => b.category === c)?.limit ?? '')])),
  )
  const [nextCurrency, setNextCurrency] = useState(currency)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const next: Record<string, string> = {}
    const parsed: Record<string, number> = {}
    for (const c of categories) {
      const raw = limits[c] ?? ''
      const n = parseNumber(raw)
      if (raw.trim() && (n === null || n < 0)) next[c] = 'Enter a monthly amount, or leave it empty for no budget.'
      else parsed[c] = n ?? 0
    }
    setErrors(next)
    if (Object.keys(next).length) return
    for (const c of categories) setBudget(c, Math.round((parsed[c] ?? 0) * 100) / 100)
    if (nextCurrency !== currency) setCurrency(nextCurrency)
    toast('Budgets saved', { tone: 'success', description: 'Spending in each category is now measured against these limits.' })
    onClose()
  }

  return (
    <Dialog
      open
      onClose={onClose}
      size="lg"
      title="Set monthly budgets"
      description="Leave a category empty to stop tracking it against a limit."
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="budget-form">
            Save budgets
          </Button>
        </>
      }
    >
      <form id="budget-form" onSubmit={submit} noValidate className="flex flex-col gap-5">
        <Field label="Currency" hint="Changes how amounts are shown. It does not convert past amounts." className="sm:max-w-[240px]">
          {(id) => (
            <Select id={id} value={nextCurrency} onChange={(e) => setNextCurrency(e.target.value)}>
              {[...new Set([currency, ...CURRENCIES])].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </Select>
          )}
        </Field>
        <div className="grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2">
          {categories.map((c) => (
            <Field key={c} label={c} error={errors[c]}>
              {(id) => (
                <Input
                  id={id}
                  inputMode="decimal"
                  className="tnum"
                  placeholder="No budget"
                  value={limits[c] ?? ''}
                  onChange={(e) => setLimits({ ...limits, [c]: e.target.value })}
                  aria-invalid={!!errors[c]}
                />
              )}
            </Field>
          ))}
        </div>
      </form>
    </Dialog>
  )
}
