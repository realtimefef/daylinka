import { AlarmClock, Bell, Bot, CircleCheck, ClipboardList, Clock3, FileText, Hash, Newspaper, PowerOff, RotateCw, Send, Video, type LucideIcon } from 'lucide-react'
import type { AutomationActionKind, AutomationEvent } from '@/store/automations'
import { ACTION_KINDS, ACTION_LABEL, EVENTS, EVENT_LABEL } from '../catalog'
import { cn } from '@/lib/utils'
import { Card, Mock } from '../kit'

const EVENT_ICON: Record<AutomationEvent, LucideIcon> = {
  'bot.failed': Bot,
  'report.missing': FileText,
  'task.overdue': AlarmClock,
  'task.completed': CircleCheck,
  'pc.stopped': PowerOff,
  'session.starting': Video,
}

const ACTION_ICON: Record<AutomationActionKind, LucideIcon> = {
  notify: Bell,
  message: Hash,
  dm: Send,
  'create-task': ClipboardList,
  'restart-bot': RotateCw,
  'post-summary': Newspaper,
}

function Row({ icon: Icon, label, on }: { icon: LucideIcon; label: string; on: boolean }) {
  return (
    <li className={cn('flex items-center gap-2.5 rounded-[var(--radius-control)] px-2.5 py-2 text-[12.5px]', on ? 'bg-night-soft font-medium text-night' : 'text-ink-2')}>
      <Icon className={cn('size-4 shrink-0', on ? 'text-night' : 'text-ink-3')} />
      <span className="min-w-0">{label}</span>
    </li>
  )
}

/** Every trigger and every action side by side, one pair picked and read as a rule. */
export function TriggersMock() {
  const when: { icon: LucideIcon; label: string; on: boolean }[] = [
    { icon: Clock3, label: 'At a set time, on the days you pick', on: false },
    ...EVENTS.map((e) => ({ icon: EVENT_ICON[e], label: EVENT_LABEL[e], on: e === 'task.overdue' })),
  ]
  return (
    <Mock className="flex flex-col gap-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Card className="p-3">
          <p className="heading px-2.5 pb-2 text-[13.5px] text-ink">When</p>
          <ul className="flex flex-col gap-0.5">
            {when.map((w) => (
              <Row key={w.label} {...w} />
            ))}
          </ul>
        </Card>
        <Card className="p-3">
          <p className="heading px-2.5 pb-2 text-[13.5px] text-ink">Then</p>
          <ul className="flex flex-col gap-0.5">
            {ACTION_KINDS.map((k) => (
              <Row key={k} icon={ACTION_ICON[k]} label={ACTION_LABEL[k]} on={k === 'create-task' || k === 'dm'} />
            ))}
          </ul>
        </Card>
      </div>
      <div className="rounded-[var(--radius-panel)] border border-night/30 bg-night-soft/50 px-4 py-3">
        <p className="text-[13px] leading-relaxed text-ink">
          When a team task is past its due date, create a high-priority task for the assignee’s manager and send a direct message to the assignee.
        </p>
      </div>
    </Mock>
  )
}
