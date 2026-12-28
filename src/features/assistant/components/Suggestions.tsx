import { useMemo } from 'react'
import { AlarmClock, Bot, CalendarClock, CircleDollarSign, ClipboardCheck, FileText, ListChecks, Sun, Users, Video } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useAuth } from '@/store/auth'
import { useCompute } from '@/store/compute'
import { useTeam } from '@/store/team'
import { useTracker } from '@/store/tracker'

interface Suggestion {
  text: string
  icon: LucideIcon
}

function firstName(name: string) {
  return name.split(' ')[0] ?? name
}

/** Prompts that fit the workspace mode and what's in the stores right now. */
function useSuggestions(limit: number): Suggestion[] {
  const user = useAuth((s) => s.user)
  const bots = useCompute((s) => s.bots)
  const members = useTeam((s) => s.members)
  const habits = useTracker((s) => s.habits)
  return useMemo(() => {
    const mode = user?.persona ?? 'personal'
    const others = members.filter((m) => m.email.toLowerCase() !== user?.email.toLowerCase())
    const callWith = others.find((m) => m.name.startsWith('Dana')) ?? others[0]
    const assignTo = others.find((m) => m.name.startsWith('Paige')) ?? others[1] ?? others[0]
    const failing = bots.some((b) => b.status === 'failed')
    const habit = habits.find((h) => !h.archived)

    const day: Suggestion = { text: 'Summarize my day', icon: Sun }
    const overdue: Suggestion = { text: 'What’s overdue?', icon: AlarmClock }
    const focus: Suggestion = { text: 'Plan a 2-hour focus block this afternoon', icon: CalendarClock }
    const expense: Suggestion = { text: 'Log 12.50 for lunch', icon: CircleDollarSign }
    const report: Suggestion = { text: 'Draft my daily report', icon: FileText }
    const botsCheck: Suggestion = { text: 'Which bots need attention?', icon: Bot }
    const online: Suggestion = { text: 'Who’s online on my team?', icon: Users }
    const call: Suggestion | null = callWith ? { text: `Schedule a 30-minute call with ${firstName(callWith.name)} tomorrow at 10`, icon: Video } : null
    const assign: Suggestion | null = assignTo ? { text: `Assign the release notes to ${firstName(assignTo.name)}`, icon: ClipboardCheck } : null
    const habitCheck: Suggestion | null = habit ? { text: `Check off ${habit.name.toLowerCase()} for today`, icon: ListChecks } : null

    const byMode: Record<typeof mode, (Suggestion | null)[]> = {
      business: [day, failing ? botsCheck : overdue, report, failing ? overdue : botsCheck, online, call, assign, focus],
      student: [day, { text: 'What’s due this week?', icon: AlarmClock }, focus, call, expense, habitCheck],
      personal: [day, overdue, expense, focus, habitCheck, bots.length ? botsCheck : null],
    }
    return byMode[mode].filter((s): s is Suggestion => !!s).slice(0, limit)
  }, [user, bots, members, habits, limit])
}

export function Suggestions({ onPick, compact }: { onPick: (text: string) => void; compact?: boolean }) {
  const suggestions = useSuggestions(compact ? 6 : 8)
  return (
    <div>
      <p className="mb-2 text-[13px] text-ink-3">Try asking</p>
      <ul className={compact ? 'flex flex-col' : 'grid gap-x-4 sm:grid-cols-2'}>
        {suggestions.map((s) => (
          <li key={s.text}>
            <button
              type="button"
              onClick={() => onPick(s.text)}
              className="flex w-full items-center gap-2.5 rounded-[var(--radius-control)] px-2 py-2 text-left text-[13.5px] text-ink-2 transition-colors hover:bg-ink/[0.05] hover:text-ink"
            >
              <s.icon className="size-4 shrink-0 text-night" aria-hidden />
              <span>{s.text}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
