import { useId, useState, type FormEvent } from 'react'
import { Button, Dialog, Field, Input, Select, Textarea, toast } from '@/components/ui'
import { useManager, type ImportantDate, type ImportantDateKind } from '@/store/manager'
import { MONTHS, daysFromToday, daysInMonth, inDays, nextOccurrence } from '../lib'
import { ConfirmInline } from '../components/ConfirmInline'
import { DATE_KIND, DATE_KINDS } from './personalMeta'

interface DateDialogProps {
  open: boolean
  onClose: () => void
  date?: ImportantDate
}

export function DateDialog(props: DateDialogProps) {
  if (!props.open) return null
  return <DateDialogBody {...props} />
}

function DateDialogBody({ onClose, date }: DateDialogProps) {
  const addDate = useManager((s) => s.addDate)
  const updateDate = useManager((s) => s.updateDate)
  const removeDate = useManager((s) => s.removeDate)
  const formId = useId()
  const today = new Date()
  const [name, setName] = useState(date?.name ?? '')
  const [kind, setKind] = useState<ImportantDateKind>(date?.kind ?? 'birthday')
  const [month, setMonth] = useState(date?.month ?? today.getMonth() + 1)
  const [day, setDay] = useState(date?.day ?? today.getDate())
  const [notes, setNotes] = useState(date?.notes ?? '')
  const [error, setError] = useState<string>()

  const maxDay = daysInMonth(month)
  const changeMonth = (next: number) => {
    setMonth(next)
    setDay((d) => Math.min(d, daysInMonth(next)))
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!name.trim()) {
      setError('Enter what the date is, like “Maya’s birthday”.')
      return
    }
    const data = { name: name.trim(), kind, month, day, notes: notes.trim() || undefined }
    const countdown = inDays(daysFromToday(nextOccurrence(month, day)))
    if (date) {
      updateDate(date.id, data)
      toast('Date updated', { tone: 'success' })
    } else {
      addDate(data)
      toast('Date added', { tone: 'success', description: `${data.name} is ${countdown}.` })
    }
    onClose()
  }

  return (
    <Dialog
      open
      onClose={onClose}
      title={date ? `Edit ${date.name}` : 'Add important date'}
      description={date ? undefined : 'Dates repeat every year, so you only add them once.'}
      footer={
        <>
          {date && (
            <ConfirmInline
              label="Delete"
              confirmLabel="Delete date"
              onConfirm={() => {
                removeDate(date.id)
                toast('Date deleted', { description: `${date.name} is no longer on your list.` })
                onClose()
              }}
            />
          )}
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form={formId}>
            {date ? 'Save changes' : 'Add date'}
          </Button>
        </>
      }
    >
      <form id={formId} onSubmit={submit} className="flex flex-col gap-4" noValidate>
        <Field label="What is it?" error={error}>
          {(id) => <Input id={id} value={name} onChange={(e) => setName(e.target.value)} aria-invalid={!!error} autoComplete="off" />}
        </Field>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_96px]">
          <Field label="Kind">
            {(id) => (
              <Select id={id} value={kind} onChange={(e) => setKind(e.target.value as ImportantDateKind)}>
                {DATE_KINDS.map((k) => (
                  <option key={k} value={k}>
                    {DATE_KIND[k].label}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <Field label="Month">
            {(id) => (
              <Select id={id} value={month} onChange={(e) => changeMonth(Number(e.target.value))}>
                {MONTHS.map((m, i) => (
                  <option key={m} value={i + 1}>
                    {m}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <Field label="Day">
            {(id) => (
              <Select id={id} value={day} onChange={(e) => setDay(Number(e.target.value))} className="tnum">
                {Array.from({ length: maxDay }, (_, i) => i + 1).map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </Select>
            )}
          </Field>
        </div>
        <Field label="Notes" optional hint="Gift ideas, who to call, what needs renewing.">
          {(id) => <Textarea id={id} value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} />}
        </Field>
      </form>
    </Dialog>
  )
}
