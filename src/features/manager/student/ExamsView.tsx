import { useState } from 'react'
import { BookOpen, GraduationCap, MapPin, Pencil, Plus } from 'lucide-react'
import { Badge, Button, EmptyState, IconButton, Panel, PanelHeader } from '@/components/ui'
import { useManager, type Exam } from '@/store/manager'
import { useNow } from '@/lib/hooks'
import { cn, fmtDate } from '@/lib/utils'
import { daysFromToday, fmtTime, plural } from '../lib'
import { CourseTag } from './studentMeta'
import { ExamDialog } from './ExamDialog'

function Countdown({ days }: { days: number }) {
  if (days <= 1) {
    return <span className="stretch-cond text-[22px] font-semibold leading-none text-ink">{days === 0 ? 'Today' : 'Tomorrow'}</span>
  }
  return (
    <>
      <span className="tnum stretch-cond text-[34px] font-semibold leading-none text-ink">{days}</span>
      <span className="text-[12.5px] text-ink-3">days</span>
    </>
  )
}

export function ExamsView() {
  const exams = useManager((s) => s.exams)
  const courses = useManager((s) => s.courses)
  const now = useNow(60_000)
  const [dialog, setDialog] = useState<{ exam?: Exam } | null>(null)
  const courseById = new Map(courses.map((c) => [c.id, c]))

  // An exam stays "upcoming" until three hours after it starts.
  const cutoff = now.getTime() - 3 * 3600000
  const upcoming = exams.filter((e) => new Date(e.date).getTime() >= cutoff).sort((a, b) => a.date.localeCompare(b.date))
  const past = exams.filter((e) => new Date(e.date).getTime() < cutoff).sort((a, b) => b.date.localeCompare(a.date))
  const within14 = upcoming.filter((e) => daysFromToday(e.date, now) <= 14).length

  const add = (
    <Button icon={<Plus className="size-4" aria-hidden />} onClick={() => setDialog({})} disabled={courses.length === 0}>
      Add exam
    </Button>
  )

  return (
    <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_280px]">
      <Panel>
        <PanelHeader
          title="Upcoming exams"
          description={upcoming.length ? `${plural(within14, 'exam')} in the next two weeks` : undefined}
          actions={add}
        />
        {upcoming.length === 0 ? (
          <EmptyState
            icon={<GraduationCap className="size-5" />}
            title="No exams scheduled"
            description="Add an exam with its date and topics to get a countdown and a study list."
          />
        ) : (
          <ol className="divide-y divide-line-soft">
            {upcoming.map((exam, index) => {
              const days = daysFromToday(exam.date, now)
              const isToday = days === 0
              return (
                <li key={exam.id} className={cn('flex gap-4 px-5 py-4 sm:gap-6', isToday && 'bg-dawn-soft/50')}>
                  <div className="flex w-16 shrink-0 flex-col items-start gap-1 sm:w-20">
                    <Countdown days={days} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="heading text-[15.5px] text-ink">{exam.title}</h3>
                      {isToday && (
                        <Badge tone="dawn">
                          <span className="size-1.5 rounded-full bg-dawn" aria-hidden />
                          Today
                        </Badge>
                      )}
                      {index === 0 && !isToday && <Badge tone="night">Next up</Badge>}
                    </div>
                    <CourseTag course={courseById.get(exam.courseId)} full />
                    <p className="tnum mt-1.5 text-[13px] text-ink-2">
                      {fmtDate(exam.date, { weekday: 'long', month: 'long', day: 'numeric' })} at {fmtTime(exam.date)}
                    </p>
                    {exam.location && (
                      <p className="mt-0.5 flex items-center gap-1.5 text-[13px] text-ink-2">
                        <MapPin className="size-3.5 text-ink-3" aria-hidden />
                        {exam.location}
                      </p>
                    )}
                    {exam.topics && (
                      <p className="mt-2 flex gap-1.5 text-[13px] text-ink-3">
                        <BookOpen className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                        <span>
                          <span className="sr-only">Topics: </span>
                          {exam.topics}
                        </span>
                      </p>
                    )}
                  </div>
                  <IconButton label={`Edit ${exam.title}`} size="icon-sm" onClick={() => setDialog({ exam })}>
                    <Pencil className="size-4" />
                  </IconButton>
                </li>
              )
            })}
          </ol>
        )}
      </Panel>

      <Panel>
        <PanelHeader title="Past exams" />
        {past.length === 0 ? (
          <p className="px-5 py-4 text-[13.5px] text-ink-3">Exams you’ve taken show up here.</p>
        ) : (
          <ul className="divide-y divide-line-soft">
            {past.map((exam) => (
              <li key={exam.id} className="flex items-center gap-3 px-5 py-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13.5px] font-medium text-ink">{exam.title}</p>
                  <CourseTag course={courseById.get(exam.courseId)} />
                </div>
                <span className="tnum shrink-0 text-[12.5px] text-ink-3">{fmtDate(exam.date)}</span>
                <IconButton label={`Edit ${exam.title}`} size="icon-sm" onClick={() => setDialog({ exam })}>
                  <Pencil className="size-4" />
                </IconButton>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <ExamDialog key={dialog?.exam?.id ?? 'new'} open={!!dialog} onClose={() => setDialog(null)} exam={dialog?.exam} />
    </div>
  )
}
