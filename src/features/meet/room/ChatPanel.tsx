import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { MessageSquare, Send } from 'lucide-react'
import { cn } from '@/lib/utils'
import { fmtTime } from '../meetUtils'
import { useLive } from './liveStore'
import { useRoom } from './roomContext'
import { darkField } from './ui'

function typingLine(names: string[]) {
  if (!names.length) return ''
  if (names.length === 1) return `${names[0]} is typing…`
  if (names.length === 2) return `${names[0]} and ${names[1]} are typing…`
  return 'Several people are typing…'
}

export function ChatPanel() {
  const { controller } = useRoom()
  const chat = useLive((s) => s.chat)
  const selfId = useLive((s) => s.selfId)
  const typing = useLive((s) => s.typing)
  const [text, setText] = useState('')
  const listRef = useRef<HTMLOListElement>(null)
  const pinned = useRef(true)

  useEffect(() => {
    const el = listRef.current
    if (el && pinned.current) el.scrollTop = el.scrollHeight
  }, [chat.length])

  const send = (e?: FormEvent) => {
    e?.preventDefault()
    const value = text.trim()
    if (!value) return
    controller.sendChat(value.slice(0, 2000))
    setText('')
    pinned.current = true
  }

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault()
      send()
    }
  }

  const names = Object.values(typing).map((t) => t.name)

  return (
    <div className="flex h-full min-h-0 flex-col">
      {chat.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
          <span className="mb-3 grid size-10 place-items-center rounded-full bg-white/[0.08] text-white/70">
            <MessageSquare className="size-5" aria-hidden />
          </span>
          <p className="text-[14px] font-medium text-white">No messages yet</p>
          <p className="mt-1 max-w-[260px] text-[13px] text-white/55">Messages go to everyone in the room and aren’t kept after the session ends.</p>
        </div>
      ) : (
        <ol
          ref={listRef}
          onScroll={(e) => {
            const el = e.currentTarget
            pinned.current = el.scrollHeight - el.scrollTop - el.clientHeight < 40
          }}
          className="min-h-0 flex-1 overflow-y-auto px-4 py-3"
          aria-label="Chat messages"
          aria-live="polite"
        >
          {chat.map((m, i) => {
            const prev = chat[i - 1]
            const grouped = prev && prev.from === m.from && m.at - prev.at < 3 * 60000
            const mine = m.from === selfId
            return (
              <li key={m.id} className={cn(grouped ? 'mt-0.5' : 'mt-3 first:mt-0')}>
                {!grouped && (
                  <p className="flex items-baseline gap-2 text-[12.5px]">
                    <span className={cn('font-medium', mine ? 'text-white/70' : 'text-white')}>{mine ? 'You' : m.name}</span>
                    <span className="tnum text-white/45">{fmtTime(new Date(m.at))}</span>
                  </p>
                )}
                <p className="whitespace-pre-wrap break-words text-[13.5px] leading-relaxed text-white/85">{m.text}</p>
              </li>
            )
          })}
        </ol>
      )}

      <p className="h-5 px-4 text-[12px] text-white/50" aria-live="polite">
        {typingLine(names)}
      </p>
      <form onSubmit={send} className="flex items-end gap-2 border-t border-white/10 p-3">
        <textarea
          value={text}
          onChange={(e) => {
            setText(e.target.value)
            controller.setTyping(!!e.target.value)
          }}
          onKeyDown={onKeyDown}
          onBlur={() => controller.setTyping(false)}
          rows={1}
          maxLength={2000}
          placeholder="Message everyone"
          aria-label="Message everyone"
          className={cn(darkField, 'max-h-28 min-h-9 resize-none py-2 leading-snug [field-sizing:content]')}
        />
        <button
          type="submit"
          disabled={!text.trim()}
          aria-label="Send message"
          title="Send message"
          className="grid size-9 shrink-0 place-items-center rounded-md bg-white/[0.1] text-white transition-colors hover:bg-white/[0.18] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Send className="size-4" />
        </button>
      </form>
    </div>
  )
}
