import { useEffect, useRef, useState } from 'react'
import { CheckCircle2, Flame, Wand2 } from 'lucide-react'
import { Button, Field, Input, Panel, PanelHeader, Segmented, Textarea, toast } from '@/components/ui'
import { dateKey, fmtClock, fmtDate, parseDateKey } from '@/lib/utils'
import { useDaily } from '@/store/daily'
import { MOOD_LABEL, useReports, type DailyReport, type Mood } from '@/store/reports'
import { useMe, useTeam } from '@/store/team'
import { useMeetSessions } from '@/features/analytics/meetSource'
import { draftFromActivity } from './draft'
import { personStats } from './stats'
import { TaskPicker } from './TaskPicker'

interface FormState {
  done: string
  next: string
  blockers: string
  mood: Mood
  hours: string
  taskIds: string[]
}

const MOODS: Mood[] = [1, 2, 3, 4, 5]

function fromReport(r: DailyReport | undefined): FormState {
  if (!r) return { done: '', next: '', blockers: '', mood: 4, hours: '', taskIds: [] }
  return { done: r.done, next: r.next, blockers: r.blockers, mood: r.mood, hours: String(r.hours), taskIds: r.taskIds }
}

/** Today's report for the signed-in member, with a draft built from their activity. */
export function MyReport({ focusToken }: { focusToken: number }) {
  const me = useMe()
  const reports = useReports((s) => s.reports)
  const settings = useReports((s) => s.settings)
  const submit = useReports((s) => s.submit)
  const tasks = useTeam((s) => s.tasks)
  const blocks = useDaily((s) => s.blocks)
  const focusSessions = useDaily((s) => s.focusSessions)
  const sessions = useMeetSessions()
  const today = dateKey()
  const existing = reports.find((r) => r.memberId === me.id && r.date === today)
  const [form, setForm] = useState<FormState>(() => fromReport(existing))
  const [errors, setErrors] = useState<{ done?: string; hours?: string }>({})
  const [sources, setSources] = useState<string[] | null>(null)
  const doneRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (!focusToken) return
    doneRef.current?.focus()
    doneRef.current?.scrollIntoView({ block: 'center', behavior: 'smooth' })
  }, [focusToken])

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => setForm((f) => ({ ...f, [key]: value }))

  const draft = () => {
    const d = draftFromActivity({ me, tasks, blocks, focusSessions, sessions })
    if (!d.sources.length) {
      toast('No activity found for today', { tone: 'warning', description: 'Finish a task, log focus time or complete a time block, then try again.' })
      return
    }
    setForm((f) => ({
      ...f,
      done: d.done,
      next: d.next || f.next,
      hours: d.hours ? String(d.hours) : f.hours,
      taskIds: Array.from(new Set([...f.taskIds, ...d.taskIds])),
    }))
    setSources(d.sources)
    setErrors({})
    toast('Draft added from your activity', { tone: 'success', description: 'Edit anything that needs context, then submit.' })
  }

  const onSubmit = () => {
    const hours = Number(form.hours)
    const next: typeof errors = {}
    if (!form.done.trim()) next.done = 'Add at least one thing you got done today.'
    if (form.hours.trim() === '' || Number.isNaN(hours) || hours < 0 || hours > 24) next.hours = 'Enter hours between 0 and 24, like 7.5.'
    setErrors(next)
    if (next.done) return doneRef.current?.focus()
    if (next.hours) return
    submit({ memberId: me.id, date: today, done: form.done.trim(), next: form.next.trim(), blockers: form.blockers.trim(), mood: form.mood, hours, taskIds: form.taskIds })
    toast(existing ? 'Report updated' : 'Report submitted', {
      tone: 'success',
      description: existing ? 'Your team sees the latest version.' : 'Your team can read it in the team view.',
    })
  }

  const stats = personStats(me.id, reports, settings)
  const history = reports
    .filter((r) => r.memberId === me.id && r.date !== today)
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .slice(0, 5)
  const sentAt = existing ? new Date(existing.submittedAt) : null

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
      <Panel>
        <PanelHeader
          title={`Your report for ${fmtDate(new Date(), { weekday: 'long', month: 'long', day: 'numeric' })}`}
          description={
            sentAt ? (
              <span className="inline-flex items-center gap-1.5 text-good-text">
                <CheckCircle2 className="size-3.5" aria-hidden />
                <span className="tnum">Sent at {fmtClock(sentAt.getHours() * 60 + sentAt.getMinutes())}. Saving again updates the same report.</span>
              </span>
            ) : (
              <span className="tnum">Due by {fmtClock(settings.dueBy)}. Takes about two minutes.</span>
            )
          }
          actions={
            <Button variant="secondary" size="sm" icon={<Wand2 className="size-4" aria-hidden />} onClick={draft}>
              Draft from my activity
            </Button>
          }
        />
        <form
          className="flex flex-col gap-5 px-5 py-5"
          onSubmit={(e) => {
            e.preventDefault()
            onSubmit()
          }}
        >
          {sources && (
            <p className="rounded-[var(--radius-control)] bg-night-soft px-3 py-2 text-[13px] text-night">
              Drafted from {sources.join(', ')}. Check it reads the way you'd say it.
            </p>
          )}
          <Field label="What got done" error={errors.done} hint="One line per item works best.">
            {(id) => (
              <Textarea
                id={id}
                ref={doneRef}
                rows={5}
                value={form.done}
                aria-invalid={!!errors.done}
                onChange={(e) => set('done', e.target.value)}
                placeholder={'- Finished the saved cards form\n- Reviewed two pull requests'}
              />
            )}
          </Field>
          <Field label="What's next">
            {(id) => <Textarea id={id} rows={3} value={form.next} onChange={(e) => set('next', e.target.value)} placeholder="- Polish loading states and get the PR reviewed" />}
          </Field>
          <Field label="Blockers" optional hint="Leave empty if nothing is in your way. Your manager can turn a blocker into a task.">
            {(id) => <Textarea id={id} rows={2} value={form.blockers} onChange={(e) => set('blockers', e.target.value)} placeholder="Waiting on access to the billing sandbox" />}
          </Field>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-[minmax(0,1fr)_140px]">
            <div className="flex flex-col gap-1.5">
              <p className="text-[13px] font-medium text-ink-2">
                How did today feel?
              </p>
              <Segmented<string>
                label="How did today feel?"
                value={String(form.mood)}
                onChange={(v) => set('mood', Number(v) as Mood)}
                items={MOODS.map((m) => ({ value: String(m), label: MOOD_LABEL[m] }))}
                className="w-full overflow-x-auto [&>button]:flex-1 [&>button]:justify-center"
              />
            </div>
            <Field label="Hours worked" error={errors.hours}>
              {(id) => (
                <Input
                  id={id}
                  type="number"
                  inputMode="decimal"
                  min={0}
                  max={24}
                  step={0.5}
                  value={form.hours}
                  aria-invalid={!!errors.hours}
                  onChange={(e) => set('hours', e.target.value)}
                  placeholder="7.5"
                  className="tnum"
                />
              )}
            </Field>
          </div>
          <div className="flex flex-col gap-1.5">
            <p className="text-[13px] font-medium text-ink-2">
              Linked team tasks <span className="font-normal text-ink-3">(optional)</span>
            </p>
            <TaskPicker tasks={tasks} meId={me.id} value={form.taskIds} onChange={(ids) => set('taskIds', ids)} />
          </div>
          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-line-soft pt-4">
            <Button type="submit">{existing ? 'Update report' : 'Submit report'}</Button>
          </div>
        </form>
      </Panel>

      <aside className="flex flex-col gap-6">
        <Panel className="px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-full bg-dawn-soft text-dawn-text">
              <Flame className="size-5" aria-hidden />
            </span>
            <div>
              <p className="text-[22px] font-semibold leading-none text-ink stretch-wide">
                {stats.streak} {stats.streak === 1 ? 'day' : 'days'}
              </p>
              <p className="mt-1 text-[13px] text-ink-3">Your current streak</p>
            </div>
          </div>
          <p className="tnum mt-3 text-[13px] text-ink-2">
            {stats.sent} of {stats.expected} reports sent in the last 30 days.
          </p>
        </Panel>
        <Panel>
          <PanelHeader title="Your recent reports" />
          {history.length === 0 ? (
            <p className="px-5 py-4 text-[13.5px] text-ink-3">Reports you send show up here, newest first.</p>
          ) : (
            <ul className="divide-y divide-line-soft">
              {history.map((r) => (
                <li key={r.id} className="px-5 py-3">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="text-[13.5px] font-medium text-ink">{fmtDate(parseDateKey(r.date), { weekday: 'short', month: 'short', day: 'numeric' })}</p>
                    <p className="text-[12.5px] text-ink-3">{MOOD_LABEL[r.mood]}</p>
                  </div>
                  <p className="mt-0.5 line-clamp-2 text-[13px] text-ink-3">{r.done}</p>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </aside>
    </div>
  )
}
