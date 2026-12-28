import { useState } from 'react'
import { Plus } from 'lucide-react'
import { Button, Field, Input, Select, Textarea } from '@/components/ui'
import { STATUS_LABEL, useTeam } from '@/store/team'
import { MemberPicker } from '../components/MemberPicker'
import { fmtHours, workloadFor } from '../lib/workload'
import type { TaskDraft } from './draft'
import { LabelInput } from './LabelInput'
import { PRIORITY_META, PRIORITY_ORDER, STATUS_ORDER, allLabels } from './meta'

const NEW_PROJECT = '__new__'

export function TaskFields({ draft, onChange, error }: { draft: TaskDraft; onChange: (patch: Partial<TaskDraft>) => void; error?: string }) {
  const members = useTeam((s) => s.members)
  const tasks = useTeam((s) => s.tasks)
  const projects = useTeam((s) => s.projects)
  const addProject = useTeam((s) => s.addProject)
  const [newProject, setNewProject] = useState<string | null>(null)

  const createProject = () => {
    const name = (newProject ?? '').trim()
    if (!name) return
    addProject(name)
    onChange({ project: name })
    setNewProject(null)
  }

  const describe = (m: (typeof members)[number]) => {
    const w = workloadFor(m, tasks)
    return `${m.title}, ${fmtHours(w.hours)} of ${m.capacityHours} h this week`
  }

  return (
    <div className="flex flex-col gap-4">
      <Field label="Title" error={error || undefined}>
        {(id) => (
          <Input
            id={id}
            data-autofocus
            value={draft.title}
            onChange={(e) => onChange({ title: e.target.value })}
            placeholder="What needs to be done"
            aria-invalid={!!error}
          />
        )}
      </Field>
      <Field label="Description" optional>
        {(id) => <Textarea id={id} rows={3} value={draft.description} onChange={(e) => onChange({ description: e.target.value })} placeholder="Context, links and what done looks like" />}
      </Field>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Assignee">
          {(id) => <MemberPicker id={id} members={members} value={draft.assigneeId} onChange={(assigneeId) => onChange({ assigneeId })} describe={describe} />}
        </Field>
        <Field label="Reporter">
          {(id) => (
            <Select id={id} value={draft.reporterId} onChange={(e) => onChange({ reporterId: e.target.value })}>
              {!members.some((m) => m.id === draft.reporterId) && <option value={draft.reporterId}>You</option>}
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field label="Status">
          {(id) => (
            <Select id={id} value={draft.status} onChange={(e) => onChange({ status: e.target.value as TaskDraft['status'] })}>
              {STATUS_ORDER.map((s) => (
                <option key={s} value={s}>
                  {STATUS_LABEL[s]}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field label="Priority">
          {(id) => (
            <Select id={id} value={draft.priority} onChange={(e) => onChange({ priority: e.target.value as TaskDraft['priority'] })}>
              {PRIORITY_ORDER.map((p) => (
                <option key={p} value={p}>
                  {PRIORITY_META[p].label}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field label="Due date" optional>
          {(id) => <Input id={id} type="date" value={draft.due} onChange={(e) => onChange({ due: e.target.value })} />}
        </Field>
        <Field label="Estimate in hours" optional>
          {(id) => <Input id={id} type="number" inputMode="decimal" min={0} step={0.5} value={draft.estimate} onChange={(e) => onChange({ estimate: e.target.value })} placeholder="2" className="tnum" />}
        </Field>
      </div>

      <Field label="Project" optional>
        {(id) =>
          newProject === null ? (
            <Select
              id={id}
              value={draft.project}
              onChange={(e) => (e.target.value === NEW_PROJECT ? setNewProject('') : onChange({ project: e.target.value }))}
            >
              <option value="">No project</option>
              {projects.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
              <option value={NEW_PROJECT}>New project…</option>
            </Select>
          ) : (
            <div className="flex flex-wrap gap-2">
              <Input
                id={id}
                autoFocus
                className="min-w-[12rem] flex-1"
                value={newProject}
                onChange={(e) => setNewProject(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    createProject()
                  }
                  if (e.key === 'Escape') {
                    e.stopPropagation()
                    setNewProject(null)
                  }
                }}
                placeholder="Project name"
              />
              <Button variant="secondary" icon={<Plus className="size-4" />} onClick={createProject} disabled={!newProject.trim()}>
                Add project
              </Button>
              <Button variant="ghost" onClick={() => setNewProject(null)}>
                Cancel
              </Button>
            </div>
          )
        }
      </Field>

      <Field label="Labels" optional hint="Press Enter or comma after each label.">
        {(id) => <LabelInput id={id} value={draft.labels} onChange={(labels) => onChange({ labels })} suggestions={allLabels(tasks)} />}
      </Field>
    </div>
  )
}
