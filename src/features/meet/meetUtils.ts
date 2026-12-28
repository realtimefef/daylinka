import { GraduationCap, SquareCode, Users, type LucideIcon } from 'lucide-react'
import { toast } from '@/components/ui'
import { SERIES } from '@/components/charts/Charts'
import type { MeetSession, Room, RoomKind } from '@/store/meet'

export const KIND_META: Record<RoomKind, { label: string; icon: LucideIcon; blurb: string }> = {
  meeting: {
    label: 'Meeting',
    icon: Users,
    blurb: 'Video, chat and screen sharing for team calls, standups and one-on-ones.',
  },
  interview: {
    label: 'Interview',
    icon: SquareCode,
    blurb: 'A shared code editor with your question bank and private notes for the interviewer.',
  },
  classroom: {
    label: 'Classroom',
    icon: GraduationCap,
    blurb: 'A whiteboard with pages, raised hands and host controls for teaching.',
  },
}

export const CLASS_SIZES = [
  { value: 'small', label: 'Small', detail: 'Up to 30' },
  { value: 'medium', label: 'Medium', detail: 'Up to 100' },
  { value: 'large', label: 'Large', detail: 'Up to 300' },
] as const

export type CodeLanguage = 'javascript' | 'typescript' | 'python' | 'java' | 'cpp' | 'go' | 'rust'

export const LANGUAGES: { value: CodeLanguage; label: string }[] = [
  { value: 'javascript', label: 'JavaScript' },
  { value: 'typescript', label: 'TypeScript' },
  { value: 'python', label: 'Python' },
  { value: 'java', label: 'Java' },
  { value: 'cpp', label: 'C++' },
  { value: 'go', label: 'Go' },
  { value: 'rust', label: 'Rust' },
]

export function isCodeLanguage(value: string | undefined): value is CodeLanguage {
  return LANGUAGES.some((l) => l.value === value)
}

export function languageLabel(value: string | undefined) {
  return LANGUAGES.find((l) => l.value === value)?.label ?? 'JavaScript'
}

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function roomLink(roomId: string) {
  return `${window.location.origin}/room/${roomId}`
}

/** Clipboard write with a fallback for browsers or contexts without the async clipboard API. */
export async function copyText(text: string) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    // fall through to the legacy path
  }
  try {
    const area = document.createElement('textarea')
    area.value = text
    area.setAttribute('readonly', '')
    area.style.position = 'fixed'
    area.style.opacity = '0'
    document.body.appendChild(area)
    area.select()
    const ok = document.execCommand('copy')
    area.remove()
    return ok
  } catch {
    return false
  }
}

export async function copyRoomLink(room: Pick<Room, 'id' | 'name'>) {
  const link = roomLink(room.id)
  const ok = await copyText(link)
  if (ok) toast('Link copied', { description: `Anyone with the link can ask to join ${room.name}.`, tone: 'success' })
  else toast('Couldn’t copy the link', { description: `Your browser blocked the clipboard. Copy it by hand: ${link}`, tone: 'error' })
  return ok
}

export type SessionTiming = 'ended' | 'live' | 'soon' | 'later'

/** "soon" means it starts within 10 minutes, when joining early is allowed. */
export function sessionTiming(session: Pick<MeetSession, 'start' | 'end'>, now: Date): SessionTiming {
  const t = now.getTime()
  const start = new Date(session.start).getTime()
  const end = new Date(session.end).getTime()
  if (t >= end) return 'ended'
  if (t >= start) return 'live'
  if (start - t <= 10 * 60000) return 'soon'
  return 'later'
}

export function fmtTime(value: string | Date) {
  return new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' }).format(new Date(value))
}

/** Avatar fill from a team member's chart color index */
export function seriesColor(index: number) {
  return SERIES[((index % SERIES.length) + SERIES.length) % SERIES.length]!
}

/** Stable avatar fill for people outside the directory */
export function nameColor(name: string) {
  let h = 0
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) | 0
  return seriesColor(Math.abs(h))
}

export function inviteSummary(invitees: MeetSession['invitees']) {
  const accepted = invitees.filter((i) => i.status === 'accepted').length
  const pending = invitees.filter((i) => i.status === 'pending').length
  const declined = invitees.filter((i) => i.status === 'declined').length
  return { accepted, pending, declined }
}

export function plural(n: number, one: string, many = `${one}s`) {
  return `${n} ${n === 1 ? one : many}`
}
