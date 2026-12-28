import { useManager, type TaskPriority } from '@/store/manager'
import { useTeam, type TeamTaskPriority } from '@/store/team'
import { dayLabel, matchName, normalize, resolveDate } from '../parse'
import { meMember, persona } from '../workspace'
import { DATE_HINT, fail, quoted, schema, str, type ActionDef } from './types'

const TASK_PRIORITIES: TaskPriority[] = ['low', 'medium', 'high']
const TEAM_PRIORITIES: TeamTaskPriority[] = ['low', 'medium', 'high', 'urgent']

const createTask: ActionDef = {
  name: 'create_task',
  description: "Add a task to the person's own task list in the Manager (current workspace mode).",
  input_schema: schema(
    {
      title: { type: 'string', description: 'What needs doing, e.g. "Pay rent".' },
      due: { type: 'string', description: `Due date. ${DATE_HINT}` },
      priority: { type: 'string', enum: TASK_PRIORITIES, description: 'Defaults to medium.' },
      notes: { type: 'string', description: 'Optional details.' },
    },
    ['title'],
  ),
  run: (input, { now }) => {
    const title = str(input, 'title')
    if (!title) return fail('A task needs a title.')
    const due = resolveDate(str(input, 'due'), now) ?? undefined
    const raw = str(input, 'priority') as TaskPriority | undefined
    const priority: TaskPriority = raw && TASK_PRIORITIES.includes(raw) ? raw : 'medium'
    const task = useManager.getState().addTask({
      title,
      notes: str(input, 'notes'),
      status: 'todo',
      priority,
      due,
      persona: persona(),
      tags: [],
      subtasks: [],
    })
    const dueText = due ? ` due ${dayLabel(due, now)}` : ''
    return {
      ok: true,
      result: `Created task ${quoted(title)}${dueText}.`,
      chip: { label: `Created task ${quoted(title)}${dueText}`, link: '/app/manager' },
      undo: () => useManager.getState().removeTask(task.id),
    }
  },
}

const createTeamTask: ActionDef = {
  name: 'create_team_task',
  description: 'Create a team task and assign it to a teammate by name.',
  input_schema: schema(
    {
      title: { type: 'string', description: 'Task title, e.g. "Release notes for 4.2".' },
      assignee: { type: 'string', description: 'Teammate name as listed in the snapshot, or "me".' },
      due: { type: 'string', description: `Due date. ${DATE_HINT}` },
      priority: { type: 'string', enum: TEAM_PRIORITIES, description: 'Defaults to medium.' },
      project: { type: 'string', description: 'Optional project name.' },
    },
    ['title', 'assignee'],
  ),
  run: (input, { now }) => {
    const title = str(input, 'title')
    const who = str(input, 'assignee')
    if (!title) return fail('A team task needs a title.')
    if (!who) return fail('Say who the task is for.')
    const me = meMember()
    const team = useTeam.getState()
    const isMe = ['me', 'myself', normalize(me.name)].includes(normalize(who))
    const { match, candidates } = isMe ? { match: me, candidates: [me] } : matchName(who, team.members, me.id)
    if (!match) {
      return fail(
        candidates.length > 1
          ? `More than one teammate matches "${who}": ${candidates.map((c) => c.name).join(', ')}. Which one?`
          : `No teammate named "${who}" in the directory.`,
      )
    }
    const due = resolveDate(str(input, 'due'), now) ?? undefined
    const raw = str(input, 'priority') as TeamTaskPriority | undefined
    const projectInput = str(input, 'project')
    const project = projectInput ? team.projects.find((p) => normalize(p) === normalize(projectInput)) ?? projectInput : undefined
    const task = team.addTask({
      title,
      assigneeId: match.id,
      reporterId: me.id,
      status: 'todo',
      priority: raw && TEAM_PRIORITIES.includes(raw) ? raw : 'medium',
      due,
      project,
      labels: [],
    })
    const dueText = due ? `, due ${dayLabel(due, now)}` : ''
    const whom = match.id === me.id ? 'you' : match.name
    return {
      ok: true,
      result: `Created ${task.key} ${quoted(title)} and assigned it to ${whom}${dueText}.`,
      chip: { label: `Assigned ${quoted(title)} to ${whom}${dueText}`, link: '/app/tasks' },
      undo: () => useTeam.getState().removeTask(task.id),
    }
  },
}

export const TASK_ACTIONS = [createTask, createTeamTask]
