import type { Scale } from '@/store/daily'
import { ENERGY_LABELS, MOOD_LABELS } from '../catalog'
import { cn } from '@/lib/utils'
import { Card, FakeButton, Mock } from '../kit'

const SCALE: Scale[] = [1, 2, 3, 4, 5]

function ScaleRow({ label, labels, value }: { label: string; labels: Record<Scale, string>; value: Scale }) {
  return (
    <div>
      <p className="text-[11px] font-medium text-ink-2">{label}</p>
      <div className="mt-1 grid grid-cols-5 gap-1">
        {SCALE.map((n) => (
          <span key={n} className={cn('truncate rounded-[var(--radius-control)] border px-1 py-1 text-center text-[10.5px]', n === value ? 'border-night bg-night-soft font-medium text-night' : 'border-line text-ink-2')}>
            {labels[n]}
          </span>
        ))}
      </div>
    </div>
  )
}

function Note({ label, text }: { label: string; text: string }) {
  return (
    <div>
      <p className="text-[11px] font-medium text-ink-2">{label}</p>
      <p className="mt-1 rounded-[var(--radius-control)] border border-line px-2.5 py-1.5 text-[12px] leading-snug text-ink">{text}</p>
    </div>
  )
}

const past: { day: string; mood: Scale; energy: Scale; note: string }[] = [
  { day: 'Fri, Oct 23', mood: 5, energy: 4, note: 'Demo went smoothly' },
  { day: 'Thu, Oct 22', mood: 3, energy: 2, note: 'Too many meetings' },
  { day: 'Wed, Oct 21', mood: 4, energy: 3, note: 'Two long focus rounds' },
]

/** The end-of-day review, with earlier reviews beside it. */
export function JournalMock() {
  return (
    <Mock className="grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)]">
      <Card className="flex flex-col gap-3 p-4">
        <p className="text-[12.5px] font-semibold text-ink">End-of-day review</p>
        <ScaleRow label="Mood" labels={MOOD_LABELS} value={4} />
        <ScaleRow label="Energy" labels={ENERGY_LABELS} value={3} />
        <Note label="What went well" text="Finished the saved cards form before lunch." />
        <Note label="Grateful for" text="Paige reviewing my pull request within the hour." />
        <Note label="Notes for tomorrow" text="Start the checkout tests before standup." />
        <div className="flex justify-end">
          <FakeButton variant="primary">Save review</FakeButton>
        </div>
      </Card>
      <Card className="hidden overflow-hidden sm:block">
        <p className="border-b border-line-soft px-3.5 py-2.5 text-[12px] font-semibold text-ink">Past reviews</p>
        <ul className="divide-y divide-line-soft">
          {past.map((p) => (
            <li key={p.day} className="px-3.5 py-2.5">
              <p className="text-[11.5px] font-medium text-ink">{p.day}</p>
              <p className="text-[10.5px] text-ink-3">
                {MOOD_LABELS[p.mood]} mood, {ENERGY_LABELS[p.energy].toLowerCase()}
              </p>
              <p className="mt-0.5 truncate text-[11px] text-ink-2">{p.note}</p>
            </li>
          ))}
        </ul>
      </Card>
    </Mock>
  )
}
