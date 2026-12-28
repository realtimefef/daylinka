import { forwardRef, useEffect, useRef, useState } from 'react'
import { Info, Sparkles } from 'lucide-react'
import type { ChatTurn } from '@/store/assistant'
import { cn, fmtClock, minutesOfDay } from '@/lib/utils'
import { canUndo, modelLabel } from '../runner'
import { useAssistantChat } from '../useAssistantChat'
import { ActionList } from './ActionList'
import { Composer } from './Composer'
import { ModeNote } from './ModeNote'
import { RichText } from './RichText'
import { Suggestions } from './Suggestions'

function sourceLabel(turn: ChatTurn) {
  if (!turn.source) return null
  return turn.source === 'local' ? 'From your workspace data on this device' : `Answered by ${modelLabel(turn.source)}`
}

function Working() {
  return (
    <div className="flex items-center gap-3 py-1" role="status">
      <span className="grid size-6 shrink-0 place-items-center rounded-full bg-night-soft text-night">
        <Sparkles className="size-3.5" aria-hidden />
      </span>
      <span className="flex items-center gap-1 text-[13px] text-ink-3">
        Working on it
        <span className="ml-1 flex gap-1" aria-hidden>
          {[0, 1, 2].map((i) => (
            <span key={i} className="size-1 animate-pulse rounded-full bg-ink-3" style={{ animationDelay: `${i * 160}ms` }} />
          ))}
        </span>
      </span>
    </div>
  )
}

interface Props {
  /** Panel layout: tighter spacing and a single-column suggestion list */
  compact?: boolean
  /** Called before the assistant navigates somewhere (the panel closes itself) */
  onNavigate?: () => void
  className?: string
}

/** Message list, suggestions, composer and mode note for the open conversation. */
export const ConversationView = forwardRef<HTMLTextAreaElement, Props>(function ConversationView({ compact, onNavigate, className }, composerRef) {
  const { conversation, busy, anyBusy, send, confirm, cancel, undo } = useAssistantChat(onNavigate)
  const scroller = useRef<HTMLDivElement>(null)
  const turns = conversation?.turns ?? []
  const lastReply = [...turns].reverse().find((t) => t.role === 'assistant')
  // Announce replies that arrive while the view is open, not the history that is already there
  const seenReply = useRef(lastReply?.id)
  const seenConversation = useRef(conversation?.id)
  const [announcement, setAnnouncement] = useState('')
  useEffect(() => {
    const switched = seenConversation.current !== conversation?.id
    seenConversation.current = conversation?.id
    if (!lastReply || lastReply.id === seenReply.current) return
    seenReply.current = lastReply.id
    if (!switched) setAnnouncement(lastReply.text)
  }, [lastReply, conversation?.id])

  useEffect(() => {
    const el = scroller.current
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }, [turns.length, busy])

  return (
    <div className={cn('flex min-h-0 flex-col', className)}>
      <div ref={scroller} className={cn('min-h-0 flex-1 overflow-y-auto', compact ? 'px-4 py-4' : 'px-5 py-5')}>
        {turns.length === 0 && !busy ? (
          <div className="flex flex-col gap-5">
            <div>
              <p className="heading text-[16px] text-ink">Ask about your workspace</p>
              <p className="mt-1 max-w-[60ch] text-[13.5px] text-ink-3">
                Get a summary of your day, see what’s due, or have it plan blocks, create tasks, schedule sessions and log expenses. Anything that sends or restarts something asks you first.
              </p>
            </div>
            <Suggestions onPick={send} compact={compact} />
          </div>
        ) : (
          <ol className="flex flex-col gap-5" aria-label="Conversation">
            {turns.map((turn) =>
              turn.role === 'user' ? (
                <li key={turn.id} className="flex justify-end">
                  <p className="max-w-[85%] whitespace-pre-line rounded-[var(--radius-panel)] rounded-br-[4px] bg-night-soft px-3.5 py-2 text-[14px] text-ink">
                    <span className="sr-only">You asked: </span>
                    {turn.text}
                  </p>
                </li>
              ) : (
                <li key={turn.id} className="grid grid-cols-[1.5rem_minmax(0,1fr)] gap-3">
                  <span className="mt-0.5 grid size-6 place-items-center rounded-full bg-night-soft text-night" aria-hidden>
                    <Sparkles className="size-3.5" />
                  </span>
                  <div className="min-w-0">
                    <span className="sr-only">Assistant replied: </span>
                    <RichText text={turn.text} />
                    {turn.actions && (
                      <ActionList
                        actions={turn.actions}
                        canUndo={canUndo}
                        onConfirm={(a) => confirm(turn.id, a)}
                        onCancel={(a) => cancel(turn.id, a)}
                        onUndo={(a) => undo(turn.id, a)}
                        onOpen={onNavigate}
                      />
                    )}
                    {turn.note && (
                      <p className="mt-2 flex items-start gap-1.5 text-[12.5px] text-ink-3">
                        <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                        {turn.note}
                      </p>
                    )}
                    <p className="tnum mt-1.5 text-[11.5px] text-ink-3">
                      {fmtClock(minutesOfDay(new Date(turn.at)))}
                      {sourceLabel(turn) && <span className="sr-only">, {sourceLabel(turn)}</span>}
                    </p>
                  </div>
                </li>
              ),
            )}
            {busy && (
              <li>
                <Working />
              </li>
            )}
          </ol>
        )}
      </div>

      <div className={cn('border-t border-line-soft', compact ? 'px-3 pb-3 pt-3' : 'px-5 pb-4 pt-4')}>
        <Composer ref={composerRef} onSend={send} busy={anyBusy} />
        <ModeNote className="mt-2 px-1" />
      </div>

      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>
    </div>
  )
})
