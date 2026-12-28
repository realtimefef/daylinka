import { useState } from 'react'
import { Button, Field, Input, Panel, PanelHeader, Segmented, toast } from '@/components/ui'
import { PRESENCE_LABEL, useMe, useTeam, type Presence } from '@/store/team'
import { MemberAvatar, PresenceDot } from '../components/Presence'
import { PRESENCE_ORDER } from '../lib/members'

const PRESETS = ['In a meeting', 'Focusing, replies later', 'Out sick', 'On vacation', 'Commuting']

/** The signed-in person's presence and status message. Mount with key={me.statusText}. */
export function MyStatusPanel() {
  const me = useMe()
  const setPresence = useTeam((s) => s.setPresence)
  const [text, setText] = useState(me.statusText ?? '')
  const saved = (me.statusText ?? '') === text.trim()

  const choosePresence = (presence: Presence) => {
    setPresence(me.id, presence, me.statusText)
    toast(`Status set to ${PRESENCE_LABEL[presence].toLowerCase()}`, { description: 'Your team sees it next to your name.' })
  }
  const saveText = (value: string) => {
    const next = value.trim()
    setPresence(me.id, me.presence, next || undefined)
    setText(next)
    toast(next ? 'Status message saved' : 'Status message cleared')
  }

  return (
    <Panel>
      <PanelHeader title="Your status" description="Shown next to your name in People, Messages and Team tasks." />
      <div className="flex flex-col gap-4 px-5 py-4">
        <div className="flex items-center gap-3">
          <MemberAvatar member={me} size={40} />
          <div className="min-w-0">
            <p className="truncate font-medium text-ink">{me.name}</p>
            <p className="truncate text-[13px] text-ink-3">{me.statusText || 'No status message'}</p>
          </div>
        </div>
        <Segmented<Presence>
          label="Your availability"
          value={me.presence}
          onChange={choosePresence}
          className="flex w-full [&>button]:flex-1 [&>button]:justify-center"
          items={PRESENCE_ORDER.map((p) => ({
            value: p,
            label: (
              <>
                <PresenceDot presence={p} decorative />
                {PRESENCE_LABEL[p]}
              </>
            ),
          }))}
        />
        <form
          onSubmit={(e) => {
            e.preventDefault()
            saveText(text)
          }}
        >
          <Field label="Status message" optional>
            {(id) => (
              <div className="flex gap-2">
                <Input id={id} value={text} maxLength={80} onChange={(e) => setText(e.target.value)} placeholder="What you're up to" />
                <Button type="submit" variant="secondary" disabled={saved}>
                  Save
                </Button>
              </div>
            )}
          </Field>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {PRESETS.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => saveText(p)}
                className="rounded-full border border-line px-2.5 py-1 text-[12.5px] text-ink-2 hover:border-ink-3/50 hover:text-ink"
              >
                {p}
              </button>
            ))}
            {me.statusText && (
              <button type="button" onClick={() => saveText('')} className="rounded-full px-2.5 py-1 text-[12.5px] font-medium text-night hover:bg-night-soft">
                Clear message
              </button>
            )}
          </div>
        </form>
      </div>
    </Panel>
  )
}
