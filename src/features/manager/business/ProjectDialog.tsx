import { useId, useState, type FormEvent } from 'react'
import { Button, Checkbox, Dialog, Field, Input, Select, toast } from '@/components/ui'
import { useManager, type Project, type ProjectStatus } from '@/store/manager'
import { useTeam } from '@/store/team'
import { addDays, dateKey } from '@/lib/utils'
import { ConfirmInline } from '../components/ConfirmInline'
import { PROJECT_STATUS } from './businessMeta'

interface ProjectDialogProps {
  open: boolean
  onClose: () => void
  project?: Project
}

export function ProjectDialog(props: ProjectDialogProps) {
  if (!props.open) return null
  return <ProjectDialogBody {...props} />
}

function ProjectDialogBody({ onClose, project }: ProjectDialogProps) {
  const clients = useManager((s) => s.clients)
  const members = useTeam((s) => s.members)
  const addProject = useManager((s) => s.addProject)
  const updateProject = useManager((s) => s.updateProject)
  const removeProject = useManager((s) => s.removeProject)
  const formId = useId()
  const [name, setName] = useState(project?.name ?? '')
  const [clientId, setClientId] = useState(project?.clientId ?? '')
  const [status, setStatus] = useState<ProjectStatus>(project?.status ?? 'planning')
  const [budget, setBudget] = useState(project ? String(project.budget) : '')
  const [spent, setSpent] = useState(project ? String(project.spent) : '0')
  const [due, setDue] = useState(project?.due ?? dateKey(addDays(new Date(), 30)))
  const [progress, setProgress] = useState(project?.progress ?? 0)
  const [team, setTeam] = useState<string[]>(project?.team ?? [])
  const [errors, setErrors] = useState<Record<string, string>>({})

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const next: Record<string, string> = {}
    if (!name.trim()) next.name = 'Enter a project name.'
    const budgetNum = Number(budget)
    const spentNum = Number(spent || 0)
    if (!budget.trim() || !Number.isFinite(budgetNum) || budgetNum <= 0) next.budget = 'Enter a budget above zero.'
    if (!Number.isFinite(spentNum) || spentNum < 0) next.spent = 'Enter what’s been spent so far, or 0.'
    if (!due) next.due = 'Pick a due date.'
    setErrors(next)
    if (Object.keys(next).length) return
    const data = { name: name.trim(), clientId: clientId || undefined, status, budget: budgetNum, spent: spentNum, due, progress: status === 'done' ? 100 : progress, team }
    if (project) {
      updateProject(project.id, data)
      toast('Project updated', { tone: 'success' })
    } else {
      addProject(data)
      toast('Project created', { tone: 'success' })
    }
    onClose()
  }

  return (
    <Dialog
      open
      onClose={onClose}
      title={project ? 'Edit project' : 'New project'}
      size="lg"
      footer={
        <>
          {project && (
            <ConfirmInline
              label="Delete"
              confirmLabel="Delete project"
              onConfirm={() => {
                removeProject(project.id)
                toast('Project deleted')
                onClose()
              }}
            />
          )}
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form={formId}>
            {project ? 'Save changes' : 'Create project'}
          </Button>
        </>
      }
    >
      <form id={formId} onSubmit={submit} className="flex flex-col gap-4" noValidate>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Project name" error={errors.name}>
            {(id) => <Input id={id} value={name} onChange={(e) => setName(e.target.value)} aria-invalid={!!errors.name} />}
          </Field>
          <Field label="Client" optional>
            {(id) => (
              <Select id={id} value={clientId} onChange={(e) => setClientId(e.target.value)}>
                <option value="">Internal project</option>
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </Select>
            )}
          </Field>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
          <Field label="Status">
            {(id) => (
              <Select id={id} value={status} onChange={(e) => setStatus(e.target.value as ProjectStatus)}>
                {(Object.keys(PROJECT_STATUS) as ProjectStatus[]).map((s) => (
                  <option key={s} value={s}>
                    {PROJECT_STATUS[s].label}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <Field label="Budget (USD)" error={errors.budget}>
            {(id) => <Input id={id} type="number" min={0} step={100} value={budget} onChange={(e) => setBudget(e.target.value)} aria-invalid={!!errors.budget} className="tnum" />}
          </Field>
          <Field label="Spent (USD)" error={errors.spent}>
            {(id) => <Input id={id} type="number" min={0} step={100} value={spent} onChange={(e) => setSpent(e.target.value)} aria-invalid={!!errors.spent} className="tnum" />}
          </Field>
          <Field label="Due date" error={errors.due}>
            {(id) => <Input id={id} type="date" value={due} onChange={(e) => setDue(e.target.value)} aria-invalid={!!errors.due} className="tnum" />}
          </Field>
        </div>
        <Field label={`Progress: ${status === 'done' ? 100 : progress}%`}>
          {(id) => (
            <input
              id={id}
              type="range"
              min={0}
              max={100}
              step={5}
              value={status === 'done' ? 100 : progress}
              disabled={status === 'done'}
              onChange={(e) => setProgress(Number(e.target.value))}
              className="h-1.5 w-full cursor-pointer accent-[var(--color-night)] disabled:cursor-not-allowed"
            />
          )}
        </Field>
        <fieldset>
          <legend className="mb-2 text-[13px] font-medium text-ink-2">Team</legend>
          {members.length === 0 ? (
            <p className="text-[13px] text-ink-3">Invite people on the People page to assign them here.</p>
          ) : (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {members.map((m) => (
                <Checkbox
                  key={m.id}
                  checked={team.includes(m.id)}
                  onChange={(on) => setTeam((t) => (on ? [...t, m.id] : t.filter((x) => x !== m.id)))}
                  label={
                    <span>
                      {m.name} <span className="text-ink-3">{m.title}</span>
                    </span>
                  }
                />
              ))}
            </div>
          )}
        </fieldset>
      </form>
    </Dialog>
  )
}
