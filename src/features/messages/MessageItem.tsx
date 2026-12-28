import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Bot, ClipboardList, FileText, Pencil, SmilePlus, Trash2, Video } from 'lucide-react'
import { Button, IconButton } from '@/components/ui'
import { cn, fmtDateTime } from '@/lib/utils'
import { useMessages, type ChatMessage } from '@/store/messages'
import type { TeamMember } from '@/store/team'
import { MemberAvatar } from '@/features/team/components/Presence'
import { taskPath } from '@/features/team/tasks/meta'
import type { AuthorInfo } from './lib/names'
import { RichText } from './lib/RichText'
import { EmojiPicker, ReactionRow } from './Reactions'

const timeFmt = new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit' })

function LinkChip({ link }: { link: NonNullable<ChatMessage['link']> }) {
  const meta = {
    task: { icon: ClipboardList, to: taskPath(link.id), hint: 'Team task' },
    room: { icon: Video, to: `/room/${encodeURIComponent(link.id)}`, hint: 'Join the call' },
    report: { icon: FileText, to: '/app/reports', hint: 'Daily report' },
  }[link.kind]
  const Icon = meta.icon
  return (
    <Link
      to={meta.to}
      className="mt-1.5 inline-flex max-w-full items-center gap-2 rounded-md border border-line bg-paper px-2.5 py-1.5 text-[13px] hover:border-ink-3/50"
    >
      <Icon className="size-4 shrink-0 text-night" aria-hidden />
      <span className="truncate font-medium text-ink">{link.label}</span>
      <span className="hidden shrink-0 text-ink-3 sm:inline">{meta.hint}</span>
    </Link>
  )
}

function AuthorAvatar({ author, size = 36 }: { author: AuthorInfo; size?: number }) {
  if (author.isBot) {
    return (
      <span className="grid shrink-0 place-items-center rounded-full bg-night-soft text-night" style={{ width: size, height: size }} aria-hidden>
        <Bot className="size-[18px]" />
      </span>
    )
  }
  if (author.member) return <MemberAvatar member={author.member} size={size} presence={false} />
  return <span className="shrink-0 rounded-full bg-line" style={{ width: size, height: size }} aria-hidden />
}

export function MessageItem({
  message,
  author,
  compact,
  me,
  members,
  onDelete,
}: {
  message: ChatMessage
  author: AuthorInfo
  /** Same author a moment ago: no avatar or name */
  compact: boolean
  me: TeamMember
  members: TeamMember[]
  onDelete: (message: ChatMessage) => void
}) {
  const toggleReaction = useMessages((s) => s.toggleReaction)
  const editMessage = useMessages((s) => s.editMessage)
  const [picking, setPicking] = useState(false)
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(message.text)
  const own = message.authorId === me.id
  const time = timeFmt.format(new Date(message.at))

  const saveEdit = () => {
    const text = draft.trim()
    if (!text) return
    if (text !== message.text) editMessage(message.id, text)
    setEditing(false)
  }

  return (
    <li className={cn('group relative flex gap-3 px-4 hover:bg-ink/[0.025] sm:px-5', compact ? 'py-0.5' : 'pt-2.5 pb-0.5')}>
      <div className="w-9 shrink-0">
        {compact ? (
          <time dateTime={message.at} title={fmtDateTime(message.at)} className="tnum block pt-1 text-right text-[11px] text-ink-3 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100">
            {time}
          </time>
        ) : (
          <AuthorAvatar author={author} />
        )}
      </div>
      <div className="min-w-0 flex-1">
        {!compact && (
          <p className="flex flex-wrap items-baseline gap-x-2 text-[13.5px]">
            <span className="font-semibold text-ink">{author.name}</span>
            {author.isBot && <span className="rounded bg-ink/[0.06] px-1.5 text-[11.5px] font-medium text-ink-3">Bot</span>}
            <time dateTime={message.at} title={fmtDateTime(message.at)} className="tnum text-[12px] text-ink-3">
              {time}
            </time>
          </p>
        )}
        {compact && <span className="sr-only">{author.name}, {time}: </span>}

        {editing ? (
          <div className="mt-1">
            <label className="sr-only" htmlFor={`edit-${message.id}`}>
              Edit message
            </label>
            <textarea
              id={`edit-${message.id}`}
              autoFocus
              value={draft}
              rows={Math.min(6, Math.max(2, draft.split('\n').length))}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  saveEdit()
                }
                if (e.key === 'Escape') {
                  e.preventDefault()
                  setDraft(message.text)
                  setEditing(false)
                }
              }}
              className="w-full resize-y rounded-[var(--radius-control)] border border-line bg-surface px-3 py-2 text-[14.5px] text-ink focus:border-night focus:outline-none focus:ring-2 focus:ring-night/15"
            />
            <div className="mt-1.5 flex items-center gap-2">
              <Button size="sm" onClick={saveEdit} disabled={!draft.trim()}>
                Save edit
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  setDraft(message.text)
                  setEditing(false)
                }}
              >
                Cancel
              </Button>
              <span className="text-[12px] text-ink-3">Enter saves, Escape cancels</span>
            </div>
          </div>
        ) : (
          <p className="whitespace-pre-wrap break-words text-[14.5px] leading-relaxed text-ink-2">
            <RichText text={message.text} me={me} />
            {message.editedAt && (
              <span className="ml-1 text-[12px] text-ink-3" title={`Edited ${fmtDateTime(message.editedAt)}`}>
                (edited)
              </span>
            )}
          </p>
        )}

        {message.link && <LinkChip link={message.link} />}
        <ReactionRow message={message} members={members} me={me} onToggle={(emoji) => toggleReaction(message.id, emoji, me.id)} />
        {picking && <EmojiPicker message={message} me={me} onPick={(emoji) => toggleReaction(message.id, emoji, me.id)} onClose={() => setPicking(false)} />}
      </div>

      {!editing && (
        <div
          className="absolute -top-3 right-3 flex items-center gap-0.5 rounded-md border border-line bg-surface p-0.5 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100 [@media(hover:none)]:static [@media(hover:none)]:self-start [@media(hover:none)]:border-0 [@media(hover:none)]:opacity-100"
        >
          <IconButton label="Add reaction" size="icon-sm" onClick={() => setPicking((p) => !p)} aria-expanded={picking}>
            <SmilePlus className="size-4" />
          </IconButton>
          {own && (
            <>
              <IconButton
                label="Edit message"
                size="icon-sm"
                onClick={() => {
                  setDraft(message.text)
                  setEditing(true)
                }}
              >
                <Pencil className="size-3.5" />
              </IconButton>
              <IconButton label="Delete message" size="icon-sm" onClick={() => onDelete(message)}>
                <Trash2 className="size-3.5" />
              </IconButton>
            </>
          )}
        </div>
      )}
    </li>
  )
}
