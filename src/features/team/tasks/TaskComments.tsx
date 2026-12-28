import { useState } from 'react'
import { MessageSquare } from 'lucide-react'
import { Button, Field, Textarea } from '@/components/ui'
import { fmtDateTime, relativeTime } from '@/lib/utils'
import { useMe, useTeam, type TeamTask } from '@/store/team'
import { MemberAvatar } from '../components/Presence'

export function TaskComments({ task }: { task: TeamTask }) {
  const me = useMe()
  const members = useTeam((s) => s.members)
  const addComment = useTeam((s) => s.addComment)
  const [text, setText] = useState('')

  const post = () => {
    if (!text.trim()) return
    addComment(task.id, me.id, text.trim())
    setText('')
  }

  return (
    <section aria-labelledby="task-comments" className="border-t border-line-soft pt-5">
      <h3 id="task-comments" className="heading mb-3 flex items-center gap-2 text-[15px] text-ink">
        <MessageSquare className="size-4 text-ink-3" aria-hidden />
        Comments
        <span className="tnum text-[13px] font-normal text-ink-3">{task.comments.length}</span>
      </h3>
      {task.comments.length === 0 ? (
        <p className="mb-4 text-[13.5px] text-ink-3">No comments yet. Ask a question or share progress below.</p>
      ) : (
        <ol className="mb-4 flex flex-col gap-4">
          {task.comments.map((c) => {
            const author = members.find((m) => m.id === c.authorId) ?? (c.authorId === me.id ? me : undefined)
            return (
              <li key={c.id} className="flex gap-3">
                {author ? <MemberAvatar member={author} size={28} presence={false} /> : <span className="size-7 shrink-0 rounded-full bg-line" aria-hidden />}
                <div className="min-w-0">
                  <p className="text-[13px]">
                    <span className="font-medium text-ink">{author?.name ?? 'Former member'}</span>
                    <time dateTime={c.at} title={fmtDateTime(c.at)} className="ml-2 text-ink-3">
                      {relativeTime(c.at)}
                    </time>
                  </p>
                  <p className="whitespace-pre-wrap text-[14px] text-ink-2">{c.text}</p>
                </div>
              </li>
            )
          })}
        </ol>
      )}
      <Field label="Add a comment" hint="Ctrl + Enter posts it.">
        {(id) => (
          <Textarea
            id={id}
            rows={2}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                e.preventDefault()
                post()
              }
            }}
            placeholder="Write a comment"
          />
        )}
      </Field>
      <div className="mt-2 flex justify-end">
        <Button size="sm" variant="secondary" onClick={post} disabled={!text.trim()}>
          Post comment
        </Button>
      </div>
    </section>
  )
}
