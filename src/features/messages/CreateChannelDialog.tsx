import { useState } from 'react'
import { Button, Dialog, Field, Input, toast } from '@/components/ui'
import { useMessages } from '@/store/messages'

function normalize(name: string) {
  return name.trim().toLowerCase().replace(/^#/, '').replace(/\s+/g, '-')
}

/** Create a channel everyone in the workspace can read. Mount with a key to reset. */
export function CreateChannelDialog({ open, onClose, onCreated }: { open: boolean; onClose: () => void; onCreated: (id: string) => void }) {
  const channels = useMessages((s) => s.channels)
  const createChannel = useMessages((s) => s.createChannel)
  const [name, setName] = useState('')
  const [topic, setTopic] = useState('')
  const [error, setError] = useState('')
  const clean = normalize(name)

  const submit = () => {
    if (!clean) return setError('Give the channel a name, like "launch-plans".')
    if (!/^[a-z0-9][a-z0-9-_]{0,39}$/.test(clean)) return setError('Use up to 40 lowercase letters, numbers, dashes or underscores.')
    if (channels.some((c) => c.kind === 'channel' && c.name === clean)) return setError(`#${clean} already exists. Pick another name or open it from the list.`)
    const channel = createChannel({ name: clean, topic: topic.trim() || undefined, memberIds: [] })
    toast('Channel created', { tone: 'success', description: `#${channel.name} is open to everyone in the workspace.` })
    onCreated(channel.id)
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Create channel"
      description="Channels are for a topic or project. Everyone in the workspace can read and post."
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={submit}>Create channel</Button>
        </>
      }
    >
      <form
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault()
          submit()
        }}
      >
        <Field label="Name" error={error || undefined} hint={clean ? `It will appear as #${clean}` : 'Lowercase, with dashes instead of spaces.'}>
          {(id) => (
            <Input
              id={id}
              value={name}
              onChange={(e) => {
                setName(e.target.value)
                setError('')
              }}
              placeholder="launch-plans"
              aria-invalid={!!error}
              autoComplete="off"
            />
          )}
        </Field>
        <Field label="Topic" optional hint="Tell people what the channel is for.">
          {(id) => <Input id={id} value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="Dates, owners and open questions for the launch" />}
        </Field>
        <button type="submit" hidden aria-hidden tabIndex={-1} />
      </form>
    </Dialog>
  )
}
