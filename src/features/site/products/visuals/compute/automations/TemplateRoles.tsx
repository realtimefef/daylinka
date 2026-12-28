import { CalendarClock, Zap } from 'lucide-react'
import type { AutomationTrigger } from '@/store/automations'
import { AUTOMATION_TEMPLATES, EVENT_LABEL } from '../catalog'
import { fmtClock } from '@/lib/utils'

/** Who each ready-made template is for, keyed by template id. */
const FOR: Record<string, string> = {
  'tpl-report-reminder': 'Team leads who rely on daily reports',
  'tpl-daily-summary': 'Managers who want the day in one post',
  'tpl-bot-alerts': 'Whoever looks after the bots',
  'tpl-overdue-followup': 'Managers keeping work from slipping',
  'tpl-weekly-digest': 'Heads of teams and founders',
  'tpl-session-heads-up': 'Interviewers, teachers and hosts',
}

const DAY = ['Sundays', 'Mondays', 'Tuesdays', 'Wednesdays', 'Thursdays', 'Fridays', 'Saturdays']

function triggerText(t: AutomationTrigger) {
  if (t.kind === 'event') return EVENT_LABEL[t.event]
  const days = t.days.length === 5 && [1, 2, 3, 4, 5].every((d) => t.days.includes(d)) ? 'weekdays' : t.days.length === 1 ? DAY[t.days[0]!] : `${t.days.length} days a week`
  return `${fmtClock(t.time)} on ${days}`
}

/** The ready-made templates, each with who it helps and when it fires. */
export function TemplateRoles() {
  return (
    <ul className="divide-y divide-line border-y border-line">
      {AUTOMATION_TEMPLATES.map((t) => {
        const Icon = t.trigger.kind === 'event' ? Zap : CalendarClock
        return (
          <li key={t.id} className="grid grid-cols-1 gap-x-10 gap-y-2 py-6 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.4fr)_minmax(0,0.8fr)] md:items-baseline">
            <p className="text-[14px] text-ink-3">{FOR[t.id] ?? 'Any team'}</p>
            <div>
              <h3 className="heading text-[18px] text-ink">{t.name}</h3>
              <p className="mt-1 max-w-[56ch] text-[14.5px] leading-relaxed text-ink-2">{t.description}</p>
            </div>
            <p className="flex items-center gap-2 text-[13.5px] text-ink-2 md:justify-end">
              <Icon className="size-4 shrink-0 text-night" aria-hidden />
              <span className="tnum">{triggerText(t.trigger)}</span>
            </p>
          </li>
        )
      })}
    </ul>
  )
}
