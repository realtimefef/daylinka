import { Camera, RotateCcw, Trash2 } from 'lucide-react'
import { AppFrame } from '../../../../blocks'
import { FakeButton, Floating, Mock, MockTabs, Pill } from '../kit'
import { OsMark } from '../glyphs'
import { planById, usd } from './pricing'

const snaps = [
  { name: 'Nightly', when: 'Today at 03:00', size: 118 },
  { name: 'Before driver update', when: '6 days ago', size: 112 },
  { name: 'Fresh install with design tools', when: '139 days ago', size: 64 },
]

/** A machine's snapshots tab, with the resize confirmation over it. */
export function SnapshotsMock() {
  const from = planById('pro')
  const to = planById('gpu')
  const rows: [string, string, string][] = [
    ['Processors', `${from.vcpu} vCPU`, `${to.vcpu} vCPU`],
    ['Memory', `${from.ramGb} GB`, `${to.ramGb} GB`],
    ['Disk', `${from.storageGb} GB`, `${to.storageGb} GB`],
    ['Graphics', 'None', to.gpu ?? 'None'],
    ['Always on', `${usd(from.price)}/mo`, `${usd(to.price)}/mo`],
  ]
  return (
    <div className="relative">
      <AppFrame path="/app/pcs">
        <Mock className="p-4 sm:p-5">
          <div className="flex items-center gap-2.5">
            <OsMark os="windows11" size={30} />
            <div className="min-w-0 flex-1">
              <p className="heading truncate text-[15px] text-ink">Studio workstation</p>
              <p className="truncate text-[11.5px] text-ink-3">Windows 11, Pro, Frankfurt, owned by Megan Taylor</p>
            </div>
            <Pill status="running" label="Running" />
          </div>
          <MockTabs className="mt-4" items={['Overview', 'Snapshots', 'Usage and cost', 'Settings']} active="Snapshots" />
          <div className="mt-4 flex items-center justify-between gap-3">
            <p className="max-w-[34ch] text-[11.5px] leading-snug text-ink-3">Take one before updates or big changes, so you can roll the whole disk back.</p>
            <FakeButton variant="primary" icon={Camera}>
              Take a snapshot
            </FakeButton>
          </div>
          <ul className="mt-3 divide-y divide-line-soft rounded-[var(--radius-panel)] border border-line">
            {snaps.map((s) => (
              <li key={s.name} className="flex items-center gap-3 px-3.5 py-2.5">
                <Camera className="size-4 shrink-0 text-ink-3" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[12.5px] font-medium text-ink">{s.name}</span>
                  <span className="tnum block text-[11px] text-ink-3">
                    {s.when}, {s.size} GB
                  </span>
                </span>
                <FakeButton icon={RotateCcw} size="xs">
                  Restore
                </FakeButton>
                <Trash2 className="hidden size-3.5 text-ink-3 sm:block" />
              </li>
            ))}
          </ul>
        </Mock>
      </AppFrame>
      <Mock className="absolute -bottom-14 right-3 hidden w-[300px] md:block lg:-right-5">
        <Floating className="p-4">
          <p className="heading text-[13.5px] text-ink">Resize to {to.name}?</p>
          <table className="mt-2.5 w-full text-[11.5px]">
            <tbody>
              {rows.map(([k, a, b]) => (
                <tr key={k} className="border-t border-line-soft">
                  <td className="py-1.5 text-ink-3">{k}</td>
                  <td className="tnum py-1.5 text-ink-2">{a}</td>
                  <td className="tnum py-1.5 text-right font-medium text-ink">{b}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-2.5 text-[11.5px] leading-snug text-ink-2">Studio workstation restarts to apply the new size. Save open work first.</p>
          <div className="mt-3 flex justify-end gap-1.5">
            <FakeButton>Cancel</FakeButton>
            <FakeButton variant="primary">Resize and restart</FakeButton>
          </div>
        </Floating>
      </Mock>
    </div>
  )
}
