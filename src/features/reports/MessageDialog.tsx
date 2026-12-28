import { useEffect, useState } from 'react'
import { Button, Dialog, Field, Textarea, toast } from '@/components/ui'
import { useMessages, type ChatMessage } from '@/store/messages'
import { useMe, type TeamMember } from '@/store/team'

export interface MessageTarget {
  member: TeamMember
  text: string
  link?: ChatMessage['link']
}

/** Write a direct message to a teammate without leaving the page. */
export function MessageDialog({ target, onClose }: { target: MessageTarget | null; onClose: () => void }) {
  const me = useMe()
  const openDm = useMessages((s) => s.openDm)
  const sendMessage = useMessages((s) => s.sendMessage)
  const [text, setText] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    setText(target?.text ?? '')
    setError('')
  }, [target])

  const send = () => {
    if (!target) return
    if (!text.trim()) return setError('Write a message before sending.')
    const channel = openDm([me.id, target.member.id])
    sendMessage(channel.id, me.id, text, target.link)
    toast(`Message sent to ${target.member.name}`, { tone: 'success', description: 'It’s in your direct messages.' })
    onClose()
  }

  return (
    <Dialog
      open={!!target}
      onClose={onClose}
      title={target ? `Message ${target.member.name}` : 'Message'}
      description="Sends a direct message from you."
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={send}>Send message</Button>
        </>
      }
    >
      <Field label="Message" error={error || undefined}>
        {(id) => <Textarea id={id} rows={4} value={text} onChange={(e) => setText(e.target.value)} aria-invalid={!!error} />}
      </Field>
    </Dialog>
  )
}
