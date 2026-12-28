import { Bot as BotIcon, Copy, MoreHorizontal, Pencil, Play, Trash2 } from 'lucide-react'
import { Badge, Button, IconButton } from '@/components/ui'
import { MenuItem, Popover } from '@/components/ui/Popover'
import { cn, fmtDateTime, relativeTime } from '@/lib/utils'
import type { Automation } from '@/store/automations'
import { MemberAvatar } from '@/features/reports/MemberAvatar'
import { describeAutomation, type DescribeContext } from './describe'
import { RunStatus } from './RunStatus'

export interface RowHandlers {
  onToggle: (a: Automation) => void
  onRun: (a: Automation) => void
  onEdit: (a: Automation) => void
  onDuplicate: (a: Automation) => void
  onDelete: (a: Automation) => void
}

/** On/off switch with the automation's name as its accessible label. */
function EnabledSwitch({ a, onToggle }: { a: Automation; onToggle: () => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={a.enabled}
      aria-label={`${a.name}: ${a.enabled ? 'on' : 'off'}`}
      onClick={onToggle}
      className={cn('relative mt-0.5 inline-flex h-6 w-10 shrink-0 items-center rounded-full transition-colors', a.enabled ? 'bg-night-fill' : 'bg-line')}
    >
      <span className={cn('inline-block size-[18px] rounded-full bg-white shadow-sm transition-transform', a.enabled ? 'translate-x-[19px]' : 'translate-x-[3px]')} />
    </button>
  )
}

export function AutomationRow({ a, ctx, handlers }: { a: Automation; ctx: DescribeContext; handlers: RowHandlers }) {
  const owner = ctx.members.find((m) => m.id === a.ownerId)
  const bot = a.botId ? ctx.bots.find((b) => b.id === a.botId) : undefined
  const last = a.runs[0]

  return (
    <li className="grid grid-cols-1 gap-x-4 gap-y-3 px-5 py-4 sm:grid-cols-[auto_minmax(0,1fr)_auto]">
      <div className="flex items-start gap-4 sm:contents">
        <EnabledSwitch a={a} onToggle={() => handlers.onToggle(a)} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className={cn('text-[14.5px] font-medium', a.enabled ? 'text-ink' : 'text-ink-2')}>{a.name}</p>
            {!a.enabled && <Badge>Paused</Badge>}
          </div>
          <p className="mt-0.5 text-[13.5px] text-ink-2">{describeAutomation(a, ctx)}</p>
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12.5px] text-ink-3">
            <span className="inline-flex items-center gap-1.5">
              <MemberAvatar member={owner} size={18} />
              {owner ? owner.name : 'No owner'}
            </span>
            {bot && (
              <span className="inline-flex items-center gap-1.5">
                <BotIcon className="size-3.5" aria-hidden />
                Runs on {bot.name}
              </span>
            )}
          </div>
        </div>
      </div>
      <div className="flex items-center justify-between gap-3 pl-14 sm:flex-col sm:items-end sm:justify-start sm:pl-0">
        <div className="text-right">
          <RunStatus status={last?.status ?? 'never'} />
          {last && (
            <p className="text-[12px] text-ink-3" title={fmtDateTime(last.at)}>
              {relativeTime(last.at)}
            </p>
          )}
        </div>
        <div className="flex items-center gap-1">
          <Button size="sm" variant="secondary" icon={<Play className="size-3.5" aria-hidden />} onClick={() => handlers.onRun(a)}>
            Run now
          </Button>
          <Popover
            trigger={({ toggle, open }) => (
              <IconButton label={`More actions for ${a.name}`} size="icon-sm" onClick={toggle} aria-expanded={open}>
                <MoreHorizontal className="size-4" />
              </IconButton>
            )}
          >
            {(close) => (
              <>
                <MenuItem
                  icon={<Pencil className="size-4" />}
                  onClick={() => {
                    close()
                    handlers.onEdit(a)
                  }}
                >
                  Edit
                </MenuItem>
                <MenuItem
                  icon={<Copy className="size-4" />}
                  onClick={() => {
                    close()
                    handlers.onDuplicate(a)
                  }}
                >
                  Duplicate
                </MenuItem>
                <MenuItem
                  danger
                  icon={<Trash2 className="size-4" />}
                  onClick={() => {
                    close()
                    handlers.onDelete(a)
                  }}
                >
                  Delete
                </MenuItem>
              </>
            )}
          </Popover>
        </div>
      </div>
    </li>
  )
}
