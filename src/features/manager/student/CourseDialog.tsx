import { useId, useState, type FormEvent } from 'react'
import { Plus, X } from 'lucide-react'
import { Button, Dialog, Field, IconButton, Input, Select, toast } from '@/components/ui'
import { useManager, type Course, type CourseMeeting } from '@/store/manager'
import { fmtClock, parseClock } from '@/lib/utils'
import { SERIES_NAMES, WEEKDAYS, seriesColor } from '../lib'
import { ConfirmInline } from '../components/ConfirmInline'

interface CourseDialogProps {
  open: boolean
  onClose: () => void
  course?: Course
}

export function CourseDialog(props: CourseDialogProps) {
  if (!props.open) return null
  return <CourseDialogBody {...props} />
}

interface MeetingDraft {
  key: string
  day: number
  start: string
  end: string
  room: string
}

const toDraft = (m: CourseMeeting, i: number): MeetingDraft => ({ key: `m${i}`, day: m.day, start: fmtClock(m.start), end: fmtClock(m.end), room: m.room })

function CourseDialogBody({ onClose, course }: CourseDialogProps) {
  const courses = useManager((s) => s.courses)
  const addCourse = useManager((s) => s.addCourse)
  const updateCourse = useManager((s) => s.updateCourse)
  const removeCourse = useManager((s) => s.removeCourse)
  const formId = useId()
  const [name, setName] = useState(course?.name ?? '')
  const [code, setCode] = useState(course?.code ?? '')
  const [instructor, setInstructor] = useState(course?.instructor ?? '')
  const [credits, setCredits] = useState(String(course?.credits ?? 3))
  const [color, setColor] = useState(course?.color ?? courses.length % SERIES_NAMES.length)
  const [grade, setGrade] = useState(course?.grade !== undefined ? String(course.grade) : '')
  const [meetings, setMeetings] = useState<MeetingDraft[]>(course?.meetings.map(toDraft) ?? [{ key: 'm0', day: 1, start: '09:00', end: '10:15', room: '' }])
  const [errors, setErrors] = useState<Record<string, string>>({})

  const patchMeeting = (key: string, patch: Partial<MeetingDraft>) => setMeetings((list) => list.map((m) => (m.key === key ? { ...m, ...patch } : m)))

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const next: Record<string, string> = {}
    if (!name.trim()) next.name = 'Enter the course name.'
    if (!code.trim()) next.code = 'Enter the course code, like CHEM 221.'
    const creditsNum = Number(credits)
    if (!Number.isFinite(creditsNum) || creditsNum < 0 || creditsNum > 12) next.credits = 'Use a number of credits between 0 and 12.'
    const gradeNum = grade.trim() === '' ? undefined : Number(grade)
    if (gradeNum !== undefined && (!Number.isFinite(gradeNum) || gradeNum < 0 || gradeNum > 100)) next.grade = 'Enter a grade from 0 to 100, or leave it empty.'
    meetings.forEach((m) => {
      if (parseClock(m.end) <= parseClock(m.start)) next[`m-${m.key}`] = 'End time must be after the start time.'
    })
    setErrors(next)
    if (Object.keys(next).length) return
    const data = {
      name: name.trim(),
      code: code.trim(),
      instructor: instructor.trim(),
      credits: creditsNum,
      color,
      grade: gradeNum,
      meetings: meetings.map((m) => ({ day: m.day, start: parseClock(m.start), end: parseClock(m.end), room: m.room.trim() })),
    }
    if (course) {
      updateCourse(course.id, data)
      toast('Course updated', { tone: 'success' })
    } else {
      addCourse(data)
      toast('Course added', { tone: 'success', description: 'Its class times are on your timetable now.' })
    }
    onClose()
  }

  return (
    <Dialog
      open
      onClose={onClose}
      title={course ? `Edit ${course.code}` : 'Add course'}
      size="lg"
      footer={
        <>
          {course && (
            <ConfirmInline
              label="Delete course"
              confirmLabel="Delete course and its work"
              onConfirm={() => {
                removeCourse(course.id)
                toast('Course deleted', { description: 'Its assignments and exams were removed too.' })
                onClose()
              }}
            />
          )}
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form={formId}>
            {course ? 'Save changes' : 'Add course'}
          </Button>
        </>
      }
    >
      <form id={formId} onSubmit={submit} className="flex flex-col gap-4" noValidate>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-[1fr_160px]">
          <Field label="Course name" error={errors.name}>
            {(id) => <Input id={id} value={name} onChange={(e) => setName(e.target.value)} aria-invalid={!!errors.name} placeholder="Organic Chemistry I" />}
          </Field>
          <Field label="Code" error={errors.code}>
            {(id) => <Input id={id} value={code} onChange={(e) => setCode(e.target.value)} aria-invalid={!!errors.code} placeholder="CHEM 221" />}
          </Field>
        </div>
        <Field label="Instructor" optional>
          {(id) => <Input id={id} value={instructor} onChange={(e) => setInstructor(e.target.value)} />}
        </Field>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Field label="Credits" error={errors.credits}>
            {(id) => <Input id={id} type="number" min={0} max={12} step={0.5} value={credits} onChange={(e) => setCredits(e.target.value)} aria-invalid={!!errors.credits} className="tnum" />}
          </Field>
          <Field label="Current grade (%)" optional error={errors.grade}>
            {(id) => <Input id={id} type="number" min={0} max={100} value={grade} onChange={(e) => setGrade(e.target.value)} aria-invalid={!!errors.grade} className="tnum" />}
          </Field>
          <Field label="Color">
            {(id) => (
              <div className="flex items-center gap-2">
                <span className="size-4 shrink-0 rounded-full" style={{ background: seriesColor(color) }} aria-hidden />
                <Select id={id} value={color} onChange={(e) => setColor(Number(e.target.value))} className="flex-1">
                  {SERIES_NAMES.map((n, i) => (
                    <option key={n} value={i}>
                      {n}
                    </option>
                  ))}
                </Select>
              </div>
            )}
          </Field>
        </div>

        <fieldset className="rounded-[var(--radius-control)] border border-line-soft p-4">
          <legend className="px-1 text-[13px] font-medium text-ink-2">Class times</legend>
          {meetings.length === 0 && <p className="text-[13px] text-ink-3">No class times yet. Add one so the course shows on your timetable.</p>}
          <ul className="flex flex-col gap-3">
            {meetings.map((m, i) => (
              <li key={m.key} className="grid grid-cols-2 items-end gap-2 sm:grid-cols-[1.1fr_0.9fr_0.9fr_1.3fr_auto]">
                <Field label="Day">
                  {(id) => (
                    <Select id={id} value={m.day} onChange={(e) => patchMeeting(m.key, { day: Number(e.target.value) })}>
                      {[1, 2, 3, 4, 5, 6, 0].map((d) => (
                        <option key={d} value={d}>
                          {WEEKDAYS[d]}
                        </option>
                      ))}
                    </Select>
                  )}
                </Field>
                <Field label="Starts">
                  {(id) => <Input id={id} type="time" value={m.start} onChange={(e) => patchMeeting(m.key, { start: e.target.value })} className="tnum" />}
                </Field>
                <Field label="Ends" error={errors[`m-${m.key}`]}>
                  {(id) => <Input id={id} type="time" value={m.end} onChange={(e) => patchMeeting(m.key, { end: e.target.value })} aria-invalid={!!errors[`m-${m.key}`]} className="tnum" />}
                </Field>
                <Field label="Room" optional>
                  {(id) => <Input id={id} value={m.room} onChange={(e) => patchMeeting(m.key, { room: e.target.value })} />}
                </Field>
                <IconButton label={`Remove class time ${i + 1}`} onClick={() => setMeetings((list) => list.filter((x) => x.key !== m.key))}>
                  <X className="size-4" />
                </IconButton>
              </li>
            ))}
          </ul>
          <Button
            variant="secondary"
            size="sm"
            className="mt-3"
            icon={<Plus className="size-4" aria-hidden />}
            onClick={() => setMeetings((list) => [...list, { key: `m${Date.now()}`, day: 1, start: '09:00', end: '10:15', room: '' }])}
          >
            Add class time
          </Button>
        </fieldset>
      </form>
    </Dialog>
  )
}
