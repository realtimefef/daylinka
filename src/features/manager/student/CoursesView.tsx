import { useState } from 'react'
import { BookMarked, Pencil, Plus } from 'lucide-react'
import { Button, EmptyState, IconButton, Panel, PanelHeader } from '@/components/ui'
import { BarChart, RingProgress } from '@/components/charts/Charts'
import { useManager, type Course } from '@/store/manager'
import { fmtMinutes, sum } from '@/lib/utils'
import { gpaOf, letterGrade, seriesColor } from '../lib'
import { TableWrap, Td, Th, rowClass } from '../components/Table'
import { CourseDialog } from './CourseDialog'
import { WhatIfCalculator } from './WhatIfCalculator'

export function CoursesView() {
  const courses = useManager((s) => s.courses)
  const [dialog, setDialog] = useState<{ course?: Course } | null>(null)

  const gpa = gpaOf(courses)
  const totalCredits = sum(courses.map((c) => c.credits))
  const gradedCredits = sum(courses.filter((c) => c.grade !== undefined).map((c) => c.credits))
  const hours = courses.map((c) => ({
    label: c.code,
    value: sum(c.meetings.map((m) => m.end - m.start)) / 60,
    color: seriesColor(c.color),
    detail: c.name,
  }))
  // Key resets the what-if sliders whenever saved grades change.
  const gradesKey = courses.map((c) => `${c.id}:${c.grade ?? ''}:${c.credits}`).join('|')

  const addButton = (
    <Button variant="secondary" size="sm" icon={<Plus className="size-4" aria-hidden />} onClick={() => setDialog({})}>
      Add course
    </Button>
  )

  if (courses.length === 0) {
    return (
      <>
        <EmptyState
          className="rounded-[var(--radius-panel)] border border-line bg-surface"
          icon={<BookMarked className="size-5" />}
          title="No courses yet"
          description="Add your courses with credits and grades to see your GPA and try what-if grades."
          action={
            <Button icon={<Plus className="size-4" aria-hidden />} onClick={() => setDialog({})}>
              Add course
            </Button>
          }
        />
        <CourseDialog open={!!dialog} onClose={() => setDialog(null)} course={dialog?.course} />
      </>
    )
  }

  return (
    <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="flex min-w-0 flex-col gap-5">
        <Panel>
          <PanelHeader title="Courses and grades" description={`${courses.length} courses, ${totalCredits} credits this term`} actions={addButton} />
          <TableWrap label="Courses and grades" minWidth={640}>
            <thead>
              <tr>
                <Th>Course</Th>
                <Th className="text-right">Credits</Th>
                <Th className="text-right">Grade</Th>
                <Th>Letter</Th>
                <Th className="text-right">Grade points</Th>
                <Th>
                  <span className="sr-only">Actions</span>
                </Th>
              </tr>
            </thead>
            <tbody>
              {courses.map((c) => {
                const letter = c.grade !== undefined ? letterGrade(c.grade) : null
                return (
                  <tr key={c.id} className={rowClass}>
                    <Td>
                      <div className="flex items-start gap-2.5">
                        <span className="mt-1.5 size-2.5 shrink-0 rounded-full" style={{ background: seriesColor(c.color) }} aria-hidden />
                        <div className="min-w-0">
                          <p className="font-medium text-ink">
                            {c.code} <span className="font-normal text-ink-2">{c.name}</span>
                          </p>
                          {c.instructor && <p className="text-[12.5px] text-ink-3">{c.instructor}</p>}
                        </div>
                      </div>
                    </Td>
                    <Td className="tnum text-right text-ink-2">{c.credits}</Td>
                    <Td className="tnum text-right font-medium text-ink">{c.grade !== undefined ? `${c.grade}%` : <span className="font-normal text-ink-3">No grade</span>}</Td>
                    <Td className="tnum">{letter?.letter ?? ''}</Td>
                    <Td className="tnum text-right text-ink-2">{letter ? letter.points.toFixed(1) : ''}</Td>
                    <Td className="text-right">
                      <IconButton label={`Edit ${c.code}`} size="icon-sm" onClick={() => setDialog({ course: c })}>
                        <Pencil className="size-4" />
                      </IconButton>
                    </Td>
                  </tr>
                )
              })}
            </tbody>
          </TableWrap>
        </Panel>

        <Panel>
          <PanelHeader title="Class hours per week" description={`${fmtMinutes(sum(hours.map((h) => h.value)) * 60)} in class each week`} />
          <div className="px-5 py-4">
            <BarChart data={hours} ariaLabel="Class hours per week by course" formatValue={(n) => `${Math.round(n * 10) / 10}h`} height={220} />
          </div>
        </Panel>
      </div>

      <Panel>
        <div className="flex items-center gap-4 border-b border-line-soft px-5 py-5">
          <RingProgress value={(gpa ?? 0) / 4} size={76} stroke={7} label={gpa === null ? 'No GPA yet' : `GPA ${gpa.toFixed(2)} of 4.0`}>
            <span className="tnum text-[11.5px] text-ink-3">of 4.0</span>
          </RingProgress>
          <div>
            <p className="text-[13px] text-ink-3">Term GPA</p>
            <p className="tnum text-[32px] font-semibold leading-none text-ink stretch-wide">{gpa === null ? 'None' : gpa.toFixed(2)}</p>
            <p className="tnum mt-1 text-[12.5px] text-ink-3">On a 4.0 scale, weighted by {gradedCredits} graded credits</p>
          </div>
        </div>
        <WhatIfCalculator key={gradesKey} courses={courses} currentGpa={gpa} />
      </Panel>

      <CourseDialog key={dialog?.course?.id ?? 'new'} open={!!dialog} onClose={() => setDialog(null)} course={dialog?.course} />
    </div>
  )
}
