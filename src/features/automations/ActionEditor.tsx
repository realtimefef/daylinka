import { Trash2 } from 'lucide-react'
import { Field, IconButton, Input, Select, Textarea } from '@/components/ui'
import {
  ACTION_KINDS,
  ACTION_LABEL,
  SUBJECT_BOT,
  TEXT_PLACEHOLDERS,
  type AutomationAction,
  type AutomationActionKind,
  type AutomationPriority,
  type AutomationTrigger,
} from '@/store/automations'
import { tokenLabel, tokensFor, type DescribeContext } from './describe'
import { RecipientPicker } from './RecipientPicker'

const PRIORITIES: AutomationPriority[] = ['low', 'medium', 'high', 'urgent']
const PLACEHOLDER_HINT = `You can use ${TEXT_PLACEHOLDERS.map((p) => p.token).join(', ')}.`

export function defaultAction(kind: AutomationActionKind, ctx: DescribeContext): AutomationAction {
  switch (kind) {
    case 'notify':
      return { kind, memberIds: [] }
    case 'message':
      return { kind, channelId: 'ch-alerts', text: '' }
    case 'dm':
      return { kind, memberIds: [], text: '' }
    case 'create-task':
      return { kind, title: '', priority: 'medium' }
    case 'restart-bot':
      return { kind, botId: ctx.bots[0]?.id ?? '' }
    case 'post-summary':
      return { kind, channelId: 'ch-general' }
  }
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

interface Props {
  action: AutomationAction
  index: number
  trigger: AutomationTrigger
  ctx: DescribeContext
  error?: string
  onChange: (a: AutomationAction) => void
  onRemove?: () => void
}

/** One step of an automation: its kind and the fields that kind needs. */
export function ActionEditor({ action, index, trigger, ctx, error, onChange, onRemove }: Props) {
  const channels = ctx.channels.filter((c) => c.kind === 'channel')
  const fieldError = (show: boolean) => (show ? error : undefined)

  const channelSelect = (value: string, set: (id: string) => void, label: string) => (
    <Field label={label} error={fieldError(!channels.some((c) => c.id === value))}>
      {(id) => (
        <Select id={id} value={value} onChange={(e) => set(e.target.value)}>
          {!channels.some((c) => c.id === value) && <option value={value}>Choose a channel</option>}
          {channels.map((c) => (
            <option key={c.id} value={c.id}>
              #{c.name}
            </option>
          ))}
        </Select>
      )}
    </Field>
  )

  return (
    <li className="flex flex-col gap-4 rounded-[var(--radius-control)] border border-line px-4 py-4">
      <div className="flex items-end gap-2">
        <Field label={`Step ${index + 1}`} className="flex-1">
          {(id) => (
            <Select id={id} value={action.kind} onChange={(e) => onChange(defaultAction(e.target.value as AutomationActionKind, ctx))}>
              {ACTION_KINDS.map((k) => (
                <option key={k} value={k}>
                  {ACTION_LABEL[k]}
                </option>
              ))}
            </Select>
          )}
        </Field>
        {onRemove && (
          <IconButton label={`Remove step ${index + 1}`} onClick={onRemove}>
            <Trash2 className="size-4" />
          </IconButton>
        )}
      </div>

      {action.kind === 'notify' && (
        <RecipientPicker label="Who gets notified" value={action.memberIds} onChange={(memberIds) => onChange({ ...action, memberIds })} trigger={trigger} members={ctx.members} error={error} />
      )}

      {action.kind === 'message' && (
        <>
          {channelSelect(action.channelId, (channelId) => onChange({ ...action, channelId }), 'Channel')}
          <Field label="Message" hint={PLACEHOLDER_HINT} error={fieldError(channels.some((c) => c.id === action.channelId))}>
            {(id) => <Textarea id={id} rows={3} value={action.text} onChange={(e) => onChange({ ...action, text: e.target.value })} placeholder="{subject} failed at {time}. {people} has been notified." />}
          </Field>
        </>
      )}

      {action.kind === 'dm' && (
        <>
          <RecipientPicker label="Who gets the message" value={action.memberIds} onChange={(memberIds) => onChange({ ...action, memberIds })} trigger={trigger} members={ctx.members} error={action.memberIds.length ? undefined : error} />
          <Field label="Message" hint={PLACEHOLDER_HINT} error={fieldError(action.memberIds.length > 0)}>
            {(id) => <Textarea id={id} rows={3} value={action.text} onChange={(e) => onChange({ ...action, text: e.target.value })} placeholder="Hi {name}, today's daily report is still open." />}
          </Field>
        </>
      )}

      {action.kind === 'create-task' && (
        <>
          <Field label="Task title" hint={PLACEHOLDER_HINT} error={error}>
            {(id) => <Input id={id} value={action.title} onChange={(e) => onChange({ ...action, title: e.target.value })} placeholder="Follow up on {subject}" />}
          </Field>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Assign to">
              {(id) => (
                <Select id={id} value={action.assigneeId ?? ''} onChange={(e) => onChange({ ...action, assigneeId: e.target.value || undefined })}>
                  <option value="">Nobody yet</option>
                  {tokensFor(trigger).map((t) => (
                    <option key={t} value={t}>
                      {cap(tokenLabel(t, trigger))}
                    </option>
                  ))}
                  {ctx.members.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </Select>
              )}
            </Field>
            <Field label="Priority">
              {(id) => (
                <Select id={id} value={action.priority} onChange={(e) => onChange({ ...action, priority: e.target.value as AutomationPriority })}>
                  {PRIORITIES.map((p) => (
                    <option key={p} value={p}>
                      {cap(p)}
                    </option>
                  ))}
                </Select>
              )}
            </Field>
          </div>
        </>
      )}

      {action.kind === 'restart-bot' && (
        <Field label="Bot" error={error}>
          {(id) => (
            <Select id={id} value={action.botId} onChange={(e) => onChange({ ...action, botId: e.target.value })}>
              {trigger.kind === 'event' && trigger.event === 'bot.failed' && <option value={SUBJECT_BOT}>The bot that failed</option>}
              {ctx.bots.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </Select>
          )}
        </Field>
      )}

      {action.kind === 'post-summary' && (
        <>
          {channelSelect(action.channelId, (channelId) => onChange({ ...action, channelId }), 'Channel')}
          <p className="-mt-2 text-[12.5px] text-ink-3">
            {trigger.kind === 'schedule' && trigger.days.length === 1
              ? 'Runs once a week, so it posts a weekly digest: tasks finished, report rate, mood and long-running blockers.'
              : 'Posts the team’s day in a few sentences: reports, finished tasks, blockers, mood and bots.'}
          </p>
        </>
      )}
    </li>
  )
}
