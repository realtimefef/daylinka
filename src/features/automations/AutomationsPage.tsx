import { useCallback, useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Plus, Workflow } from 'lucide-react'
import { Button, ConfirmDialog, EmptyState, PageHeader, Panel, PanelHeader, toast } from '@/components/ui'
import { useMe } from '@/store/team'
import { useAutomations, type Automation, type AutomationTemplate } from '@/store/automations'
import { readSource } from '@/features/analytics/source'
import { AutomationRow, type RowHandlers } from './AutomationRow'
import { BuilderDialog, type BuilderInit } from './BuilderDialog'
import { sampleContext } from './detect'
import { runAutomation } from './execute'
import { RunLog } from './RunLog'
import { useDescribeContext } from './RunStatus'
import { TemplateChooser, TemplateList } from './Templates'

export default function AutomationsPage() {
  const me = useMe()
  const automations = useAutomations((s) => s.automations)
  const toggle = useAutomations((s) => s.toggle)
  const duplicate = useAutomations((s) => s.duplicate)
  const remove = useAutomations((s) => s.remove)
  const ctx = useDescribeContext()
  const [params, setParams] = useSearchParams()
  const [choosing, setChoosing] = useState(false)
  const [builder, setBuilder] = useState<{ key: number; init: BuilderInit } | null>(null)
  const [deleting, setDeleting] = useState<Automation | null>(null)

  const openBuilder = useCallback((init: BuilderInit) => setBuilder({ key: Date.now(), init }), [])
  const closeBuilder = useCallback(() => setBuilder(null), [])
  const closeChooser = useCallback(() => setChoosing(false), [])
  const closeDelete = useCallback(() => setDeleting(null), [])

  const fromScratch = useCallback(() => {
    setChoosing(false)
    openBuilder({ draft: { name: '', trigger: { kind: 'schedule', time: 540, days: [1, 2, 3, 4, 5] }, actions: [] }, ownerId: me.id, enabled: true })
  }, [me.id, openBuilder])

  const fromTemplate = useCallback(
    (t: AutomationTemplate) => {
      setChoosing(false)
      openBuilder({ draft: { name: t.name, description: t.description, trigger: t.trigger, actions: t.actions, botId: t.botId }, ownerId: me.id, enabled: true })
    },
    [me.id, openBuilder],
  )

  // Quick actions link here with ?new=1, possibly while this page is already open
  useEffect(() => {
    if (params.get('new') !== '1') return
    fromScratch()
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        next.delete('new')
        return next
      },
      { replace: true },
    )
  }, [params, setParams, fromScratch])

  const handlers = useMemo<RowHandlers>(
    () => ({
      onToggle: (a) => {
        toggle(a.id)
        toast(a.enabled ? `${a.name} paused` : `${a.name} turned on`, {
          description: a.enabled ? 'It won’t run until you turn it back on.' : 'It runs the next time its trigger happens.',
        })
      },
      onRun: (a) => {
        const ctxRun = a.trigger.kind === 'event' ? sampleContext(a.trigger.event, readSource(), a.botId) : { reason: 'manual' as const }
        const run = runAutomation(a, ctxRun)
        if (!run) return
        if (run.status === 'success') toast(`${a.name} ran`, { tone: 'success', description: run.detail })
        else if (run.status === 'failed') toast(`${a.name} failed`, { tone: 'error', description: run.detail })
        else toast(`${a.name} had nothing to do`, { tone: 'warning', description: run.detail })
      },
      onEdit: (a) =>
        openBuilder({ id: a.id, draft: { name: a.name, description: a.description, trigger: a.trigger, actions: a.actions, botId: a.botId }, ownerId: a.ownerId, enabled: a.enabled }),
      onDuplicate: (a) => {
        const copy = duplicate(a.id)
        if (copy) toast('Automation duplicated', { tone: 'success', description: `"${copy.name}" is paused until you turn it on.` })
      },
      onDelete: setDeleting,
    }),
    [toggle, duplicate, openBuilder],
  )

  const on = automations.filter((a) => a.enabled).length

  return (
    <>
      <PageHeader
        title="Automations"
        description="Rules that remind, report and alert your team. They run on their own while Daylinka is open, and every run is logged."
        actions={
          <Button icon={<Plus className="size-4" aria-hidden />} onClick={() => setChoosing(true)}>
            Create automation
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex min-w-0 flex-col gap-6">
          <Panel>
            <PanelHeader title="Your automations" description={automations.length ? `${on} on, ${automations.length - on} paused` : undefined} />
            {automations.length === 0 ? (
              <EmptyState
                icon={<Workflow className="size-5" aria-hidden />}
                title="No automations yet"
                description="Start from a template, like a reminder for missing daily reports, and adjust it to your team."
                action={<Button onClick={() => setChoosing(true)}>Create automation</Button>}
              />
            ) : (
              <ul className="divide-y divide-line-soft">
                {automations.map((a) => (
                  <AutomationRow key={a.id} a={a} ctx={ctx} handlers={handlers} />
                ))}
              </ul>
            )}
          </Panel>

          <Panel>
            <PanelHeader title="Start from a template" description="Ready-made rules. You can change anything before saving." />
            <TemplateList onUse={fromTemplate} compact />
          </Panel>
        </div>

        <RunLog automations={automations} />
      </div>

      <TemplateChooser open={choosing} onClose={closeChooser} onUse={fromTemplate} onScratch={fromScratch} />
      {builder && <BuilderDialog key={builder.key} init={builder.init} onClose={closeBuilder} />}
      <ConfirmDialog
        open={!!deleting}
        onClose={closeDelete}
        title={`Delete ${deleting?.name ?? 'this automation'}?`}
        description="It stops running and its run history is removed. This can’t be undone. To stop it for now, turn it off instead."
        confirmLabel="Delete automation"
        danger
        onConfirm={() => {
          if (!deleting) return
          remove(deleting.id)
          toast('Automation deleted', { description: `${deleting.name} won’t run again.` })
        }}
      />
    </>
  )
}
