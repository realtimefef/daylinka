import { useId, useState, type FormEvent } from 'react'
import { Button, Dialog, Field, Input, Select, Textarea, toast } from '@/components/ui'
import { useManager, type DocumentType, type PersonalDocument } from '@/store/manager'
import { ConfirmInline } from '../components/ConfirmInline'
import { DOCUMENT_TYPE, DOCUMENT_TYPES } from './personalMeta'

interface DocumentDialogProps {
  open: boolean
  onClose: () => void
  document?: PersonalDocument
}

export function DocumentDialog(props: DocumentDialogProps) {
  if (!props.open) return null
  return <DocumentDialogBody {...props} />
}

function DocumentDialogBody({ onClose, document: doc }: DocumentDialogProps) {
  const addDocument = useManager((s) => s.addDocument)
  const updateDocument = useManager((s) => s.updateDocument)
  const removeDocument = useManager((s) => s.removeDocument)
  const formId = useId()
  const [name, setName] = useState(doc?.name ?? '')
  const [type, setType] = useState<DocumentType>(doc?.type ?? 'passport')
  const [number, setNumber] = useState(doc?.number ?? '')
  const [expires, setExpires] = useState(doc?.expires ?? '')
  const [notes, setNotes] = useState(doc?.notes ?? '')
  const [errors, setErrors] = useState<Record<string, string>>({})

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const next: Record<string, string> = {}
    if (!name.trim()) next.name = 'Enter a name you’ll recognize, like “Passport”.'
    if (!number.trim()) next.number = 'Enter the document or policy number.'
    setErrors(next)
    if (Object.keys(next).length) return
    const data = { name: name.trim(), type, number: number.trim(), expires: expires || undefined, notes: notes.trim() || undefined }
    if (doc) {
      updateDocument(doc.id, data)
      toast('Document updated', { tone: 'success' })
    } else {
      addDocument(data)
      toast('Document added', { tone: 'success', description: data.expires ? 'You’ll see a warning 60 days before it expires.' : undefined })
    }
    onClose()
  }

  return (
    <Dialog
      open
      onClose={onClose}
      title={doc ? `Edit ${doc.name}` : 'Add document'}
      description="The number stays hidden in the list until you choose to show it."
      footer={
        <>
          {doc && (
            <ConfirmInline
              label="Delete"
              confirmLabel="Delete document"
              onConfirm={() => {
                removeDocument(doc.id)
                toast('Document deleted', { description: `${doc.name} is no longer in your vault.` })
                onClose()
              }}
            />
          )}
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form={formId}>
            {doc ? 'Save changes' : 'Add document'}
          </Button>
        </>
      }
    >
      <form id={formId} onSubmit={submit} className="flex flex-col gap-4" noValidate>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-[minmax(0,1fr)_190px]">
          <Field label="Name" error={errors.name}>
            {(id) => <Input id={id} value={name} onChange={(e) => setName(e.target.value)} aria-invalid={!!errors.name} autoComplete="off" />}
          </Field>
          <Field label="Type">
            {(id) => (
              <Select id={id} value={type} onChange={(e) => setType(e.target.value as DocumentType)}>
                {DOCUMENT_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {DOCUMENT_TYPE[t].label}
                  </option>
                ))}
              </Select>
            )}
          </Field>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Number" error={errors.number}>
            {(id) => (
              <Input
                id={id}
                value={number}
                onChange={(e) => setNumber(e.target.value)}
                aria-invalid={!!errors.number}
                autoComplete="off"
                spellCheck={false}
                className="font-mono tnum"
              />
            )}
          </Field>
          <Field label="Expires" optional hint="Leave empty if it never expires.">
            {(id) => <Input id={id} type="date" value={expires} onChange={(e) => setExpires(e.target.value)} className="tnum" />}
          </Field>
        </div>
        <Field label="Notes" optional hint="Where the original is kept, renewal steps, group numbers.">
          {(id) => <Textarea id={id} value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} />}
        </Field>
      </form>
    </Dialog>
  )
}
