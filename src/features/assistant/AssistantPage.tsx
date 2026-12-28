import { useEffect, useRef, useState } from 'react'
import { MessagesSquare, Plus, Trash2 } from 'lucide-react'
import { Button, ConfirmDialog, EmptyState, IconButton, PageHeader, Panel, PanelHeader, Select, toast } from '@/components/ui'
import { useAssistant, type Conversation } from '@/store/assistant'
import { cn, relativeTime } from '@/lib/utils'
import { ConversationView } from './components/ConversationView'

function HistoryList({ onDelete }: { onDelete: (c: Conversation) => void }) {
  const conversations = useAssistant((s) => s.conversations)
  const activeId = useAssistant((s) => s.activeId)
  const setActive = useAssistant((s) => s.setActive)
  const used = conversations.filter((c) => c.turns.length > 0)

  if (!used.length) {
    return <EmptyState icon={<MessagesSquare className="size-5" />} title="No conversations yet" description="Your questions and the assistant’s replies are kept here." className="py-10" />
  }
  return (
    <ul className="flex flex-col p-1.5" aria-label="Past conversations">
      {used.map((c) => {
        const active = c.id === activeId
        return (
          <li key={c.id} className="group relative">
            <button
              type="button"
              onClick={() => setActive(c.id)}
              aria-current={active ? 'true' : undefined}
              className={cn('flex w-full flex-col rounded-[var(--radius-control)] py-2 pl-3 pr-10 text-left transition-colors', active ? 'bg-night-soft' : 'hover:bg-ink/[0.04]')}
            >
              <span className={cn('truncate text-[13.5px]', active ? 'font-medium text-ink' : 'text-ink-2')}>{c.title}</span>
              <span className="text-[12px] text-ink-3">{relativeTime(c.updatedAt)}</span>
            </button>
            <IconButton
              label={`Delete conversation “${c.title}”`}
              size="icon-sm"
              onClick={() => onDelete(c)}
              className="absolute right-1 top-1/2 -translate-y-1/2 text-ink-3 opacity-100 hover:text-critical-text lg:opacity-0 lg:focus-visible:opacity-100 lg:group-hover:opacity-100"
            >
              <Trash2 className="size-4" />
            </IconButton>
          </li>
        )
      })}
    </ul>
  )
}

/** Full-page assistant: past conversations on the side, the open one in the main panel. */
export default function AssistantPage() {
  const conversations = useAssistant((s) => s.conversations)
  const activeId = useAssistant((s) => s.activeId)
  const setActive = useAssistant((s) => s.setActive)
  const newConversation = useAssistant((s) => s.newConversation)
  const deleteConversation = useAssistant((s) => s.deleteConversation)
  const [pendingDelete, setPendingDelete] = useState<Conversation | null>(null)
  const composer = useRef<HTMLTextAreaElement>(null)
  const used = conversations.filter((c) => c.turns.length > 0)
  const active = conversations.find((c) => c.id === activeId)

  // Open the most recent conversation when nothing valid is selected
  useEffect(() => {
    if (!active && used[0]) setActive(used[0].id)
  }, [active, used, setActive])

  // Ctrl+J / Cmd+J focuses the question box here, since the floating panel is hidden on this page
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key.toLowerCase() === 'j') {
        e.preventDefault()
        composer.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const startNew = () => {
    newConversation()
    composer.current?.focus()
  }

  return (
    <>
      <PageHeader
        title="Assistant"
        description="Ask about your day, or tell it what to plan, create or check. Actions run on your real workspace data, and anything that sends or restarts something asks you first."
        actions={
          <Button onClick={startNew} icon={<Plus className="size-4" aria-hidden />}>
            New conversation
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,17.5rem)_minmax(0,1fr)]">
        <Panel className="hidden self-start lg:block">
          <PanelHeader title="Conversations" description={used.length ? `${used.length} saved` : undefined} />
          <div className="max-h-[calc(100dvh-16rem)] overflow-y-auto">
            <HistoryList onDelete={setPendingDelete} />
          </div>
        </Panel>

        {used.length > 0 && (
          <div className="flex items-end gap-2 lg:hidden">
            <label className="flex min-w-0 flex-1 flex-col gap-1.5">
              <span className="text-[13px] font-medium text-ink-2">Conversation</span>
              <Select value={active && active.turns.length ? active.id : ''} onChange={(e) => setActive(e.target.value || null)}>
                {!(active && active.turns.length) && <option value="">New conversation</option>}
                {used.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </Select>
            </label>
            {active && active.turns.length > 0 && (
              <IconButton label={`Delete conversation “${active.title}”`} variant="secondary" onClick={() => setPendingDelete(active)}>
                <Trash2 className="size-4" />
              </IconButton>
            )}
          </div>
        )}

        <Panel className="flex h-[calc(100dvh-15rem)] min-h-[440px] flex-col overflow-hidden lg:h-[calc(100dvh-13.5rem)]">
          <ConversationView ref={composer} className="flex-1" />
        </Panel>
      </div>

      <ConfirmDialog
        open={!!pendingDelete}
        onClose={() => setPendingDelete(null)}
        onConfirm={() => {
          if (!pendingDelete) return
          deleteConversation(pendingDelete.id)
          toast('Conversation deleted', { tone: 'success' })
        }}
        title="Delete this conversation?"
        description={`“${pendingDelete?.title ?? ''}” and its replies are removed from all your devices. Anything it already created or changed stays as it is.`}
        confirmLabel="Delete conversation"
        danger
      />
    </>
  )
}
