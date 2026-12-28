import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { addDays, uid } from '@/lib/utils'
import { syncedJSONStorage, syncStore } from '@/lib/sync'
import { useAuth } from './auth'
import { useTeam } from './team'

export type RoomKind = 'meeting' | 'interview' | 'classroom'

export interface Room {
  id: string
  name: string
  kind: RoomKind
  description?: string
  password?: string
  /** Invite-only: people need an invite to a session in the room to join */
  isPrivate: boolean
  maxParticipants: number
  classSize?: 'small' | 'medium' | 'large'
  /** Default code editor language for interview rooms */
  language?: string
  ownerName: string
  createdAt: string
}

export interface Invitee {
  email: string
  status: 'pending' | 'accepted' | 'declined'
  memberId?: string
}

export interface MeetSession {
  id: string
  roomId: string
  title: string
  /** ISO */
  start: string
  /** ISO */
  end: string
  notes?: string
  invitees: Invitee[]
}

export interface InterviewQuestion {
  id: string
  title: string
  prompt: string
  difficulty: 'easy' | 'medium' | 'hard'
  tags: string[]
}

interface MeetState {
  rooms: Room[]
  sessions: MeetSession[]
  questions: InterviewQuestion[]
  createRoom: (input: Omit<Room, 'id' | 'createdAt'>) => Room
  updateRoom: (id: string, patch: Partial<Omit<Room, 'id'>>) => void
  /** Deletes the room and cancels its sessions */
  deleteRoom: (id: string) => void
  scheduleSession: (input: Omit<MeetSession, 'id'>) => MeetSession
  updateSession: (id: string, patch: Partial<Omit<MeetSession, 'id'>>) => void
  cancelSession: (id: string) => void
  respondToInvite: (sessionId: string, email: string, status: Invitee['status']) => void
  addQuestion: (input: Omit<InterviewQuestion, 'id'>) => InterviewQuestion
  updateQuestion: (id: string, patch: Partial<Omit<InterviewQuestion, 'id'>>) => void
  removeQuestion: (id: string) => void
}

/** Max participants per classroom size */
export const CLASS_SIZE_LIMIT = { small: 30, medium: 100, large: 300 } as const

const LETTERS = 'abcdefghijkmnopqrstuvwxyz'

/** Meeting-code style id, e.g. "kqm-tdzr-wpa": easy to read out loud and type. */
export function makeRoomId() {
  const part = (n: number) => Array.from({ length: n }, () => LETTERS[Math.floor(Math.random() * LETTERS.length)]).join('')
  return `${part(3)}-${part(4)}-${part(3)}`
}

// ---------- Seed data, relative to when the store is first created ----------

const MIN = 60000

function roundTo(date: Date, minutes: number) {
  const step = minutes * MIN
  return new Date(Math.round(date.getTime() / step) * step)
}

/** Keeps a seeded "today" session on today's date even close to midnight. */
function clampToday(start: Date, durationMins: number) {
  const first = new Date()
  first.setHours(0, 5, 0, 0)
  const last = new Date()
  last.setHours(23, 55, 0, 0)
  const s = Math.min(Math.max(start.getTime(), first.getTime()), last.getTime() - durationMins * MIN)
  return { start: new Date(s), end: new Date(s + durationMins * MIN) }
}

function at(daysFromToday: number, hour: number, minute: number) {
  const d = addDays(new Date(), daysFromToday)
  d.setHours(hour, minute, 0, 0)
  return d
}

function iso(d: Date) {
  return d.toISOString()
}

function seed() {
  const now = new Date()
  const me = useAuth.getState().user
  const ownerName = me?.name ?? 'Alex Morgan'
  const myEmail = me?.email ?? 'alex@northwind.example'
  const members = useTeam.getState().members
  const byId = (id: string) => members.find((m) => m.id === id)
  const inv = (memberId: string, status: Invitee['status']): Invitee | null => {
    const m = byId(memberId)
    return m && m.email.toLowerCase() !== myEmail.toLowerCase() ? { email: m.email, memberId: m.id, status } : null
  }
  const ext = (email: string, status: Invitee['status']): Invitee => ({ email, status })
  const list = (...items: Array<Invitee | null>) => items.filter((i): i is Invitee => !!i)

  const rooms: Room[] = [
    {
      id: 'kqm-tdzr-wpa',
      name: 'Product standup',
      kind: 'meeting',
      description: 'Fifteen-minute daily sync for product, design and engineering.',
      isPrivate: false,
      maxParticipants: 25,
      ownerName,
      createdAt: iso(addDays(now, -84)),
    },
    {
      id: 'fnx-ivrw-two',
      name: 'Frontend interview, round 2',
      kind: 'interview',
      description: 'Pair programming on a React component, then a short system design chat.',
      isPrivate: true,
      maxParticipants: 4,
      language: 'typescript',
      ownerName,
      createdAt: iso(addDays(now, -12)),
    },
    {
      id: 'bkd-loop-gqx',
      name: 'Backend interview loop',
      kind: 'interview',
      description: 'Go and PostgreSQL exercises for the senior backend role. Password is in the invite email.',
      password: 'loop-2026',
      isPrivate: false,
      maxParticipants: 4,
      language: 'go',
      ownerName: byId('m2')?.name ?? 'Dana Whitfield',
      createdAt: iso(addDays(now, -9)),
    },
    {
      id: 'dsb-clss-hpv',
      name: 'Data structures, section B',
      kind: 'classroom',
      description: 'Tuesday and Thursday lectures with a live whiteboard and office hours.',
      isPrivate: false,
      maxParticipants: CLASS_SIZE_LIMIT.medium,
      classSize: 'medium',
      ownerName,
      createdAt: iso(addDays(now, -40)),
    },
    {
      id: 'dsg-crit-mnb',
      name: 'Design critique',
      kind: 'meeting',
      description: 'Weekly critique of work in progress. Bring one screen and one question.',
      isPrivate: true,
      maxParticipants: 12,
      ownerName,
      createdAt: iso(addDays(now, -150)),
    },
  ]

  const earlier1 = clampToday(roundTo(new Date(now.getTime() - 200 * MIN), 15), 15)
  const earlier2 = clampToday(roundTo(new Date(now.getTime() - 110 * MIN), 15), 45)
  const liveStart = roundTo(new Date(now.getTime() - 15 * MIN), 5)
  const live = { start: liveStart, end: new Date(liveStart.getTime() + 60 * MIN) }
  const later1 = clampToday(roundTo(new Date(now.getTime() + 105 * MIN), 15), 60)
  const later2 = clampToday(roundTo(new Date(now.getTime() + 225 * MIN), 15), 30)

  const sessions: MeetSession[] = [
    {
      id: 'ses-standup-today',
      roomId: 'kqm-tdzr-wpa',
      title: 'Product standup',
      start: iso(earlier1.start),
      end: iso(earlier1.end),
      notes: 'Release 4.2 freeze on Wednesday. Flag blockers early.',
      invitees: list(inv('m2', 'accepted'), inv('m3', 'accepted'), inv('m4', 'accepted'), inv('m6', 'accepted'), inv('m7', 'declined')),
    },
    {
      id: 'ses-crit-today',
      roomId: 'dsg-crit-mnb',
      title: 'Design critique: onboarding checklist',
      start: iso(earlier2.start),
      end: iso(earlier2.end),
      invitees: list(inv('m4', 'accepted'), inv('m6', 'accepted'), inv('m1', 'accepted'), inv('m8', 'declined')),
    },
    {
      id: 'ses-frontend-live',
      roomId: 'fnx-ivrw-two',
      title: 'Frontend interview: Maya Carter',
      start: iso(live.start),
      end: iso(live.end),
      notes: 'Start with the debounce exercise, then the accessible tabs component.',
      invitees: list(inv('m6', 'accepted'), inv('m2', 'accepted'), ext('maya.chen@fastmail.example', 'accepted')),
    },
    {
      id: 'ses-class-today',
      roomId: 'dsb-clss-hpv',
      title: 'Lecture 14: heaps and priority queues',
      start: iso(later1.start),
      end: iso(later1.end),
      notes: 'Problem set 6 is due before the lecture.',
      invitees: list(
        ext('noah.kim@student.example', 'accepted'),
        ext('ana.souza@student.example', 'accepted'),
        ext('liam.oconnor@student.example', 'pending'),
        ext('zara.ahmed@student.example', 'accepted'),
        ext('ethan.brooks@student.example', 'pending'),
        ext('sofia.rossi@student.example', 'declined'),
      ),
    },
    {
      id: 'ses-pricing-today',
      roomId: 'kqm-tdzr-wpa',
      title: 'Pricing review with sales',
      start: iso(later2.start),
      end: iso(later2.end),
      invitees: list(inv('m8', 'accepted'), inv('m10', 'pending'), inv('m2', 'pending')),
    },
    {
      id: 'ses-standup-tomorrow',
      roomId: 'kqm-tdzr-wpa',
      title: 'Product standup',
      start: iso(at(1, 9, 30)),
      end: iso(at(1, 9, 45)),
      invitees: list(inv('m2', 'accepted'), inv('m3', 'pending'), inv('m4', 'accepted'), inv('m6', 'accepted'), inv('m7', 'pending')),
    },
    {
      id: 'ses-backend-tomorrow',
      roomId: 'bkd-loop-gqx',
      title: 'Backend interview: Go systems',
      start: iso(at(1, 14, 0)),
      end: iso(at(1, 15, 0)),
      notes: 'Rate limiter exercise, then a schema design discussion.',
      invitees: [
        { email: myEmail, status: 'pending' },
        ...list(inv('m3', 'accepted'), ext('kieran.mercer@proton.example', 'pending')),
      ],
    },
    {
      id: 'ses-class-thu',
      roomId: 'dsb-clss-hpv',
      title: 'Lecture 15: graph traversal',
      start: iso(at(2, 10, 0)),
      end: iso(at(2, 11, 30)),
      invitees: list(
        ext('noah.kim@student.example', 'accepted'),
        ext('ana.souza@student.example', 'pending'),
        ext('zara.ahmed@student.example', 'accepted'),
        ext('ethan.brooks@student.example', 'pending'),
      ),
    },
    {
      id: 'ses-crit-dark',
      roomId: 'dsg-crit-mnb',
      title: 'Design critique: dark theme',
      start: iso(at(3, 16, 0)),
      end: iso(at(3, 16, 45)),
      invitees: list(inv('m4', 'accepted'), inv('m6', 'pending'), inv('m8', 'declined'), inv('m1', 'accepted')),
    },
    {
      id: 'ses-planning',
      roomId: 'kqm-tdzr-wpa',
      title: 'Quarterly planning',
      start: iso(at(5, 11, 0)),
      end: iso(at(5, 12, 30)),
      notes: 'Each team brings three bets and one thing to stop doing.',
      invitees: list(inv('m2', 'pending'), inv('m4', 'pending'), inv('m8', 'accepted'), inv('m9', 'pending'), inv('m10', 'accepted')),
    },
  ]

  const questions: InterviewQuestion[] = [
    {
      id: 'q-two-sum',
      title: 'Two sum',
      prompt: 'Given an array of integers and a target, return the indices of the two numbers that add up to the target. Aim for a single pass.',
      difficulty: 'easy',
      tags: ['arrays', 'hash map'],
    },
    {
      id: 'q-parens',
      title: 'Balanced brackets',
      prompt: 'Return true if every opening bracket in the string, of the kinds (), [] and {}, is closed in the right order.',
      difficulty: 'easy',
      tags: ['stack', 'strings'],
    },
    {
      id: 'q-flatten',
      title: 'Flatten an object',
      prompt: 'Turn a nested object into a flat one whose keys are dot paths, e.g. { a: { b: 1 } } becomes { "a.b": 1 }. Arrays use numeric keys.',
      difficulty: 'easy',
      tags: ['recursion', 'javascript'],
    },
    {
      id: 'q-intervals',
      title: 'Merge meeting times',
      prompt: 'Given a list of [start, end] meeting times, merge the overlapping ones and return them sorted by start time.',
      difficulty: 'medium',
      tags: ['sorting', 'arrays'],
    },
    {
      id: 'q-debounce',
      title: 'Debounce',
      prompt: 'Write debounce(fn, wait) that delays calling fn until wait ms have passed since the last call. Add a cancel() method.',
      difficulty: 'medium',
      tags: ['javascript', 'closures', 'timers'],
    },
    {
      id: 'q-lru',
      title: 'LRU cache',
      prompt: 'Design a cache with get(key) and put(key, value) in O(1) that evicts the least recently used entry when it is full.',
      difficulty: 'medium',
      tags: ['design', 'hash map', 'linked list'],
    },
    {
      id: 'q-courses',
      title: 'Course order',
      prompt: 'Given course prerequisites as pairs, return an order in which all courses can be taken, or an empty list if there is a cycle.',
      difficulty: 'medium',
      tags: ['graphs', 'topological sort'],
    },
    {
      id: 'q-rate-limit',
      title: 'Token bucket rate limiter',
      prompt: 'Implement allow(clientId) for a limiter that permits N requests per second per client with bursts up to B. Discuss memory and clock drift.',
      difficulty: 'hard',
      tags: ['design', 'concurrency'],
    },
    {
      id: 'q-median',
      title: 'Running median',
      prompt: 'Numbers arrive one at a time. After each one, return the median of everything seen so far in O(log n) per insert.',
      difficulty: 'hard',
      tags: ['heaps', 'design'],
    },
  ]

  return { rooms, sessions, questions }
}

const initial = seed()

export const useMeet = create<MeetState>()(
  persist(
    (set, get) => ({
      rooms: initial.rooms,
      sessions: initial.sessions,
      questions: initial.questions,
      createRoom: (input) => {
        const room: Room = { ...input, id: makeRoomId(), createdAt: new Date().toISOString() }
        set({ rooms: [room, ...get().rooms] })
        return room
      },
      updateRoom: (id, patch) => set({ rooms: get().rooms.map((r) => (r.id === id ? { ...r, ...patch } : r)) }),
      deleteRoom: (id) =>
        set({
          rooms: get().rooms.filter((r) => r.id !== id),
          sessions: get().sessions.filter((s) => s.roomId !== id),
        }),
      scheduleSession: (input) => {
        const session: MeetSession = { ...input, id: uid('ses-') }
        set({ sessions: [...get().sessions, session].sort((a, b) => a.start.localeCompare(b.start)) })
        return session
      },
      updateSession: (id, patch) =>
        set({
          sessions: get()
            .sessions.map((s) => (s.id === id ? { ...s, ...patch } : s))
            .sort((a, b) => a.start.localeCompare(b.start)),
        }),
      cancelSession: (id) => set({ sessions: get().sessions.filter((s) => s.id !== id) }),
      respondToInvite: (sessionId, email, status) =>
        set({
          sessions: get().sessions.map((s) =>
            s.id === sessionId
              ? { ...s, invitees: s.invitees.map((i) => (i.email.toLowerCase() === email.toLowerCase() ? { ...i, status } : i)) }
              : s,
          ),
        }),
      addQuestion: (input) => {
        const question: InterviewQuestion = { ...input, id: uid('q-') }
        set({ questions: [...get().questions, question] })
        return question
      },
      updateQuestion: (id, patch) => set({ questions: get().questions.map((q) => (q.id === id ? { ...q, ...patch } : q)) }),
      removeQuestion: (id) => set({ questions: get().questions.filter((q) => q.id !== id) }),
    }),
    { name: 'kairo:meet', storage: syncedJSONStorage },
  ),
)
syncStore(useMeet)

// Keep tabs of this browser in step: a room created in one tab can be joined from another right away
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === 'kairo:meet') void useMeet.persist.rehydrate()
  })
}
