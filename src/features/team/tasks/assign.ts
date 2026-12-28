import { useMessages } from '@/store/messages'
import { useNotifications } from '@/store/notifications'
import { notifyMember, type TeamMember, type TeamTask } from '@/store/team'
import { taskPath } from './meta'

/**
 * Tell someone they were given a task: a notification in their bell (delivered over realtime),
 * a record in the assigner's own bell, and optionally a direct message with a link to the task.
 */
export function announceAssignment(task: TeamTask, assignee: TeamMember, me: TeamMember, sendDm: boolean) {
  if (assignee.id === me.id) return
  const to = taskPath(task.id)
  notifyMember(assignee.id, `${me.name} assigned you ${task.key}: ${task.title}`, to)
  useNotifications.getState().push(`You assigned ${task.key} to ${assignee.name}: ${task.title}`, to)
  if (sendDm) {
    const { openDm, sendMessage } = useMessages.getState()
    const dm = openDm([me.id, assignee.id])
    sendMessage(dm.id, me.id, `Assigned you ${task.key}: ${task.title}`, { kind: 'task', id: task.id, label: `${task.key} ${task.title}` })
  }
}
