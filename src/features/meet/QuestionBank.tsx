import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { BookOpen, Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { Button, ConfirmDialog, Dialog, EmptyState, Field, IconButton, Input, Panel, Segmented, Select, Textarea, toast } from '@/components/ui'
import { useMeet, type InterviewQuestion } from '@/store/meet'
import { cn } from '@/lib/utils'
import { DifficultyMeter, LEVEL } from './DifficultyMeter'
import { plural } from './meetUtils'

type Difficulty = InterviewQuestion['difficulty']
type DifficultyFilter = Difficulty | 'all'

function QuestionDialog({ open, question, onClose }: { open: boolean; question: InterviewQuestion | null; onClose: () => void }) {
  const addQuestion = useMeet((s) => s.addQuestion)
  const updateQuestion = useMeet((s) => s.updateQuestion)
  const [title, setTitle] = useState('')
  const [prompt, setPrompt] = useState('')
  const [difficulty, setDifficulty] = useState<Difficulty>('medium')
  const [tags, setTags] = useState('')
  const [errors, setErrors] = useState<{ title?: string; prompt?: string }>({})

  useEffect(() => {
    if (!open) return
    setTitle(question?.title ?? '')
    setPrompt(question?.prompt ?? '')
    setDifficulty(question?.difficulty ?? 'medium')
    setTags(question?.tags.join(', ') ?? '')
    setErrors({})
  }, [open, question])

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const next: typeof errors = {}
    if (!title.trim()) next.title = 'Add a short title, like “Two sum”.'
    if (prompt.trim().length < 10) next.prompt = 'Write the problem the candidate should solve, at least a sentence.'
    setErrors(next)
    if (Object.keys(next).length) return
    const input = {
      title: title.trim(),
      prompt: prompt.trim(),
      difficulty,
      tags: Array.from(new Set(tags.split(',').map((t) => t.trim().toLowerCase()).filter(Boolean))),
    }
    if (question) {
      updateQuestion(question.id, input)
      toast('Question updated', { tone: 'success' })
    } else {
      addQuestion(input)
      toast('Question added', { description: 'It’s available in every interview room’s code editor.', tone: 'success' })
    }
    onClose()
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={question ? 'Edit question' : 'Add a question'}
      description="Interviewers can drop it into the shared editor as a comment."
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="question-form">
            {question ? 'Save question' : 'Add question'}
          </Button>
        </>
      }
    >
      <form id="question-form" onSubmit={submit} noValidate className="flex flex-col gap-4">
        <Field label="Title" error={errors.title}>
          {(id) => <Input id={id} value={title} onChange={(e) => setTitle(e.target.value)} aria-invalid={!!errors.title} data-autofocus />}
        </Field>
        <Field label="Problem" error={errors.prompt}>
          {(id) => <Textarea id={id} rows={5} value={prompt} onChange={(e) => setPrompt(e.target.value)} aria-invalid={!!errors.prompt} placeholder="What the candidate should build, with an example input and output" />}
        </Field>
        <div className="flex flex-col gap-1.5">
          <span className="text-[13px] font-medium text-ink-2">
            Difficulty
          </span>
          <Segmented<Difficulty>
            label="Difficulty"
            value={difficulty}
            onChange={setDifficulty}
            items={[
              { value: 'easy', label: 'Easy' },
              { value: 'medium', label: 'Medium' },
              { value: 'hard', label: 'Hard' },
            ]}
          />
        </div>
        <Field label="Tags" optional hint="Separate tags with commas, e.g. arrays, hash map">
          {(id) => <Input id={id} value={tags} onChange={(e) => setTags(e.target.value)} />}
        </Field>
      </form>
    </Dialog>
  )
}

export function QuestionBank() {
  const questions = useMeet((s) => s.questions)
  const removeQuestion = useMeet((s) => s.removeQuestion)
  const [query, setQuery] = useState('')
  const [difficulty, setDifficulty] = useState<DifficultyFilter>('all')
  const [tag, setTag] = useState('')
  const [editing, setEditing] = useState<InterviewQuestion | null>(null)
  const [adding, setAdding] = useState(false)
  const [removing, setRemoving] = useState<InterviewQuestion | null>(null)

  const allTags = useMemo(() => Array.from(new Set(questions.flatMap((q) => q.tags))).sort(), [questions])
  const q = query.trim().toLowerCase()
  const shown = questions
    .filter((x) => difficulty === 'all' || x.difficulty === difficulty)
    .filter((x) => !tag || x.tags.includes(tag))
    .filter((x) => !q || x.title.toLowerCase().includes(q) || x.prompt.toLowerCase().includes(q) || x.tags.some((t) => t.includes(q)))
    .sort((a, b) => LEVEL[a.difficulty] - LEVEL[b.difficulty] || a.title.localeCompare(b.title))
  const filtered = !!q || difficulty !== 'all' || !!tag

  const closeDialog = () => {
    setAdding(false)
    setEditing(null)
  }

  return (
    <Panel>
      <div className="flex flex-col gap-3 border-b border-line-soft px-5 py-4 lg:flex-row lg:items-center">
        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-3" aria-hidden />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search questions, problems and tags" aria-label="Search questions" className="pl-9" />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Segmented<DifficultyFilter>
            label="Filter by difficulty"
            value={difficulty}
            onChange={setDifficulty}
            items={[
              { value: 'all', label: 'All' },
              { value: 'easy', label: 'Easy' },
              { value: 'medium', label: 'Medium' },
              { value: 'hard', label: 'Hard' },
            ]}
          />
          <Select value={tag} onChange={(e) => setTag(e.target.value)} aria-label="Filter by tag" className="w-40">
            <option value="">All tags</option>
            {allTags.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </Select>
          <Button icon={<Plus className="size-4" />} onClick={() => setAdding(true)}>
            Add question
          </Button>
        </div>
      </div>

      <p className="px-5 pt-3 text-[12.5px] text-ink-3" aria-live="polite">
        {filtered ? `Showing ${shown.length} of ${plural(questions.length, 'question')}` : plural(questions.length, 'question')}
      </p>

      {shown.length === 0 ? (
        <EmptyState
          icon={<BookOpen className="size-5" aria-hidden />}
          title={questions.length ? 'No questions match' : 'Your question bank is empty'}
          description={questions.length ? 'Try another search, or clear the difficulty and tag filters.' : 'Add the problems you ask in interviews. They show up in every interview room’s editor.'}
          action={
            questions.length ? (
              <Button
                variant="secondary"
                onClick={() => {
                  setQuery('')
                  setDifficulty('all')
                  setTag('')
                }}
              >
                Clear filters
              </Button>
            ) : (
              <Button onClick={() => setAdding(true)}>Add question</Button>
            )
          }
        />
      ) : (
        <ul className="divide-y divide-line-soft">
          {shown.map((x) => (
            <li key={x.id} className="grid grid-cols-1 gap-x-6 gap-y-1.5 px-5 py-4 sm:grid-cols-[minmax(0,1fr)_auto]">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <h3 className="font-medium text-ink">{x.title}</h3>
                  <DifficultyMeter difficulty={x.difficulty} />
                </div>
                <p className="mt-1 max-w-[80ch] text-[13.5px] leading-relaxed text-ink-2">{x.prompt}</p>
                {x.tags.length > 0 && (
                  <ul className="mt-2 flex flex-wrap gap-1.5" aria-label="Tags">
                    {x.tags.map((t) => (
                      <li key={t}>
                        <button
                          type="button"
                          onClick={() => setTag(t === tag ? '' : t)}
                          aria-pressed={t === tag}
                          className={cn('rounded-md px-2 py-0.5 text-[12px] transition-colors', t === tag ? 'bg-night-soft text-night' : 'bg-ink/[0.06] text-ink-2 hover:bg-ink/10')}
                        >
                          {t}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <div className="flex items-start gap-1 sm:justify-end">
                <IconButton label={`Edit ${x.title}`} size="icon-sm" onClick={() => setEditing(x)}>
                  <Pencil className="size-4" />
                </IconButton>
                <IconButton label={`Delete ${x.title}`} size="icon-sm" onClick={() => setRemoving(x)}>
                  <Trash2 className="size-4" />
                </IconButton>
              </div>
            </li>
          ))}
        </ul>
      )}

      <QuestionDialog open={adding || !!editing} question={editing} onClose={closeDialog} />
      <ConfirmDialog
        open={!!removing}
        onClose={() => setRemoving(null)}
        onConfirm={() => {
          if (!removing) return
          removeQuestion(removing.id)
          toast('Question deleted', { description: `${removing.title} is no longer in the bank.` })
        }}
        title={`Delete ${removing?.title ?? 'question'}?`}
        description="It’s removed from the bank for everyone. Code already in an editor stays as it is."
        confirmLabel="Delete question"
        danger
      />
    </Panel>
  )
}
