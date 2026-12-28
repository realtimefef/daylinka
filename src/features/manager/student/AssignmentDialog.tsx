import { useId, useState, type FormEvent } from 'react'
import { Button, Dialog, Field, Input, Select, toast } from '@/components/ui'
import { useManager, type Assignment, type AssignmentStatus } from '@/store/manager'
import { addDays, dateKey } from '@/lib/utils'
import { inputsToIso, isoToInputs } from '../lib'
import { ConfirmInline } from '../components/ConfirmInline'
import { ASSIGNMENT_STATUS } from './studentMeta'

interface AssignmentDialogProps {
  open: boolean
  onClose: () => void
  assignment?: Assignment
}

export function AssignmentDialog(props: AssignmentDialogProps) {
  if (!props.open) return null
  return <AssignmentDialogBody {...props} />
}

function AssignmentDialogBody({ onClose, assignment }: AssignmentDialogProps) {
  const courses = useManager((s) => s.courses)
  const addAssignment = useManager((s) => s.addAssignment)
  const updateAssignment = useManager((s) => s.updateAssignment)
  const removeAssignment = useManager((s) => s.removeAssignment)
  const formId = useId()
  const initial = assignment ? isoToInputs(assignment.due) : { date: dateKey(addDays(new Date(), 7)), time: '23:59' }
  const [title, setTitle] = useState(assignment?.title ?? '')
  const [courseId, setCourseId] = useState(assignment?.courseId ?? courses[0]?.id ?? '')
  const [date, setDate] = useState(initial.date)
  const [time, setTime] = useState(initial.time)
  const [status, setStatus] = useState<AssignmentStatus>(assignment?.status ?? 'not-started')
  const [weight, setWeight] = useState(String(assignment?.weight ?? 5))
  const [score, setScore] = useState(assignment?.score !== undefined ? String(assignment.score) : '')
  const [errors, setErrors] = useState<Record<string, string>>({})

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const next: Record<string, string> = {}
    if (!title.trim()) next.title = 'Enter a title, like “Problem set 7”.'
    if (!courseId) next.course = 'Add a course first, then attach the assignment to it.'
    if (!date) next.date = 'Pick the due date.'
    const weightNum = Number(weight)
    if (!Number.isFinite(weightNum) || weightNum < 0 || weightNum > 100) next.weight = 'Use a weight from 0 to 100 percent.'
    const scoreNum = score.trim() === '' ? undefined : Number(score)
    if (scoreNum !== undefined && (!Number.isFinite(scoreNum) || scoreNum < 0 || scoreNum > 100)) next.score = 'Enter a score from 0 to 100, or leave it empty.'
    setErrors(next)
    if (Object.keys(next).length) return
    const data = { title: title.trim(), courseId, due: inputsToIso(date, time), status: scoreNum !== undefined ? 'graded' as const : status, weight: weightNum, score: scoreNum }
    if (assignment) {
      updateAssignment(assignment.id, data)
      toast('Assignment updated', { tone: 'success' })
    } else {
      addAssignment(data)
      toast('Assignment added', { tone: 'success' })
    }
    onClose()
  }

  return (
    <Dialog
      open
      onClose={onClose}
      title={assignment ? 'Edit assignment' : 'Add assignment'}
      footer={
        <>
          {assignment && (
            <ConfirmInline
              label="Delete"
              confirmLabel="Delete assignment"
              onConfirm={() => {
                removeAssignment(assignment.id)
                toast('Assignment deleted')
                onClose()
              }}
            />
          )}
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form={formId}>
            {assignment ? 'Save changes' : 'Add assignment'}
          </Button>
        </>
      }
    >
      <form id={formId} onSubmit={submit} className="flex flex-col gap-4" noValidate>
        <Field label="Title" error={errors.title}>
          {(id) => <Input id={id} value={title} onChange={(e) => setTitle(e.target.value)} aria-invalid={!!errors.title} />}
        </Field>
        <Field label="Course" error={errors.course}>
          {(id) => (
            <Select id={id} value={courseId} onChange={(e) => setCourseId(e.target.value)} aria-invalid={!!errors.course}>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.code} {c.name}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Due date" error={errors.date}>
            {(id) => <Input id={id} type="date" value={date} onChange={(e) => setDate(e.target.value)} aria-invalid={!!errors.date} className="tnum" />}
          </Field>
          <Field label="Due time">
            {(id) => <Input id={id} type="time" value={time} onChange={(e) => setTime(e.target.value)} className="tnum" />}
          </Field>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Field label="Status">
            {(id) => (
              <Select id={id} value={status} onChange={(e) => setStatus(e.target.value as AssignmentStatus)}>
                {(Object.keys(ASSIGNMENT_STATUS) as AssignmentStatus[]).map((s) => (
                  <option key={s} value={s}>
                    {ASSIGNMENT_STATUS[s].label}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <Field label="Weight (%)" error={errors.weight}>
            {(id) => <Input id={id} type="number" min={0} max={100} value={weight} onChange={(e) => setWeight(e.target.value)} aria-invalid={!!errors.weight} className="tnum" />}
          </Field>
          <Field label="Score (%)" optional error={errors.score}>
            {(id) => <Input id={id} type="number" min={0} max={100} value={score} onChange={(e) => setScore(e.target.value)} aria-invalid={!!errors.score} className="tnum" />}
          </Field>
        </div>
      </form>
    </Dialog>
  )
}
