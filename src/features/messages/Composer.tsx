import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { SendHorizontal } from 'lucide-react'
import { IconButton, Kbd } from '@/components/ui'
import { realtime } from '@/lib/realtime'
import { cn } from '@/lib/utils'
import type { TeamMember } from '@/store/team'
import { MemberAvatar } from '@/features/team/components/Presence'
import { typingTopic, type TypingSignal } from './lib/typing'

const MAX_HEIGHT = 180

/** The "@query" right before the caret, if the caret is inside a mention. */
function mentionAt(text: string, caret: number) {
  const before = text.slice(0, caret)
  const match = before.match(/(^|\s)@([^\s@]{0,24})$/)
  if (!match) return null
  return { query: match[2]!.toLowerCase(), start: caret - match[2]!.length - 1 }
}

export function Composer({
  channelId,
  placeholder,
  me,
  people,
  onSend,
}: {
  channelId: string
  placeholder: string
  me: TeamMember
  /** Who can be @mentioned */
  people: TeamMember[]
  onSend: (text: string) => void
}) {
  const [text, setText] = useState('')
  const [mention, setMention] = useState<{ query: string; start: number } | null>(null)
  const [active, setActive] = useState(0)
  const ref = useRef<HTMLTextAreaElement>(null)
  const lastTyping = useRef(0)
  const listId = useId()
  const hintId = useId()

  const suggestions = useMemo(() => {
    if (!mention) return []
    return people
      .filter((p) => p.id !== me.id)
      .filter((p) => !mention.query || p.name.toLowerCase().split(/\s+/).some((w) => w.startsWith(mention.query)) || p.name.toLowerCase().startsWith(mention.query))
      .slice(0, 6)
  }, [mention, people, me.id])
  const menuOpen = suggestions.length > 0

  // Grow with the text, up to a limit
  useEffect(() => {
    const el = ref.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(MAX_HEIGHT, el.scrollHeight)}px`
  }, [text])

  const signalTyping = (typing: boolean) => {
    const now = Date.now()
    if (typing && now - lastTyping.current < 2000) return
    lastTyping.current = typing ? now : 0
    realtime.publish<TypingSignal>(typingTopic(channelId), { memberId: me.id, typing })
  }

  const updateMention = (value: string, caret: number) => {
    const next = mentionAt(value, caret)
    setMention(next)
    setActive(0)
  }

  const insertMention = (person: TeamMember) => {
    if (!mention) return
    const caret = ref.current?.selectionStart ?? text.length
    const next = `${text.slice(0, mention.start)}@${person.name} ${text.slice(caret)}`
    const pos = mention.start + person.name.length + 2
    setText(next)
    setMention(null)
    requestAnimationFrame(() => {
      ref.current?.focus()
      ref.current?.setSelectionRange(pos, pos)
    })
  }

  const send = () => {
    const value = text.trim()
    if (!value) return
    onSend(value)
    setText('')
    setMention(null)
    signalTyping(false)
  }

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (menuOpen) {
      if (e.key === 'ArrowDown') {
        e.preventDefault()
        return setActive((a) => (a + 1) % suggestions.length)
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault()
        return setActive((a) => (a - 1 + suggestions.length) % suggestions.length)
      }
      if (e.key === 'Enter' || e.key === 'Tab') {
        e.preventDefault()
        return insertMention(suggestions[active]!)
      }
      if (e.key === 'Escape') {
        e.preventDefault()
        return setMention(null)
      }
    }
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault()
      send()
    }
  }

  return (
    <div className="relative border-t border-line-soft px-3 pb-3 pt-2 sm:px-4">
      {menuOpen && (
        <ul id={listId} role="listbox" aria-label="Mention someone" className="absolute bottom-full left-3 right-3 z-20 mb-1 max-w-sm rounded-[var(--radius-panel)] border border-line bg-surface p-1 shadow-[0_12px_32px_-12px_rgba(14,26,43,0.35)] sm:left-4">
          {suggestions.map((p, i) => (
            <li
              key={p.id}
              id={`${listId}-${p.id}`}
              role="option"
              aria-selected={i === active}
              onMouseDown={(e) => e.preventDefault()}
              onMouseEnter={() => setActive(i)}
              onClick={() => insertMention(p)}
              className={cn('flex cursor-pointer items-center gap-2.5 rounded-md px-2 py-1.5', i === active && 'bg-ink/5')}
            >
              <MemberAvatar member={p} size={24} />
              <span className="min-w-0">
                <span className="block truncate text-[13.5px] text-ink">{p.name}</span>
                <span className="block truncate text-[12px] text-ink-3">{p.title}</span>
              </span>
            </li>
          ))}
        </ul>
      )}
      <div className="flex items-end gap-2 rounded-[var(--radius-control)] border border-line bg-surface py-1.5 pl-3 pr-1.5 focus-within:border-night focus-within:ring-2 focus-within:ring-night/15">
        <textarea
          ref={ref}
          rows={1}
          value={text}
          placeholder={placeholder}
          aria-label={placeholder}
          aria-describedby={hintId}
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={menuOpen}
          aria-controls={menuOpen ? listId : undefined}
          aria-activedescendant={menuOpen ? `${listId}-${suggestions[active]!.id}` : undefined}
          onChange={(e) => {
            setText(e.target.value)
            updateMention(e.target.value, e.target.selectionStart)
            if (e.target.value.trim()) signalTyping(true)
          }}
          onSelect={(e) => updateMention(e.currentTarget.value, e.currentTarget.selectionStart)}
          onKeyDown={onKeyDown}
          onBlur={() => setMention(null)}
          className="max-h-[180px] min-h-[28px] flex-1 resize-none bg-transparent py-1 text-[14.5px] leading-snug text-ink placeholder:text-ink-3/70 focus:outline-none"
        />
        <IconButton label="Send message" variant="primary" size="icon-sm" onClick={send} disabled={!text.trim()}>
          <SendHorizontal className="size-4" />
        </IconButton>
      </div>
      <p id={hintId} className="mt-1.5 hidden items-center gap-1 text-[12px] text-ink-3 sm:flex">
        <Kbd>Enter</Kbd> to send, <Kbd>Shift</Kbd> + <Kbd>Enter</Kbd> for a new line, <Kbd>@</Kbd> to mention someone
      </p>
    </div>
  )
}
