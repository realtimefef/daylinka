import type { TeamMember } from '@/store/team'
import { useTeam } from '@/store/team'
import { dateKey, parseDateKey } from '@/lib/utils'
import { cancelMeetSession, createMeetRoom, deleteMeetRoom, inviteesFrom, meetSnapshot, scheduleMeetSession, type RoomKind } from '@/features/calendar/meetAdapter'
import { matchName, normalize, resolveDate, resolveTime } from '../parse'
import { meMember } from '../workspace'
import { DATE_HINT, TIME_HINT, bool, fail, list, numberOf, quoted, schema, str, whenLabel, type ActionDef } from './types'

const KINDS: RoomKind[] = ['meeting', 'interview', 'classroom']
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const createRoom: ActionDef = {
  name: 'create_room',
  description: 'Create a video room in Meet.',
  input_schema: schema(
    {
      name: { type: 'string', description: 'Room name, e.g. "Design review".' },
      kind: { type: 'string', enum: KINDS, description: 'meeting (default), interview (with a code editor) or classroom.' },
      private: { type: 'boolean', description: 'Invite-only. Defaults to true.' },
    },
    ['name'],
  ),
  run: (input) => {
    const name = str(input, 'name')
    if (!name) return fail('A room needs a name.')
    const raw = str(input, 'kind') as RoomKind | undefined
    const room = createMeetRoom({ name, kind: raw && KINDS.includes(raw) ? raw : 'meeting', isPrivate: bool(input, 'private') ?? true })
    return {
      ok: true,
      result: `Created the room ${quoted(name)}. Its link is /room/${room.id}.`,
      chip: { label: `Created room ${quoted(name)}`, link: '/app/meet' },
      undo: () => deleteMeetRoom(room.id),
    }
  },
}

/** Teammates and emails from a list of names; unknown names come back separately. */
function resolveInvitees(names: string[], meId: string) {
  const members: TeamMember[] = []
  const emails: string[] = []
  const problems: string[] = []
  const directory = useTeam.getState().members
  for (const name of names) {
    if (EMAIL.test(name)) {
      const member = directory.find((m) => m.email.toLowerCase() === name.toLowerCase())
      if (member) members.push(member)
      else emails.push(name)
      continue
    }
    const { match, candidates } = matchName(name, directory, meId)
    if (match) members.push(match)
    else problems.push(candidates.length > 1 ? `"${name}" matches ${candidates.map((c) => c.name).join(', ')}` : `nobody named "${name}" is in the directory`)
  }
  return { members, emails, problems }
}

const scheduleSession: ActionDef = {
  name: 'schedule_session',
  description: 'Schedule a Meet session (a call, meeting, interview or class) and invite teammates by name or email. Uses an existing room when named, otherwise creates a private room for it.',
  input_schema: schema(
    {
      title: { type: 'string', description: 'Session title, e.g. "Call with Dana".' },
      date: { type: 'string', description: DATE_HINT },
      start: { type: 'string', description: `Start. ${TIME_HINT}` },
      duration_minutes: { type: 'integer', minimum: 5, maximum: 480, description: 'Length in minutes. Defaults to 30.' },
      with: { type: 'array', items: { type: 'string' }, description: 'Teammate names or email addresses to invite.' },
      room: { type: 'string', description: 'Name of an existing room to use.' },
      kind: { type: 'string', enum: KINDS, description: 'Kind of room to create when no room is named. Defaults to meeting.' },
    },
    ['title', 'date', 'start'],
  ),
  run: (input, { now }) => {
    const title = str(input, 'title')
    if (!title) return fail('A session needs a title.')
    const date = resolveDate(str(input, 'date'), now)
    const start = resolveTime(input.start, now)
    if (!date || start === null) return fail('A session needs a date (YYYY-MM-DD) and a start time (HH:MM).')
    const duration = numberOf(input, 'duration_minutes') ?? 30
    const me = meMember()
    const { members, emails, problems } = resolveInvitees(list(input, 'with'), me.id)
    if (problems.length) return fail(`Couldn't schedule it: ${problems.join('; ')}.`)

    const startAt = parseDateKey(date)
    startAt.setMinutes(start)
    const endAt = new Date(startAt.getTime() + duration * 60000)
    if (startAt.getTime() < now.getTime() - 5 * 60000) return fail('That time has already passed. Pick a time later than now.')

    const { rooms } = meetSnapshot()
    const roomName = str(input, 'room')
    const existing = roomName ? rooms.find((r) => normalize(r.name) === normalize(roomName)) ?? rooms.find((r) => normalize(r.name).includes(normalize(roomName))) : undefined
    if (roomName && !existing) return fail(`No room named "${roomName}". Leave the room out to create a new one.`)
    const rawKind = str(input, 'kind') as RoomKind | undefined
    const kind: RoomKind = rawKind && KINDS.includes(rawKind) ? rawKind : /interview/i.test(title) ? 'interview' : 'meeting'
    const room = existing ?? createMeetRoom({ name: title, kind, isPrivate: true })
    const session = scheduleMeetSession({ roomId: room.id, title, start: startAt, end: endAt, invitees: inviteesFrom(members, emails) })

    const when = whenLabel(dateKey(startAt), start, start + duration, now)
    const guests = [...members.map((m) => m.name), ...emails]
    const withText = guests.length ? ` with ${guests.join(', ')}` : ''
    return {
      ok: true,
      result: `Scheduled ${quoted(title)} ${when}${withText} in the room ${quoted(room.name)}. Invites are pending.`,
      chip: { label: `Scheduled ${quoted(title)} ${when}`, link: '/app/meet' },
      undo: () => {
        cancelMeetSession(session.id)
        if (!existing) deleteMeetRoom(room.id)
      },
    }
  },
}

export const MEET_ACTIONS = [createRoom, scheduleSession]
