import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { addDays, dateKey, uid } from '@/lib/utils'
import { syncedJSONStorage, syncStore } from '@/lib/sync'
import { realtime } from '@/lib/realtime'
import { useAuth } from './auth'
import { useNotifications } from './notifications'

export type Presence = 'online' | 'away' | 'busy' | 'offline'
export type AccessRole = 'Owner' | 'Admin' | 'Member' | 'Guest'

export interface TeamMember {
  id: string
  name: string
  email: string
  title: string
  department: string
  access: AccessRole
  timezone: string
  presence: Presence
  statusText?: string
  skills: string[]
  /** Planned working hours per week */
  capacityHours: number
  /** SERIES index used for this person's avatar and chart color */
  color: number
  managerId?: string
  joinedAt: string
}

export type TeamTaskStatus = 'backlog' | 'todo' | 'in-progress' | 'review' | 'done'
export type TeamTaskPriority = 'low' | 'medium' | 'high' | 'urgent'

export interface TeamTaskComment {
  id: string
  authorId: string
  text: string
  at: string
}

export interface TeamTask {
  id: string
  /** Human-readable key, e.g. KAI-104 */
  key: string
  title: string
  description?: string
  assigneeId?: string
  reporterId: string
  status: TeamTaskStatus
  priority: TeamTaskPriority
  /** dateKey */
  due?: string
  project?: string
  estimateHours?: number
  labels: string[]
  createdAt: string
  completedAt?: string
  comments: TeamTaskComment[]
}

export type NewTeamTask = Omit<TeamTask, 'id' | 'key' | 'createdAt' | 'comments' | 'completedAt'> & { comments?: TeamTaskComment[] }

interface TeamState {
  members: TeamMember[]
  tasks: TeamTask[]
  projects: string[]
  nextKey: number
  addMember: (input: Omit<TeamMember, 'id' | 'joinedAt'>) => TeamMember
  updateMember: (id: string, patch: Partial<Omit<TeamMember, 'id'>>) => void
  removeMember: (id: string) => void
  setPresence: (id: string, presence: Presence, statusText?: string) => void
  addTask: (input: NewTeamTask) => TeamTask
  updateTask: (id: string, patch: Partial<Omit<TeamTask, 'id' | 'key'>>) => void
  moveTask: (id: string, status: TeamTaskStatus) => void
  removeTask: (id: string) => void
  addComment: (taskId: string, authorId: string, text: string) => void
  addProject: (name: string) => void
}

const ago = (days: number) => addDays(new Date(), -days).toISOString()
const due = (days: number) => dateKey(addDays(new Date(), days))

const SEED_MEMBERS: TeamMember[] = [
  { id: 'm1', name: 'Alex Morgan', email: 'alex@northwind.example', title: 'Head of product', department: 'Leadership', access: 'Owner', timezone: 'Europe/Berlin', presence: 'online', skills: ['Roadmaps', 'Hiring', 'Pricing'], capacityHours: 40, color: 0, joinedAt: ago(720) },
  { id: 'm2', name: 'Dana Whitfield', email: 'dana@northwind.example', title: 'Engineering manager', department: 'Engineering', access: 'Admin', timezone: 'Europe/London', presence: 'busy', statusText: 'In interviews until 12:00', skills: ['TypeScript', 'Architecture', 'Interviewing'], capacityHours: 40, color: 1, managerId: 'm1', joinedAt: ago(610) },
  { id: 'm3', name: 'Ryan Mitchell', email: 'ryan@northwind.example', title: 'Backend engineer', department: 'Engineering', access: 'Member', timezone: 'America/Chicago', presence: 'online', skills: ['Go', 'PostgreSQL', 'Bots'], capacityHours: 40, color: 2, managerId: 'm2', joinedAt: ago(430) },
  { id: 'm4', name: 'Megan Taylor', email: 'megan@northwind.example', title: 'Product designer', department: 'Design', access: 'Member', timezone: 'Asia/Tokyo', presence: 'away', statusText: 'Back after lunch', skills: ['Figma', 'Research', 'Prototyping'], capacityHours: 36, color: 4, managerId: 'm1', joinedAt: ago(390) },
  { id: 'm5', name: 'Jordan Ellis', email: 'jordan.ellis@contractor.example', title: 'Data contractor', department: 'Data', access: 'Guest', timezone: 'America/New_York', presence: 'offline', skills: ['Python', 'dbt'], capacityHours: 20, color: 6, managerId: 'm2', joinedAt: ago(75) },
  { id: 'm6', name: 'Paige Sullivan', email: 'paige@northwind.example', title: 'Frontend engineer', department: 'Engineering', access: 'Member', timezone: 'Europe/Berlin', presence: 'online', skills: ['React', 'Accessibility', 'Testing'], capacityHours: 40, color: 3, managerId: 'm2', joinedAt: ago(300) },
  { id: 'm7', name: 'Sam Oliver', email: 'sam@northwind.example', title: 'QA engineer', department: 'Engineering', access: 'Member', timezone: 'Africa/Lagos', presence: 'online', skills: ['Playwright', 'Release checks'], capacityHours: 40, color: 5, managerId: 'm2', joinedAt: ago(260) },
  { id: 'm8', name: 'Lena Fischer', email: 'lena@northwind.example', title: 'Account executive', department: 'Sales', access: 'Member', timezone: 'Europe/Berlin', presence: 'busy', statusText: 'Client call', skills: ['Negotiation', 'Demos'], capacityHours: 40, color: 7, managerId: 'm1', joinedAt: ago(200) },
  { id: 'm9', name: 'Tomás Rivera', email: 'tomas@northwind.example', title: 'Support lead', department: 'Support', access: 'Member', timezone: 'America/Sao_Paulo', presence: 'offline', skills: ['Escalations', 'Docs'], capacityHours: 40, color: 0, managerId: 'm1', joinedAt: ago(150) },
  { id: 'm10', name: 'Abigail Brooks', email: 'abigail@northwind.example', title: 'Data analyst', department: 'Data', access: 'Member', timezone: 'Europe/London', presence: 'away', skills: ['SQL', 'Dashboards', 'Forecasting'], capacityHours: 32, color: 2, managerId: 'm2', joinedAt: ago(120) },
]

function seedTasks(): TeamTask[] {
  const t = (
    n: number,
    title: string,
    status: TeamTaskStatus,
    assigneeId: string | undefined,
    priority: TeamTaskPriority,
    dueIn: number | undefined,
    project: string,
    labels: string[],
    estimateHours: number,
    createdDaysAgo: number,
    completedDaysAgo?: number,
  ): TeamTask => ({
    id: `tt${n}`,
    key: `KAI-${100 + n}`,
    title,
    status,
    assigneeId,
    reporterId: n % 3 === 0 ? 'm2' : 'm1',
    priority,
    due: dueIn === undefined ? undefined : due(dueIn),
    project,
    labels,
    estimateHours,
    createdAt: ago(createdDaysAgo),
    completedAt: completedDaysAgo === undefined ? undefined : ago(completedDaysAgo),
    comments: [],
  })
  const tasks = [
    t(1, 'Checkout: add saved cards to payment step', 'in-progress', 'm6', 'high', 2, 'Mobile checkout', ['frontend'], 8, 6),
    t(2, 'Migrate order events to the new warehouse schema', 'in-progress', 'm3', 'urgent', 1, 'Data warehouse', ['backend', 'data'], 13, 9),
    t(3, 'Usability test: new onboarding flow', 'review', 'm4', 'medium', 0, 'Onboarding', ['design', 'research'], 6, 8),
    t(4, 'Regression suite for checkout release 4.2', 'todo', 'm7', 'high', 3, 'Mobile checkout', ['qa'], 5, 4),
    t(5, 'Renewal proposal for Harbor & Pine', 'in-progress', 'm8', 'high', 2, 'Sales', ['sales'], 4, 3),
    t(6, 'Support macros for billing questions', 'todo', 'm9', 'low', 6, 'Support', ['docs'], 3, 5),
    t(7, 'Weekly revenue dashboard refresh', 'done', 'm10', 'medium', -1, 'Data warehouse', ['data'], 3, 7, 1),
    t(8, 'Fix flaky login test on Safari', 'done', 'm7', 'medium', -2, 'Mobile checkout', ['qa', 'bug'], 2, 6, 2),
    t(9, 'Interview loop for senior backend role', 'in-progress', 'm2', 'high', 4, 'Hiring', ['hiring'], 6, 10),
    t(10, 'Bot: alert when price-watcher misses a run', 'todo', 'm3', 'medium', 5, 'Internal tools', ['bots'], 3, 2),
    t(11, 'Design tokens for dark theme', 'done', 'm4', 'medium', -3, 'Onboarding', ['design'], 5, 12, 3),
    t(12, 'Customer interview synthesis, October', 'backlog', undefined, 'low', undefined, 'Onboarding', ['research'], 4, 3),
    t(13, 'Quarterly pricing review deck', 'todo', 'm1', 'high', 7, 'Leadership', ['planning'], 6, 2),
    t(14, 'Cohort retention model v2', 'in-progress', 'm5', 'medium', 8, 'Data warehouse', ['data'], 10, 11),
    t(15, 'Accessibility audit: settings pages', 'backlog', undefined, 'medium', undefined, 'Mobile checkout', ['frontend', 'a11y'], 5, 1),
    t(16, 'Escalation: invoice PDF missing tax line', 'todo', 'm9', 'urgent', 0, 'Support', ['bug'], 2, 1),
    t(17, 'API rate limits for public endpoints', 'done', 'm3', 'high', -4, 'Internal tools', ['backend'], 8, 14, 4),
    t(18, 'Landing page copy for student plan', 'done', 'm8', 'low', -5, 'Sales', ['marketing'], 2, 9, 5),
    t(19, 'Release notes for 4.2', 'todo', 'm6', 'low', 4, 'Mobile checkout', ['docs'], 1, 1),
    t(20, 'Onboarding checklist empty states', 'in-progress', 'm4', 'medium', 3, 'Onboarding', ['design'], 4, 4),
  ]
  // A tail of completed work over the last weeks so analytics have history
  const done: TeamTask[] = []
  const people = ['m3', 'm6', 'm7', 'm4', 'm10', 'm9', 'm8', 'm2']
  for (let i = 0; i < 42; i++) {
    const days = 2 + Math.floor((i * 29) % 34)
    done.push({
      ...t(30 + i, `Shipped item ${30 + i}`, 'done', people[i % people.length], (['low', 'medium', 'high'] as const)[i % 3], -days, ['Mobile checkout', 'Data warehouse', 'Onboarding', 'Support'][i % 4]!, [], 1 + (i % 5), days + 3, days),
      title: ['Polish empty state', 'Fix currency rounding', 'Update help article', 'Tune slow query', 'Add analytics event', 'Review pull request batch', 'Patch dependency', 'Clean up feature flag'][i % 8]!,
    })
  }
  return [...tasks, ...done]
}

export const useTeam = create<TeamState>()(
  persist(
    (set, get) => ({
      members: SEED_MEMBERS,
      tasks: seedTasks(),
      projects: ['Mobile checkout', 'Data warehouse', 'Onboarding', 'Internal tools', 'Hiring', 'Sales', 'Support', 'Leadership'],
      nextKey: 200,
      addMember: (input) => {
        const member: TeamMember = { ...input, id: uid('m'), joinedAt: new Date().toISOString() }
        set({ members: [...get().members, member] })
        return member
      },
      updateMember: (id, patch) => set({ members: get().members.map((m) => (m.id === id ? { ...m, ...patch } : m)) }),
      removeMember: (id) =>
        set({
          members: get().members.filter((m) => m.id !== id),
          tasks: get().tasks.map((t) => (t.assigneeId === id ? { ...t, assigneeId: undefined } : t)),
        }),
      setPresence: (id, presence, statusText) => set({ members: get().members.map((m) => (m.id === id ? { ...m, presence, statusText } : m)) }),
      addTask: (input) => {
        const n = get().nextKey
        const task: TeamTask = { comments: [], ...input, id: uid('tt'), key: `KAI-${n}`, createdAt: new Date().toISOString(), completedAt: input.status === 'done' ? new Date().toISOString() : undefined }
        set({ tasks: [task, ...get().tasks], nextKey: n + 1 })
        return task
      },
      updateTask: (id, patch) =>
        set({
          tasks: get().tasks.map((t) => {
            if (t.id !== id) return t
            const next = { ...t, ...patch }
            if (patch.status && patch.status !== t.status) next.completedAt = patch.status === 'done' ? new Date().toISOString() : undefined
            return next
          }),
        }),
      moveTask: (id, status) => get().updateTask(id, { status }),
      removeTask: (id) => set({ tasks: get().tasks.filter((t) => t.id !== id) }),
      addComment: (taskId, authorId, text) =>
        set({
          tasks: get().tasks.map((t) => (t.id === taskId ? { ...t, comments: [...t.comments, { id: uid('c'), authorId, text, at: new Date().toISOString() }] } : t)),
        }),
      addProject: (name) => {
        if (!get().projects.includes(name)) set({ projects: [...get().projects, name] })
      },
    }),
    { name: 'kairo:team', storage: syncedJSONStorage },
  ),
)
syncStore(useTeam)

/**
 * The signed-in person as a team member. Matches by email; if the user isn't in the
 * directory yet (a new account), they're added as the workspace owner on first use.
 */
export function useMe(): TeamMember {
  const user = useAuth((s) => s.user)
  const members = useTeam((s) => s.members)
  const found = user ? members.find((m) => m.email.toLowerCase() === user.email.toLowerCase()) : undefined
  if (found) return found
  return {
    id: 'me',
    name: user?.name ?? 'You',
    email: user?.email ?? '',
    title: user?.persona === 'student' ? 'Student' : 'Member',
    department: user?.org ?? 'Workspace',
    access: user?.role ?? 'Owner',
    timezone: user?.timezone ?? 'UTC',
    presence: 'online',
    skills: [],
    capacityHours: 40,
    color: 0,
    joinedAt: user?.createdAt ?? new Date().toISOString(),
  }
}

/** Ensure the signed-in user exists in the directory (call once from the shell). */
export function ensureMeInTeam() {
  const user = useAuth.getState().user
  if (!user) return
  const { members, addMember } = useTeam.getState()
  if (members.some((m) => m.email.toLowerCase() === user.email.toLowerCase())) return
  addMember({
    name: user.name,
    email: user.email,
    title: user.persona === 'student' ? 'Student' : user.persona === 'business' ? 'Workspace owner' : 'Member',
    department: user.org,
    access: user.role,
    timezone: user.timezone,
    presence: 'online',
    skills: [],
    capacityHours: 40,
    color: 0,
  })
}

export const PRESENCE_LABEL: Record<Presence, string> = {
  online: 'Online',
  away: 'Away',
  busy: 'Busy',
  offline: 'Offline',
}

export const STATUS_LABEL: Record<TeamTaskStatus, string> = {
  backlog: 'Backlog',
  todo: 'To do',
  'in-progress': 'In progress',
  review: 'In review',
  done: 'Done',
}

interface MemberNotice {
  memberId: string
  title: string
  to: string
}

/**
 * Put a notification in one teammate's bell (e.g. "Alex Morgan assigned you KAI-201").
 * Delivered over realtime to wherever that person is signed in: other tabs locally,
 * other devices when the server is connected.
 */
export function notifyMember(memberId: string, title: string, to: string) {
  realtime.publish<MemberNotice>('team:notify', { memberId, title, to })
}

realtime.subscribe('team:notify', (msg) => {
  const data = msg.data as Partial<MemberNotice>
  const user = useAuth.getState().user
  if (!user || !data.memberId || !data.title) return
  const me = useTeam.getState().members.find((m) => m.email.toLowerCase() === user.email.toLowerCase())
  if (me?.id === data.memberId) useNotifications.getState().push(data.title, data.to ?? '/app/tasks')
})
