import { useId, useMemo, useState, type FormEvent, type ReactNode } from 'react'
import { Siren, Trash2 } from 'lucide-react'
import { Button, Field, Input, Switch, toast } from '@/components/ui'
import { useCompute, type Bot } from '@/store/compute'
import { useTeam } from '@/store/team'
import { botActions } from '../botActions'
import { EnvEditor, envErrors } from '../EnvEditor'
import { MemberChecklist, MemberSelect } from '../people'
import { TagInput } from '../TagInput'

function Section({ id, title, description, children }: { id: string; title: string; description?: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="border-t border-line-soft pt-5 first:border-t-0 first:pt-0">
      <h3 id={id} className="heading text-[14.5px] text-ink">
        {title}
      </h3>
      {description && <p className="mt-0.5 text-[12.5px] text-ink-3">{description}</p>}
      <div className="mt-3">{children}</div>
    </section>
  )
}

function RenameForm({ bot }: { bot: Bot }) {
  const updateBot = useCompute((s) => s.updateBot)
  const bots = useCompute((s) => s.bots)
  const [name, setName] = useState(bot.name)
  const [error, setError] = useState<string>()
  const submit = (e: FormEvent) => {
    e.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) return setError('Enter a name for this bot.')
    if (bots.some((b) => b.id !== bot.id && b.name.toLowerCase() === trimmed.toLowerCase())) return setError('Another bot already has this name.')
    setError(undefined)
    updateBot(bot.id, { name: trimmed })
    toast('Bot renamed', { description: `It now shows as ${trimmed}.` })
  }
  return (
    <form onSubmit={submit} noValidate className="flex flex-wrap items-start gap-2">
      <Field label="Name" error={error} className="min-w-[200px] flex-1">
        {(id) => <Input id={id} value={name} maxLength={40} onChange={(e) => setName(e.target.value)} aria-invalid={!!error} />}
      </Field>
      <Button type="submit" variant="secondary" disabled={name.trim() === bot.name} className="sm:mt-[26px]">
        Rename
      </Button>
    </form>
  )
}

function EnvSection({ bot }: { bot: Bot }) {
  const updateEnv = useCompute((s) => s.updateEnv)
  const restartBot = useCompute((s) => s.restartBot)
  const [draft, setDraft] = useState(bot.envVars)
  const [tried, setTried] = useState(false)
  const idPrefix = useId()
  const errors = tried ? envErrors(draft) : []
  const dirty = JSON.stringify(draft) !== JSON.stringify(bot.envVars)

  const save = () => {
    if (envErrors(draft).some(Boolean)) {
      setTried(true)
      return
    }
    const clean = draft.map((v) => ({ ...v, key: v.key.trim() }))
    updateEnv(bot.id, clean)
    setDraft(clean)
    setTried(false)
    const live = bot.status === 'running'
    if (live) restartBot(bot.id)
    toast('Variables saved', { description: live ? `${bot.name} is restarting to pick them up.` : 'They apply the next time it starts.' })
  }

  return (
    <div className="flex flex-col gap-3">
      <EnvEditor idPrefix={idPrefix} value={draft} onChange={setDraft} errors={errors} />
      <div className="flex flex-wrap items-center justify-end gap-2">
        {dirty && (
          <Button variant="ghost" onClick={() => (setDraft(bot.envVars), setTried(false))}>
            Discard changes
          </Button>
        )}
        <Button onClick={save} disabled={!dirty}>
          Save variables
        </Button>
      </div>
    </div>
  )
}

export function BotSettings({ bot, onDelete }: { bot: Bot; onDelete: () => void }) {
  const updateBot = useCompute((s) => s.updateBot)
  const bots = useCompute((s) => s.bots)
  const members = useTeam((s) => s.members)
  const suggestions = useMemo(() => [...new Set(bots.flatMap((b) => b.tags))].sort(), [bots])
  const nameOf = (id: string) => members.find((m) => m.id === id)?.name ?? 'Someone'
  const always = bot.schedule.kind === 'always'

  const setAlerts = (ids: string[]) => {
    const added = ids.filter((id) => !bot.alertMemberIds.includes(id))
    const removed = bot.alertMemberIds.filter((id) => !ids.includes(id))
    updateBot(bot.id, { alertMemberIds: ids })
    if (added[0]) toast(`${nameOf(added[0])} now gets alerts for ${bot.name}`)
    else if (removed[0]) toast(`${nameOf(removed[0])} no longer gets alerts for ${bot.name}`)
  }

  return (
    <div className="flex flex-col gap-5">
      <Section id={`${bot.id}-name`} title="Name">
        <RenameForm bot={bot} />
      </Section>

      <Section
        id={`${bot.id}-env`}
        title="Environment variables"
        description="Secrets stay hidden unless you reveal them. Saving restarts a running bot so it picks up the new values."
      >
        <EnvSection key={bot.envVars.map((v) => v.key).join()} bot={bot} />
      </Section>

      <Section id={`${bot.id}-restart`} title="Crash handling">
        <Switch
          checked={bot.autoRestart}
          onChange={(autoRestart) => {
            updateBot(bot.id, { autoRestart })
            toast(`Auto-restart turned ${autoRestart ? 'on' : 'off'}`)
          }}
          label={always ? 'Restart automatically after a crash' : 'Retry a failed run'}
          description={
            always ? 'It comes back within seconds. People on the alert list still hear about the crash.' : 'Starts the run again right after a crash.'
          }
        />
      </Section>

      <Section id={`${bot.id}-owner`} title="Owner and alerts" description="The owner answers for this bot and always gets its alerts.">
        <div className="flex flex-col gap-4">
          <Field label="Owner">
            {(id) => (
              <MemberSelect
                id={id}
                value={bot.ownerId}
                noneLabel="No owner"
                onChange={(ownerId) => botActions.assignOwner([bot], ownerId)}
              />
            )}
          </Field>
          <div className="flex flex-col gap-2">
            <p className="text-[13px] font-medium text-ink-2">Who gets alerted</p>
            <MemberChecklist label="Who gets alerted" value={bot.alertMemberIds} onChange={setAlerts} locked={bot.ownerId ? [bot.ownerId] : []} />
          </div>
          <Switch
            checked={bot.alertChannel}
            onChange={(alertChannel) => {
              updateBot(bot.id, { alertChannel })
              toast(alertChannel ? 'Failures will post to #alerts' : 'Failures won’t post to #alerts')
            }}
            label="Post failures to #alerts"
            description="Everyone in the channel sees crashes, with the owner named."
          />
        </div>
      </Section>

      <Section id={`${bot.id}-tags`} title="Tags">
        <TagInput label="Tags for this bot" value={bot.tags} onChange={(tags) => updateBot(bot.id, { tags })} suggestions={suggestions} />
      </Section>

      <Section
        id={`${bot.id}-test`}
        title="Test alerts"
        description="Crash the bot once to check the right people hear about it. With auto-restart on, it’s back in a few seconds."
      >
        <Button variant="secondary" icon={<Siren className="size-4" />} disabled={bot.status !== 'running'} onClick={() => botActions.testCrash(bot)}>
          Send a test crash
        </Button>
        {bot.status !== 'running' && <p className="mt-2 text-[12.5px] text-ink-3">Start the bot first. Only a running bot can crash.</p>}
      </Section>

      <Section id={`${bot.id}-delete`} title="Delete this bot" description="Stops it and removes its logs and deploy history. This can’t be undone.">
        <Button variant="danger" icon={<Trash2 className="size-4" />} onClick={onDelete}>
          Delete bot
        </Button>
      </Section>
    </div>
  )
}
