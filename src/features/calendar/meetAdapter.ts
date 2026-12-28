import { useAuth } from '@/store/auth'
import { useMeet, type Invitee, type MeetSession, type Room, type RoomKind } from '@/store/meet'
import type { TeamMember } from '@/store/team'

/**
 * Every use of the meet store by the calendar and the assistant goes through here,
 * so changes to its shape only need one update.
 */

export type { MeetSession, Room, RoomKind }

const MAX_BY_KIND: Record<RoomKind, number> = { meeting: 25, interview: 4, classroom: 100 }

export function createMeetRoom(input: { name: string; kind?: RoomKind; isPrivate?: boolean; description?: string }): Room {
  const kind = input.kind ?? 'meeting'
  return useMeet.getState().createRoom({
    name: input.name,
    kind,
    description: input.description,
    isPrivate: input.isPrivate ?? true,
    maxParticipants: MAX_BY_KIND[kind],
    ...(kind === 'classroom' ? { classSize: 'medium' as const } : {}),
    ownerName: useAuth.getState().user?.name ?? 'You',
  })
}

/** Invitees from team members and loose email addresses, without the signed-in person. */
export function inviteesFrom(members: Pick<TeamMember, 'id' | 'email'>[], emails: string[] = []): Invitee[] {
  const me = useAuth.getState().user?.email.toLowerCase()
  const out: Invitee[] = []
  const seen = new Set<string>()
  for (const m of members) {
    const email = m.email.toLowerCase()
    if (email === me || seen.has(email)) continue
    seen.add(email)
    out.push({ email: m.email, memberId: m.id, status: 'pending' })
  }
  for (const raw of emails) {
    const email = raw.trim().toLowerCase()
    if (!email || email === me || seen.has(email)) continue
    seen.add(email)
    out.push({ email: raw.trim(), status: 'pending' })
  }
  return out
}

export function scheduleMeetSession(input: { roomId: string; title: string; start: Date; end: Date; invitees: Invitee[]; notes?: string }): MeetSession {
  return useMeet.getState().scheduleSession({
    roomId: input.roomId,
    title: input.title,
    start: input.start.toISOString(),
    end: input.end.toISOString(),
    invitees: input.invitees,
    ...(input.notes ? { notes: input.notes } : {}),
  })
}

export function updateMeetSession(id: string, patch: { title?: string; start?: Date; end?: Date; notes?: string }) {
  useMeet.getState().updateSession(id, {
    ...(patch.title !== undefined ? { title: patch.title } : {}),
    ...(patch.start ? { start: patch.start.toISOString() } : {}),
    ...(patch.end ? { end: patch.end.toISOString() } : {}),
    ...(patch.notes !== undefined ? { notes: patch.notes } : {}),
  })
}

export function cancelMeetSession(id: string) {
  useMeet.getState().cancelSession(id)
}

export function deleteMeetRoom(id: string) {
  useMeet.getState().deleteRoom(id)
}

export function meetSnapshot() {
  const { rooms, sessions } = useMeet.getState()
  return { rooms, sessions }
}

export function useMeetData() {
  const rooms = useMeet((s) => s.rooms)
  const sessions = useMeet((s) => s.sessions)
  return { rooms, sessions }
}

export const ROOM_KIND_LABEL: Record<RoomKind, string> = {
  meeting: 'Meeting',
  interview: 'Interview',
  classroom: 'Class',
}
