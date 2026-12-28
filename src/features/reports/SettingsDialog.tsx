import { useEffect, useState } from 'react'
import { Button, Checkbox, Dialog, Field, Input, toast } from '@/components/ui'
import { fmtClock, parseClock } from '@/lib/utils'
import { useReports } from '@/store/reports'
import { useTeam } from '@/store/team'
import { MemberAvatar } from './MemberAvatar'
import { WeekdayPicker } from './WeekdayPicker'

/** Due time, report days and who is excluded. */
export function SettingsDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const settings = useReports((s) => s.settings)
  const updateSettings = useReports((s) => s.updateSettings)
  const members = useTeam((s) => s.members)
  const [dueBy, setDueBy] = useState(fmtClock(settings.dueBy))
  const [days, setDays] = useState(settings.days)
  const [excluded, setExcluded] = useState(settings.excluded)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!open) return
    setDueBy(fmtClock(settings.dueBy))
    setDays(settings.days)
    setExcluded(settings.excluded)
    setError('')
  }, [open, settings])

  const save = () => {
    if (!days.length) return setError('Pick at least one day, or reports will never be expected.')
    updateSettings({ dueBy: parseClock(dueBy), days, excluded })
    toast('Report settings saved', { tone: 'success', description: `Reports are due by ${dueBy}.` })
    onClose()
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Report settings"
      description="These apply to everyone in the workspace."
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={save}>Save settings</Button>
        </>
      }
    >
      <div className="flex flex-col gap-6">
        <Field label="Due by" hint="After this time, missing reports are marked late and reminders can go out.">
          {(id) => <Input id={id} type="time" value={dueBy} onChange={(e) => e.target.value && setDueBy(e.target.value)} className="tnum w-40" />}
        </Field>
        <div className="flex flex-col gap-1.5">
          <p className="text-[13px] font-medium text-ink-2">Days reports are expected</p>
          <WeekdayPicker label="Days reports are expected" value={days} onChange={setDays} />
          {error && (
            <p role="alert" className="text-[12.5px] text-critical-text">
              {error}
            </p>
          )}
        </div>
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1.5 text-[13px] font-medium text-ink-2">Who sends reports</legend>
          <p className="-mt-1 mb-1 text-[12.5px] text-ink-3">Clear someone to stop expecting reports from them, like guests or people on leave.</p>
          <ul className="grid grid-cols-1 gap-x-4 gap-y-2 sm:grid-cols-2">
            {members.map((m) => (
              <li key={m.id} className="flex items-center gap-2">
                <MemberAvatar member={m} size={22} />
                <Checkbox
                  checked={!excluded.includes(m.id)}
                  onChange={(on) => setExcluded(on ? excluded.filter((x) => x !== m.id) : [...excluded, m.id])}
                  label={<span className="text-ink">{m.name}</span>}
                />
              </li>
            ))}
          </ul>
        </fieldset>
      </div>
    </Dialog>
  )
}
