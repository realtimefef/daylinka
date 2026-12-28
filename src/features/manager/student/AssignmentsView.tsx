import { useState } from 'react'
import { ClipboardList, Pencil, Plus, Send } from 'lucide-react'
import { Button, EmptyState, IconButton, Panel, Segmented, Select, toast } from '@/components/ui'
import { useManager, type Assignment } from '@/store/manager'
import { useNow } from '@/lib/hooks'
import { fmtDate } from '@/lib/utils'
import { deadlineInfo, fmtTime } from '../lib'
import { DueFlag } from '../components/DueFlag'
import { StatStrip, Toolbar } from '../components/Toolbar'
import { TableWrap, Td, Th, rowClass } from '../components/Table'
import { AssignmentDialog } from './AssignmentDialog'
import { AssignmentStatusBadge, CourseTag } from './studentMeta'

type Filter = 'open' | 'done' | 'all'

const isOpen = (a: Assignment) => a.status === 'not-started' || a.status === 'in-progress'

export function AssignmentsView() {
  const assignments = useManager((s) => s.assignments)
  const courses = useManager((s) => s.courses)
  const updateAssignment = useManager((s) => s.updateAssignment)
  const now = useNow(60_000)
  const [filter, setFilter] = useState<Filter>('open')
  const [courseFilter, setCourseFilter] = useState('all')
  const [dialog, setDialog] = useState<{ assignment?: Assignment } | null>(null)

  const courseById = new Map(courses.map((c) => [c.id, c]))
  const weekAhead = now.getTime() + 7 * 86400000
  const open = assignments.filter(isOpen)
  const overdue = open.filter((a) => new Date(a.due).getTime() < now.getTime())
  const dueThisWeek = open.filter((a) => {
    const t = new Date(a.due).getTime()
    return t >= now.getTime() && t <= weekAhead
  })
  const graded = assignments.filter((a) => a.status === 'graded' && a.score !== undefined)
  const gradedWeight = graded.reduce((acc, a) => acc + a.weight, 0)
  const avg = gradedWeight ? graded.reduce((acc, a) => acc + a.score! * a.weight, 0) / gradedWeight : null

  const rows = assignments
    .filter((a) => (filter === 'all' ? true : filter === 'open' ? isOpen(a) : !isOpen(a)))
    .filter((a) => courseFilter === 'all' || a.courseId === courseFilter)
    .sort((a, b) => (filter === 'done' ? b.due.localeCompare(a.due) : a.due.localeCompare(b.due)))

  const markSubmitted = (a: Assignment) => {
    updateAssignment(a.id, { status: 'submitted' })
    toast('Marked as submitted', { tone: 'success', description: a.title })
  }

  return (
    <div>
      <StatStrip
        items={[
          { label: 'Due in the next 7 days', value: dueThisWeek.length },
          { label: 'Overdue', value: <span className={overdue.length ? 'text-critical-text' : undefined}>{overdue.length}</span>, sub: overdue.length ? 'Submit or update these first' : 'You’re all caught up' },
          { label: 'Submitted or graded', value: assignments.length - open.length, sub: `of ${assignments.length} this term` },
          { label: 'Weighted average score', value: avg === null ? 'No scores yet' : `${avg.toFixed(1)}%` },
        ]}
      />

      <Toolbar
        actions={
          <Button icon={<Plus className="size-4" aria-hidden />} onClick={() => setDialog({})} disabled={courses.length === 0} title={courses.length === 0 ? 'Add a course first' : undefined}>
            Add assignment
          </Button>
        }
      >
        <Segmented<Filter>
          label="Show assignments"
          value={filter}
          onChange={setFilter}
          items={[
            { value: 'open', label: 'To do', count: open.length },
            { value: 'done', label: 'Submitted' },
            { value: 'all', label: 'All' },
          ]}
        />
        <Select aria-label="Filter by course" value={courseFilter} onChange={(e) => setCourseFilter(e.target.value)} className="w-48">
          <option value="all">All courses</option>
          {courses.map((c) => (
            <option key={c.id} value={c.id}>
              {c.code}
            </option>
          ))}
        </Select>
      </Toolbar>

      <Panel>
        {rows.length === 0 ? (
          <EmptyState
            icon={<ClipboardList className="size-5" />}
            title={filter === 'open' ? 'Nothing due right now' : 'No assignments here'}
            description={courses.length === 0 ? 'Add a course in Courses and grades, then add its assignments here.' : 'Add an assignment with its due date and weight to start the countdown.'}
          />
        ) : (
          <TableWrap label="Assignments" minWidth={820}>
            <thead>
              <tr>
                <Th>Assignment</Th>
                <Th>Due</Th>
                <Th>Status</Th>
                <Th className="text-right">Weight</Th>
                <Th className="text-right">Score</Th>
                <Th>
                  <span className="sr-only">Actions</span>
                </Th>
              </tr>
            </thead>
            <tbody>
              {rows.map((a) => {
                const info = deadlineInfo(a.due, now)
                return (
                  <tr key={a.id} className={rowClass}>
                    <Td>
                      <p className="font-medium text-ink">{a.title}</p>
                      <CourseTag course={courseById.get(a.courseId)} />
                    </Td>
                    <Td>
                      <p className="tnum text-[13px] text-ink-2">
                        {fmtDate(a.due, { weekday: 'short', month: 'short', day: 'numeric' })}, {fmtTime(a.due)}
                      </p>
                      {isOpen(a) && <DueFlag tone={info.tone} text={info.text} />}
                    </Td>
                    <Td>
                      <AssignmentStatusBadge status={a.status} />
                    </Td>
                    <Td className="tnum text-right text-ink-2">{a.weight}%</Td>
                    <Td className="tnum text-right">{a.score !== undefined ? <span className="font-medium text-ink">{a.score}%</span> : <span className="text-ink-3">Not graded</span>}</Td>
                    <Td>
                      <div className="flex items-center justify-end gap-1">
                        {isOpen(a) && (
                          <Button variant="secondary" size="sm" icon={<Send className="size-3.5" aria-hidden />} onClick={() => markSubmitted(a)}>
                            Mark submitted
                          </Button>
                        )}
                        <IconButton label={`Edit ${a.title}`} size="icon-sm" onClick={() => setDialog({ assignment: a })}>
                          <Pencil className="size-4" />
                        </IconButton>
                      </div>
                    </Td>
                  </tr>
                )
              })}
            </tbody>
          </TableWrap>
        )}
      </Panel>

      <AssignmentDialog key={dialog?.assignment?.id ?? 'new'} open={!!dialog} onClose={() => setDialog(null)} assignment={dialog?.assignment} />
    </div>
  )
}
