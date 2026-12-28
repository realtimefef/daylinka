import { useState, type FormEvent } from 'react'
import { Volume2 } from 'lucide-react'
import { Button, Dialog, Field, Input, Switch, toast } from '@/components/ui'
import { useDaily, type FocusSettings } from '@/store/daily'
import { beep, unlockAudio } from './sound'

type Key = 'focusMins' | 'breakMins' | 'longBreakMins' | 'roundsUntilLong'

const FIELDS: { key: Key; label: string; max: number; hint?: string }[] = [
  { key: 'focusMins', label: 'Focus length (minutes)', max: 180 },
  { key: 'breakMins', label: 'Short break (minutes)', max: 60 },
  { key: 'longBreakMins', label: 'Long break (minutes)', max: 90 },
  { key: 'roundsUntilLong', label: 'Rounds before a long break', max: 12 },
]

export function FocusSettingsDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  return open ? <SettingsForm onClose={onClose} /> : null
}

function SettingsForm({ onClose }: { onClose: () => void }) {
  const settings = useDaily((s) => s.focusSettings)
  const timer = useDaily((s) => s.timer)
  const updateFocusSettings = useDaily((s) => s.updateFocusSettings)
  const [draft, setDraft] = useState<Record<Key, string>>(() => ({
    focusMins: String(settings.focusMins),
    breakMins: String(settings.breakMins),
    longBreakMins: String(settings.longBreakMins),
    roundsUntilLong: String(settings.roundsUntilLong),
  }))
  const [sound, setSound] = useState(settings.sound)
  const [errors, setErrors] = useState<Partial<Record<Key, string>>>({})

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const next: Partial<Record<Key, string>> = {}
    const parsed: Partial<FocusSettings> = { sound }
    for (const f of FIELDS) {
      const n = Number(draft[f.key])
      if (!Number.isInteger(n) || n < 1 || n > f.max) next[f.key] = `Enter a whole number from 1 to ${f.max}.`
      else parsed[f.key] = n
    }
    setErrors(next)
    if (Object.keys(next).length) return
    updateFocusSettings(parsed)
    toast('Timer settings saved', {
      tone: 'success',
      description: timer.status === 'idle' ? `Focus rounds are now ${parsed.focusMins} minutes.` : 'New lengths apply from the next round.',
    })
    onClose()
  }

  return (
    <Dialog
      open
      onClose={onClose}
      size="sm"
      title="Focus timer settings"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="focus-settings-form">
            Save settings
          </Button>
        </>
      }
    >
      <form id="focus-settings-form" onSubmit={submit} noValidate className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-4">
          {FIELDS.map((f) => (
            <Field key={f.key} label={f.label} error={errors[f.key]}>
              {(id) => (
                <Input
                  id={id}
                  inputMode="numeric"
                  className="tnum"
                  value={draft[f.key]}
                  onChange={(e) => setDraft({ ...draft, [f.key]: e.target.value })}
                  aria-invalid={!!errors[f.key]}
                />
              )}
            </Field>
          ))}
        </div>
        <div className="flex flex-col gap-3 border-t border-line-soft pt-4">
          <Switch checked={sound} onChange={setSound} label="Play a chime" description="A short sound when a focus round or break ends." />
          <Button
            variant="ghost"
            size="sm"
            className="self-start"
            icon={<Volume2 className="size-4" />}
            onClick={() => {
              unlockAudio()
              beep('focus')
            }}
          >
            Play test chime
          </Button>
        </div>
      </form>
    </Dialog>
  )
}
