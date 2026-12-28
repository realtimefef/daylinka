import { useId, useState, type FormEvent } from 'react'
import { Button, Dialog, Field, Input, Select, toast } from '@/components/ui'
import { useManager, type Client, type ClientStage } from '@/store/manager'
import { isValidEmail } from '../lib'
import { ConfirmInline } from '../components/ConfirmInline'
import { CLIENT_STAGE, STAGE_ORDER } from './businessMeta'

interface ClientDialogProps {
  open: boolean
  onClose: () => void
  client?: Client
}

export function ClientDialog(props: ClientDialogProps) {
  if (!props.open) return null
  return <ClientDialogBody {...props} />
}

function ClientDialogBody({ onClose, client }: ClientDialogProps) {
  const addClient = useManager((s) => s.addClient)
  const updateClient = useManager((s) => s.updateClient)
  const removeClient = useManager((s) => s.removeClient)
  const formId = useId()
  const [form, setForm] = useState({
    name: client?.name ?? '',
    contact: client?.contact ?? '',
    email: client?.email ?? '',
    phone: client?.phone ?? '',
    stage: client?.stage ?? ('lead' as ClientStage),
    value: client ? String(client.value) : '',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const set = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) => setForm((f) => ({ ...f, [key]: value }))

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const next: Record<string, string> = {}
    if (!form.name.trim()) next.name = 'Enter the company or client name.'
    if (!form.contact.trim()) next.contact = 'Enter the person you talk to.'
    if (!isValidEmail(form.email)) next.email = 'Enter a valid email, like name@company.com.'
    const value = form.value.trim() === '' ? 0 : Number(form.value)
    if (!Number.isFinite(value) || value < 0) next.value = 'Enter the expected value as a positive number.'
    setErrors(next)
    if (Object.keys(next).length) return
    const data = { name: form.name.trim(), contact: form.contact.trim(), email: form.email.trim(), phone: form.phone.trim() || undefined, stage: form.stage, value }
    if (client) {
      updateClient(client.id, data)
      toast('Client updated', { tone: 'success' })
    } else {
      addClient({ ...data, lastContact: new Date().toISOString() })
      toast('Client added', { tone: 'success', description: `${data.name} is in your ${CLIENT_STAGE[data.stage].label.toLowerCase()} stage.` })
    }
    onClose()
  }

  return (
    <Dialog
      open
      onClose={onClose}
      title={client ? `Edit ${client.name}` : 'Add client'}
      footer={
        <>
          {client && (
            <ConfirmInline
              label="Delete"
              confirmLabel="Delete client"
              onConfirm={() => {
                removeClient(client.id)
                toast('Client deleted')
                onClose()
              }}
            />
          )}
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form={formId}>
            {client ? 'Save changes' : 'Add client'}
          </Button>
        </>
      }
    >
      <form id={formId} onSubmit={submit} className="flex flex-col gap-4" noValidate>
        <Field label="Company" error={errors.name}>
          {(id) => <Input id={id} value={form.name} onChange={(e) => set('name', e.target.value)} aria-invalid={!!errors.name} autoComplete="organization" />}
        </Field>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Contact person" error={errors.contact}>
            {(id) => <Input id={id} value={form.contact} onChange={(e) => set('contact', e.target.value)} aria-invalid={!!errors.contact} autoComplete="name" />}
          </Field>
          <Field label="Email" error={errors.email}>
            {(id) => <Input id={id} type="email" value={form.email} onChange={(e) => set('email', e.target.value)} aria-invalid={!!errors.email} autoComplete="email" />}
          </Field>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Field label="Phone" optional>
            {(id) => <Input id={id} type="tel" value={form.phone} onChange={(e) => set('phone', e.target.value)} autoComplete="tel" />}
          </Field>
          <Field label="Stage">
            {(id) => (
              <Select id={id} value={form.stage} onChange={(e) => set('stage', e.target.value as ClientStage)}>
                {STAGE_ORDER.map((s) => (
                  <option key={s} value={s}>
                    {CLIENT_STAGE[s].label}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <Field label="Deal value (USD)" error={errors.value}>
            {(id) => <Input id={id} type="number" min={0} step={100} value={form.value} onChange={(e) => set('value', e.target.value)} aria-invalid={!!errors.value} className="tnum" />}
          </Field>
        </div>
      </form>
    </Dialog>
  )
}
