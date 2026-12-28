import { Fragment, useMemo, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { cn } from '@/lib/utils'
import { useTeam, type TeamMember } from '@/store/team'
import { taskPath } from '@/features/team/tasks/meta'

function escapeRegExp(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/** Message text with @mentions highlighted, task keys (KAI-123) linked and URLs clickable. */
export function RichText({ text, me }: { text: string; me: TeamMember }) {
  const members = useTeam((s) => s.members)
  const tasks = useTeam((s) => s.tasks)

  const pattern = useMemo(() => {
    const names = [...members, me]
      .map((m) => m.name)
      .filter(Boolean)
      .sort((a, b) => b.length - a.length)
      .map(escapeRegExp)
    const mention = names.length ? `@(?:${names.join('|')})` : '@\\u0000'
    return new RegExp(`(${mention})|(\\bKAI-\\d+\\b)|(https?:\\/\\/[^\\s<]+[^\\s<.,;:!?)\\]'"])`, 'gi')
  }, [members, me])

  const parts: ReactNode[] = []
  let last = 0
  for (const match of text.matchAll(pattern)) {
    const start = match.index ?? 0
    if (start > last) parts.push(text.slice(last, start))
    const [whole, mention, key, url] = match
    if (mention) {
      const name = mention.slice(1).toLowerCase()
      const isMe = me.name.toLowerCase() === name
      parts.push(
        <span key={start} className={cn('rounded bg-night-soft px-0.5 font-medium text-night', isMe && 'ring-1 ring-inset ring-night/40')}>
          {mention}
        </span>,
      )
    } else if (key) {
      const task = tasks.find((t) => t.key.toLowerCase() === key.toLowerCase())
      parts.push(
        task ? (
          <Link key={start} to={taskPath(task.id)} title={task.title} className="tnum font-medium text-night underline decoration-night/30 underline-offset-2 hover:decoration-night">
            {task.key}
          </Link>
        ) : (
          <Fragment key={start}>{key}</Fragment>
        ),
      )
    } else if (url) {
      parts.push(
        <a key={start} href={url} target="_blank" rel="noreferrer noopener" className="break-all text-night underline decoration-night/30 underline-offset-2 hover:decoration-night">
          {url}
        </a>,
      )
    } else {
      parts.push(whole)
    }
    last = start + whole.length
  }
  if (last < text.length) parts.push(text.slice(last))
  return <>{parts}</>
}
