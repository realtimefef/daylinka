import { useMeet, type MeetSession } from '@/store/meet'
import { useTeam, type TeamMember } from '@/store/team'

/**
 * Small adapter over the meet store, so reports, analytics and automations read sessions
 * and room ownership the same way.
 */

export type MeetSessionLike = MeetSession

export function useMeetSessions(): MeetSession[] {
  return useMeet((s) => s.sessions)
}

export function getMeetSessions(): MeetSession[] {
  return useMeet.getState().sessions
}

export function subscribeMeet(listener: () => void): () => void {
  return useMeet.subscribe(listener)
}

/** The member who owns a session's room. Rooms record the owner's name, so match on it. */
export function roomOwnerId(roomId: string, members: TeamMember[] = useTeam.getState().members): string | undefined {
  const room = useMeet.getState().rooms.find((r) => r.id === roomId)
  if (!room) return undefined
  return members.find((m) => m.name === room.ownerName)?.id
}

export function roomName(roomId: string) {
  return useMeet.getState().rooms.find((r) => r.id === roomId)?.name
}

/** Whether a member took part in a session: an invitee who didn't decline, or the room's owner. */
export function attended(session: MeetSession, member: Pick<TeamMember, 'id' | 'email' | 'name'>) {
  const email = member.email.toLowerCase()
  const invited = session.invitees.some((i) => i.status !== 'declined' && (i.memberId === member.id || (!!email && i.email.toLowerCase() === email)))
  if (invited) return true
  const room = useMeet.getState().rooms.find((r) => r.id === session.roomId)
  return !!room && room.ownerName === member.name
}

/** Minutes of a session that fall on `date` (a dateKey). */
export function sessionMinutesOn(session: MeetSession, date: string) {
  const start = new Date(session.start)
  const end = new Date(session.end)
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return 0
  const [y, m, d] = date.split('-').map(Number)
  const dayStart = new Date(y!, (m ?? 1) - 1, d).getTime()
  const dayEnd = dayStart + 86400000
  const from = Math.max(start.getTime(), dayStart)
  const to = Math.min(Math.max(end.getTime(), start.getTime() + 15 * 60000), dayEnd)
  return Math.max(0, (to - from) / 60000)
}
