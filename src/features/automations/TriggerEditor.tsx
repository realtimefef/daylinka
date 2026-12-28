import { Field, Input, Segmented, Select } from '@/components/ui'
import { fmtClock, parseClock } from '@/lib/utils'
import { EVENTS, EVENT_LABEL, type AutomationEvent, type AutomationTrigger } from '@/store/automations'
import { WeekdayPicker } from '@/features/reports/WeekdayPicker'

const EVENT_HINT: Record<AutomationEvent, string> = {
  'bot.failed': 'Fires once each time a bot in the bot runner moves to failed.',
  'report.missing': 'Fires once a day, after the report due time, if anyone expected hasn’t reported.',
  'task.overdue': 'Fires once per task, the day after its due date, while it’s still open.',
  'task.completed': 'Fires once each time a team task moves to done.',
  'pc.stopped': 'Fires once each time a cloud PC finishes shutting down.',
  'session.starting': 'Fires once per session, 10 minutes before it starts.',
}

export function TriggerEditor({ trigger, onChange, error }: { trigger: AutomationTrigger; onChange: (t: AutomationTrigger) => void; error?: string }) {
  return (
    <fieldset className="flex flex-col gap-4">
      <legend className="heading mb-3 text-[15px] text-ink">When</legend>
      <Segmented<AutomationTrigger['kind']>
        label="Trigger type"
        value={trigger.kind}
        onChange={(kind) => {
          if (kind === trigger.kind) return
          onChange(kind === 'schedule' ? { kind: 'schedule', time: 540, days: [1, 2, 3, 4, 5] } : { kind: 'event', event: 'bot.failed' })
        }}
        items={[
          { value: 'schedule', label: 'At a set time' },
          { value: 'event', label: 'When something happens' },
        ]}
        className="self-start"
      />
      {trigger.kind === 'schedule' ? (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          <Field label="Time" className="sm:w-36">
            {(id) => (
              <Input
                id={id}
                type="time"
                value={fmtClock(trigger.time)}
                onChange={(e) => e.target.value && onChange({ ...trigger, time: parseClock(e.target.value) })}
                className="tnum"
              />
            )}
          </Field>
          <div className="flex flex-col gap-1.5">
            <p className="text-[13px] font-medium text-ink-2">Days</p>
            <WeekdayPicker label="Days it runs" value={trigger.days} onChange={(days) => onChange({ ...trigger, days })} />
            {error && (
              <p role="alert" className="text-[12.5px] text-critical-text">
                {error}
              </p>
            )}
          </div>
        </div>
      ) : (
        <Field label="Event" hint={EVENT_HINT[trigger.event]}>
          {(id) => (
            <Select id={id} value={trigger.event} onChange={(e) => onChange({ kind: 'event', event: e.target.value as AutomationEvent })}>
              {EVENTS.map((ev) => (
                <option key={ev} value={ev}>
                  {EVENT_LABEL[ev]}
                </option>
              ))}
            </Select>
          )}
        </Field>
      )}
    </fieldset>
  )
}
