import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Briefcase, GraduationCap, Home } from 'lucide-react'
import { PageHeader, Segmented, Tabs, type TabItem } from '@/components/ui'
import { useAuth, type Persona } from '@/store/auth'
import { useManager } from '@/store/manager'
import { daysFromToday } from './lib'
import { EXPIRY_WARNING_DAYS } from './personal/personalMeta'
import { TasksView } from './tasks/TasksView'
import { TaskDialog } from './tasks/TaskDialog'
import { TimetableView } from './student/TimetableView'
import { AssignmentsView } from './student/AssignmentsView'
import { ExamsView } from './student/ExamsView'
import { CoursesView } from './student/CoursesView'
import { ClientsView } from './business/ClientsView'
import { ProjectsView } from './business/ProjectsView'
import { InvoicesView } from './business/InvoicesView'
import { TeamView } from './business/TeamView'
import { BillsView } from './personal/BillsView'
import { DocumentsView } from './personal/DocumentsView'
import { DatesView } from './personal/DatesView'

export type ManagerView =
  | 'tasks'
  | 'timetable'
  | 'assignments'
  | 'exams'
  | 'courses'
  | 'clients'
  | 'projects'
  | 'invoices'
  | 'team'
  | 'bills'
  | 'documents'
  | 'dates'

const VIEWS: Record<Persona, { value: ManagerView; label: string }[]> = {
  student: [
    { value: 'tasks', label: 'Tasks' },
    { value: 'timetable', label: 'Timetable' },
    { value: 'assignments', label: 'Assignments' },
    { value: 'exams', label: 'Exams' },
    { value: 'courses', label: 'Courses and grades' },
  ],
  business: [
    { value: 'tasks', label: 'Tasks' },
    { value: 'clients', label: 'Clients' },
    { value: 'projects', label: 'Projects' },
    { value: 'invoices', label: 'Invoices' },
    { value: 'team', label: 'Team' },
  ],
  personal: [
    { value: 'tasks', label: 'Tasks' },
    { value: 'bills', label: 'Bills and subscriptions' },
    { value: 'documents', label: 'Documents' },
    { value: 'dates', label: 'Important dates' },
  ],
}

const DESCRIPTION: Record<Persona, string> = {
  student: 'Your classes, assignments, exams and grades, with the tasks that keep the term on track.',
  business: 'Clients, projects, invoices and your team, next to the tasks that move them forward.',
  personal: 'Bills, documents and the dates that matter, plus the tasks that keep home running.',
}

function ViewFor({ view, persona }: { view: ManagerView; persona: Persona }) {
  switch (view) {
    case 'timetable':
      return <TimetableView />
    case 'assignments':
      return <AssignmentsView />
    case 'exams':
      return <ExamsView />
    case 'courses':
      return <CoursesView />
    case 'clients':
      return <ClientsView />
    case 'projects':
      return <ProjectsView />
    case 'invoices':
      return <InvoicesView />
    case 'team':
      return <TeamView />
    case 'bills':
      return <BillsView />
    case 'documents':
      return <DocumentsView />
    case 'dates':
      return <DatesView />
    default:
      return <TasksView persona={persona} />
  }
}

export default function ManagerPage() {
  const persona = useAuth((s) => s.user?.persona ?? 'personal')
  const setPersona = useAuth((s) => s.setPersona)
  const tasks = useManager((s) => s.tasks)
  const assignments = useManager((s) => s.assignments)
  const invoices = useManager((s) => s.invoices)
  const bills = useManager((s) => s.bills)
  const documents = useManager((s) => s.documents)
  const [params, setParams] = useSearchParams()
  const [newTaskOpen, setNewTaskOpen] = useState(false)

  const requested = params.get('view')
  const views = VIEWS[persona]
  const view: ManagerView = views.find((v) => v.value === requested)?.value ?? 'tasks'

  // ?new=1 (command palette, "New" menu) opens the add-task dialog on the Tasks tab.
  useEffect(() => {
    if (params.get('new') !== '1') return
    setNewTaskOpen(true)
    const next = new URLSearchParams(params)
    next.delete('new')
    next.delete('view')
    setParams(next, { replace: true })
  }, [params, setParams])

  // Switching mode here also switches the sidebar's workspace mode, and starts on Tasks.
  const changePersona = (next: Persona) => {
    setPersona(next)
    const p = new URLSearchParams(params)
    p.delete('view')
    setParams(p, { replace: true })
  }

  const setView = (value: ManagerView) => {
    const next = new URLSearchParams(params)
    if (value === 'tasks') next.delete('view')
    else next.set('view', value)
    setParams(next, { replace: true })
  }

  const tabs = useMemo<TabItem<ManagerView>[]>(() => {
    const counts: Partial<Record<ManagerView, number>> = {
      tasks: tasks.filter((t) => t.persona === persona && t.status !== 'done').length,
      assignments: assignments.filter((a) => a.status === 'not-started' || a.status === 'in-progress').length,
      invoices: invoices.filter((i) => i.status === 'sent').length,
      bills: bills.filter((b) => !b.paid && daysFromToday(b.due) <= 7).length,
      documents: documents.filter((d) => d.expires && daysFromToday(d.expires) <= EXPIRY_WARNING_DAYS).length,
    }
    return views.map((v) => ({ value: v.value, label: v.label, count: counts[v.value] }))
  }, [views, tasks, assignments, invoices, bills, documents, persona])

  return (
    <>
      <PageHeader
        title="Manager"
        description={DESCRIPTION[persona]}
        actions={
          <Segmented<Persona>
            label="Workspace mode"
            value={persona}
            onChange={changePersona}
            items={[
              { value: 'student', label: <><GraduationCap className="size-4" aria-hidden />Student</> },
              { value: 'business', label: <><Briefcase className="size-4" aria-hidden />Business</> },
              { value: 'personal', label: <><Home className="size-4" aria-hidden />Personal</> },
            ]}
          />
        }
      >
        <Tabs<ManagerView> items={tabs} value={view} onChange={setView} />
      </PageHeader>

      <div role="tabpanel" aria-label={views.find((v) => v.value === view)?.label}>
        <ViewFor key={`${persona}-${view}`} view={view} persona={persona} />
      </div>

      <TaskDialog open={newTaskOpen} onClose={() => setNewTaskOpen(false)} persona={persona} />
    </>
  )
}
