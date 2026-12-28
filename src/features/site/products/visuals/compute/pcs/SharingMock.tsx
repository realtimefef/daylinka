import { ChevronDown } from 'lucide-react'
import { Card, Mock, PersonChip, Tick, Toggle } from '../kit'
import type { PersonId } from '../people'

const people: { id: PersonId; on: boolean }[] = [
  { id: 'alex', on: true },
  { id: 'lena', on: true },
  { id: 'paige', on: false },
  { id: 'dana', on: false },
]

const access = [
  { label: 'Clipboard sync', text: 'Copy on this computer, paste on the cloud PC, and back.', on: true },
  { label: 'File transfer', text: 'Drag files into the desktop window to upload them.', on: true },
  { label: 'Audio', text: 'Play the cloud PC’s sound through this browser.', on: true },
  { label: 'Multiple monitors', text: 'Stretch the desktop across every screen you connect.', on: false },
]

/** Owner, sharing and what a browser connection may do, from a machine's settings. */
export function SharingMock() {
  return (
    <Mock>
      <Card className="divide-y divide-line-soft">
        <div className="p-4 sm:p-5">
          <p className="heading text-[14px] text-ink">Owner and sharing</p>
          <p className="text-[11.5px] text-ink-3">Who owns this machine and who else can open its desktop.</p>
          <p className="mt-3 text-[11.5px] font-medium text-ink-2">Owner</p>
          <span className="mt-1 flex items-center justify-between rounded-[var(--radius-control)] border border-line px-2.5 py-1.5 text-[12.5px]">
            <PersonChip id="megan" size={20} />
            <ChevronDown className="size-3.5 text-ink-3" />
          </span>
          <p className="mt-3 text-[11.5px] font-medium text-ink-2">People who can connect</p>
          <ul className="mt-1 grid grid-cols-1 gap-1 sm:grid-cols-2">
            {people.map((p) => (
              <li key={p.id} className="flex items-center gap-2.5 rounded-[var(--radius-control)] px-1.5 py-1 text-[12.5px]">
                <Tick on={p.on} />
                <PersonChip id={p.id} size={20} />
              </li>
            ))}
          </ul>
        </div>
        <div className="p-4 sm:p-5">
          <p className="heading text-[14px] text-ink">Access</p>
          <p className="text-[11.5px] text-ink-3">What a connection from this browser can do.</p>
          <ul className="mt-3 flex flex-col gap-3">
            {access.map((a) => (
              <li key={a.label} className="flex items-start gap-3">
                <Toggle on={a.on} className="mt-0.5" />
                <span className="min-w-0 text-[12.5px]">
                  <span className="block font-medium text-ink">{a.label}</span>
                  <span className="block text-[11.5px] text-ink-3">{a.text}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </Card>
    </Mock>
  )
}
