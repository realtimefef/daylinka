import { useId, useState, type FormEvent } from 'react'
import { Button, Dialog, Field, Input, Select, Textarea, toast } from '@/components/ui'
import { useManager, type Exam } from '@/store/manager'
import { addDays, dateKey } from '@/lib/utils'
import { inputsToIso, isoToInputs } from '../lib'
import { ConfirmInline } from '../components/ConfirmInline'

interface ExamDialogProps {
  open: boolean
  onClose: () => void
  exam?: Exam
}

export function ExamDialog(props: ExamDialogProps) {
  if (!props.open) return null
  return <ExamDialogBody {...props} />
}

function ExamDialogBody({ onClose, exam }: ExamDialogProps) {
  const courses = useManager((s) => s.courses)
  const addExam = useManager((s) => s.addExam)
  const updateExam = useManager((s) => s.updateExam)
  const removeExam = useManager((s) => s.removeExam)
  const formId = useId()
  const initial = exam ? isoToInputs(exam.date) : { date: dateKey(addDays(new Date(), 14)), time: '09:00' }
  const [title, setTitle] = useState(exam?.title ?? '')
  const [courseId, setCourseId] = useState(exam?.courseId ?? courses[0]?.id ?? '')
  const [date, setDate] = useState(initial.date)
  const [time, setTime] = useState(initial.time)
  const [location, setLocation] = useState(exam?.location ?? '')
  const [topics, setTopics] = useState(exam?.topics ?? '')
  const [errors, setErrors] = useState<Record<string, string>>({})

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const next: Record<string, string> = {}
    if (!title.trim()) next.title = 'Enter a title, like “Midterm 2”.'
    if (!courseId) next.course = 'Add a course first, then schedule its exams.'
    if (!date) next.date = 'Pick the exam date.'
    setErrors(next)
    if (Object.keys(next).length) return
    const data = { title: title.trim(), courseId, date: inputsToIso(date, time || '09:00'), location: location.trim(), topics: topics.trim() || undefined }
    if (exam) {
      updateExam(exam.id, data)
      toast('Exam updated', { tone: 'success' })
    } else {
      addExam(data)
      toast('Exam added', { tone: 'success' })
    }
    onClose()
  }

  return (
    <Dialog
      open
      onClose={onClose}
      title={exam ? 'Edit exam' : 'Add exam'}
      footer={
        <>
          {exam && (
            <ConfirmInline
              label="Delete"
              confirmLabel="Delete exam"
              onConfirm={() => {
                removeExam(exam.id)
                toast('Exam deleted')
                onClose()
              }}
            />
          )}
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form={formId}>
            {exam ? 'Save changes' : 'Add exam'}
          </Button>
        </>
      }
    >
      <form id={formId} onSubmit={submit} className="flex flex-col gap-4" noValidate>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Date" error={errors.date}>
            {(id) => <Input id={id} type="date" value={date} onChange={(e) => setDate(e.target.value)} aria-invalid={!!errors.date} className="tnum" />}
          </Field>
          <Field label="Start time">
            {(id) => <Input id={id} type="time" value={time} onChange={(e) => setTime(e.target.value)} className="tnum" />}
          </Field>
        </div>
        <Field label="Location" optional>
          {(id) => <Input id={id} value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Building and room" />}
        </Field>
        <Field label="Topics" optional>
          {(id) => <Textarea id={id} value={topics} onChange={(e) => setTopics(e.target.value)} rows={3} placeholder="Chapters, problem types, anything to review" />}
        </Field>
      </form>
    </Dialog>
  )
}
