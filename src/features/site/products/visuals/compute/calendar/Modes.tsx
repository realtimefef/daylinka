import { Briefcase, GraduationCap, House, type LucideIcon } from 'lucide-react'
import type { Persona } from '@/store/auth'
import { sourcesFor } from '@/features/calendar/sources'
import { Swatch } from '../kit'

const MODES: { mode: Persona; title: string; icon: LucideIcon; text: string }[] = [
  {
    mode: 'student',
    title: 'Student mode',
    icon: GraduationCap,
    text: 'Your timetable becomes recurring classes, and every assignment deadline and exam lands on its day, next to study blocks and group sessions.',
  },
  {
    mode: 'business',
    title: 'Business mode',
    icon: Briefcase,
    text: 'Team tasks by due date, invoices that are due, the bills the business pays and the bot runs that keep things going, around your meetings.',
  },
  {
    mode: 'personal',
    title: 'Personal mode',
    icon: House,
    text: 'Bills before they’re late, birthdays and renewals before they sneak up, and the blocks you planned for yourself.',
  },
]

/** What the calendar shows in each workspace mode, read from the real source list. */
export function Modes() {
  return (
    <div className="grid grid-cols-1 gap-px overflow-hidden rounded-[var(--radius-showcase)] border border-line bg-line lg:grid-cols-3">
      {MODES.map((m) => (
        <div key={m.mode} className="flex flex-col bg-surface p-6 sm:p-7">
          <m.icon className="size-6 text-night" aria-hidden />
          <h3 className="heading mt-4 text-[19px] text-ink">{m.title}</h3>
          <p className="mt-2 text-[14.5px] leading-relaxed text-ink-2">{m.text}</p>
          <ul className="mt-5 flex flex-col gap-2 border-t border-line-soft pt-5 text-[14px] text-ink">
            {sourcesFor(m.mode).map((s) => (
              <li key={s.key} className="flex items-center gap-2.5">
                <Swatch color={s.color} />
                {s.label}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  )
}
