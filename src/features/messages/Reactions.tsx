import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { ChatMessage } from '@/store/messages'
import type { TeamMember } from '@/store/team'

export const EMOJI = ['👍', '❤️', '😂', '🎉', '🙌', '👀', '✅', '🙏'] as const

const EMOJI_NAME: Record<string, string> = {
  '👍': 'thumbs up',
  '❤️': 'heart',
  '😂': 'laughing',
  '🎉': 'party',
  '🙌': 'raised hands',
  '👀': 'eyes',
  '✅': 'check mark',
  '🙏': 'thank you',
}

function whoReacted(ids: string[], members: TeamMember[], me: TeamMember) {
  const names = ids.map((id) => (id === me.id ? 'You' : members.find((m) => m.id === id)?.name.split(' ')[0] ?? 'Someone'))
  if (names.length <= 3) return names.join(', ')
  return `${names.slice(0, 3).join(', ')} and ${names.length - 3} more`
}

export function ReactionRow({ message, members, me, onToggle }: { message: ChatMessage; members: TeamMember[]; me: TeamMember; onToggle: (emoji: string) => void }) {
  const entries = Object.entries(message.reactions).filter(([, ids]) => ids.length > 0)
  if (!entries.length) return null
  return (
    <ul className="mt-1.5 flex flex-wrap gap-1.5" aria-label="Reactions">
      {entries.map(([emoji, ids]) => {
        const mine = ids.includes(me.id)
        const who = whoReacted(ids, members, me)
        return (
          <li key={emoji}>
            <button
              type="button"
              aria-pressed={mine}
              title={`${who} reacted with ${EMOJI_NAME[emoji] ?? emoji}`}
              aria-label={`${EMOJI_NAME[emoji] ?? emoji}, ${ids.length} ${ids.length === 1 ? 'reaction' : 'reactions'} from ${who}. ${mine ? 'Remove yours' : 'Add yours'}`}
              onClick={() => onToggle(emoji)}
              className={cn(
                'tnum inline-flex h-7 items-center gap-1 rounded-full border px-2 text-[12.5px] transition-colors',
                mine ? 'border-night/50 bg-night-soft text-night' : 'border-line bg-surface text-ink-2 hover:border-ink-3/50',
              )}
            >
              <span aria-hidden>{emoji}</span>
              {ids.length}
            </button>
          </li>
        )
      })}
    </ul>
  )
}

/** Inline picker shown under a message; Escape or the close button hides it. */
export function EmojiPicker({ message, me, onPick, onClose }: { message: ChatMessage; me: TeamMember; onPick: (emoji: string) => void; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    ref.current?.querySelector('button')?.focus()
  }, [])
  return (
    <div
      ref={ref}
      role="group"
      aria-label="Pick a reaction"
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.stopPropagation()
          onClose()
        }
      }}
      className="mt-1.5 inline-flex animate-fade-in flex-wrap items-center gap-0.5 rounded-full border border-line bg-surface p-1"
    >
      {EMOJI.map((emoji) => {
        const mine = message.reactions[emoji]?.includes(me.id) ?? false
        return (
          <button
            key={emoji}
            type="button"
            aria-pressed={mine}
            aria-label={`React with ${EMOJI_NAME[emoji]}`}
            title={EMOJI_NAME[emoji]}
            onClick={() => {
              onPick(emoji)
              onClose()
            }}
            className={cn('grid size-8 place-items-center rounded-full text-[17px] hover:bg-ink/[0.06]', mine && 'bg-night-soft')}
          >
            {emoji}
          </button>
        )
      })}
      <button type="button" aria-label="Close reactions" onClick={onClose} className="grid size-8 place-items-center rounded-full text-ink-3 hover:bg-ink/[0.06] hover:text-ink">
        <X className="size-4" />
      </button>
    </div>
  )
}
