import { useEffect, useRef, useState } from 'react'
import { CheckCircle2, ThumbsDown, ThumbsUp } from 'lucide-react'
import { Button, Field, Textarea, toast } from '@/components/ui'

/**
 * "Was this helpful?" for help articles. Answers stay in this browser (there's no feedback
 * endpoint); the article remembers your answer so you aren't asked again.
 */

const STORAGE_KEY = 'kairo-help-feedback'

type Vote = 'yes' | 'no'

interface Saved {
  vote: Vote
  comment: string
  at: string
}

function readAll(): Record<string, Saved> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as Record<string, Saved>) : {}
  } catch {
    return {}
  }
}

function save(slug: string, entry: Saved) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...readAll(), [slug]: entry }))
  } catch {
    // Storage full or blocked: the thank-you still shows
  }
}

export function ArticleFeedback({ slug }: { slug: string }) {
  const [vote, setVote] = useState<Vote | null>(null)
  const [comment, setComment] = useState('')
  const [done, setDone] = useState(() => !!readAll()[slug])
  const commentRef = useRef<HTMLTextAreaElement>(null)
  const doneRef = useRef<HTMLParagraphElement>(null)
  const moveFocus = useRef(false)

  useEffect(() => {
    if (vote && !done) commentRef.current?.focus()
  }, [vote, done])

  useEffect(() => {
    if (done && moveFocus.current) doneRef.current?.focus()
  }, [done])

  function finish(withComment: boolean) {
    if (!vote) return
    save(slug, { vote, comment: withComment ? comment.trim().slice(0, 1000) : '', at: new Date().toISOString() })
    moveFocus.current = true
    setDone(true)
    toast('Thanks for the feedback', { tone: 'success', description: 'It helps us decide which guides to improve next.' })
  }

  return (
    <section
      aria-labelledby="feedback-title"
      className="mt-14 flex flex-col gap-4 rounded-[var(--radius-panel)] border border-line bg-surface p-5 sm:p-6 [&_p]:mt-0!"
    >
      <h2 id="feedback-title" className="mt-0! text-[20px]!">
        Was this helpful?
      </h2>

      {done ? (
        <p ref={doneRef} tabIndex={-1} className="flex items-start gap-2 text-[15px] text-ink-2 focus:outline-none">
          <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-good-text" aria-hidden />
          <span>Thanks for the feedback. It helps us decide which guides to improve next.</span>
        </p>
      ) : (
        <>
          <div className="flex flex-wrap gap-3" role="group" aria-label="Rate this article">
            <Button variant={vote === 'yes' ? 'primary' : 'secondary'} aria-pressed={vote === 'yes'} icon={<ThumbsUp className="size-4" aria-hidden />} onClick={() => setVote('yes')}>
              Yes
            </Button>
            <Button variant={vote === 'no' ? 'primary' : 'secondary'} aria-pressed={vote === 'no'} icon={<ThumbsDown className="size-4" aria-hidden />} onClick={() => setVote('no')}>
              No
            </Button>
          </div>

          {vote && (
            <form
              className="flex flex-col gap-4"
              onSubmit={(e) => {
                e.preventDefault()
                finish(true)
              }}
            >
              <Field
                label={vote === 'yes' ? 'What helped the most?' : 'What were you looking for?'}
                optional
                hint="Don’t include passwords or other private details. To get a reply, contact support instead."
              >
                {(id) => (
                  <Textarea
                    id={id}
                    ref={commentRef}
                    rows={3}
                    maxLength={1000}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder={vote === 'yes' ? 'For example, the steps for the invite link' : 'For example, how to remove someone from the workspace'}
                  />
                )}
              </Field>
              <div className="flex flex-wrap gap-3">
                <Button type="submit">Send feedback</Button>
                <Button variant="ghost" onClick={() => finish(false)}>
                  Skip
                </Button>
              </div>
            </form>
          )}
        </>
      )}
    </section>
  )
}
