import { Hash, UserRoundCog } from 'lucide-react'
import type { BotTemplate } from '@/store/compute'
import { TemplateGlyph } from '../glyphs'
import { AppFrame } from '../../../../blocks'
import { Face, FakeButton, Floating, Mock, MockSegmented, Pill, Tick } from '../kit'
import { PEOPLE, type PersonId } from '../people'

const groups: { owner: PersonId; bots: { name: string; template: BotTemplate; status: 'running' | 'warning' | 'failed'; label: string; picked: boolean }[] }[] = [
  {
    owner: 'ryan',
    bots: [
      { name: 'price-watcher', template: 'scraper', status: 'warning', label: 'Recovered', picked: true },
      { name: 'Webhook relay', template: 'api', status: 'running', label: 'Running', picked: true },
    ],
  },
  { owner: 'abigail', bots: [{ name: 'Report builder', template: 'cron', status: 'failed', label: 'Failed', picked: false }] },
  { owner: 'tomas', bots: [{ name: 'Support bot', template: 'discord', status: 'running', label: 'Running', picked: false }] },
]

/** Bots grouped by the person who answers for them, two picked for a bulk hand-over. */
export function OwnersMock() {
  return (
    <div className="relative">
      <AppFrame path="/app/bots">
        <Mock className="bg-paper p-4 sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <p className="heading text-[15px] text-ink">Bot runner</p>
            <MockSegmented items={['All bots', 'By owner']} active={1} />
          </div>
          <div className="mt-3 overflow-hidden rounded-[var(--radius-panel)] border border-line bg-surface">
            <div className="flex flex-wrap items-center gap-1.5 border-b border-line-soft bg-night-soft px-3.5 py-2">
              <span className="mr-1 text-[12px] font-semibold text-night">2 selected</span>
              <FakeButton size="xs">Restart</FakeButton>
              <FakeButton size="xs">Stop</FakeButton>
              <FakeButton icon={UserRoundCog} size="xs">
                Assign owner
              </FakeButton>
            </div>
            {groups.map((g) => (
              <div key={g.owner} className="border-b border-line-soft last:border-0">
                <div className="flex items-center gap-2.5 px-3.5 pb-1 pt-3">
                  <Face id={g.owner} size={24} />
                  <p className="min-w-0 truncate text-[12.5px]">
                    <span className="font-semibold text-ink">{PEOPLE[g.owner].name}</span>
                    <span className="text-ink-3">, {PEOPLE[g.owner].title.toLowerCase()}</span>
                  </p>
                  <span className="tnum ml-auto text-[11.5px] text-ink-3">
                    {g.bots.length} {g.bots.length === 1 ? 'bot' : 'bots'}
                  </span>
                </div>
                <ul className="pb-1.5">
                  {g.bots.map((b) => (
                    <li key={b.name} className={b.picked ? 'flex items-center gap-2.5 bg-night-soft/40 px-3.5 py-1.5' : 'flex items-center gap-2.5 px-3.5 py-1.5'}>
                      <Tick on={b.picked} />
                      <TemplateGlyph template={b.template} size={24} />
                      <span className="min-w-0 flex-1 truncate text-[12.5px] font-medium text-ink">{b.name}</span>
                      <Pill status={b.status} label={b.label} />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Mock>
      </AppFrame>
      <Mock className="absolute -bottom-12 right-3 hidden w-[310px] sm:block lg:-right-5">
        <Floating className="p-3.5">
          <p className="flex items-center gap-1 text-[12px] font-semibold text-ink">
            <Hash className="size-3.5 text-ink-3" />
            alerts
          </p>
          <div className="mt-2.5 flex gap-2.5">
            <span className="grid size-7 shrink-0 place-items-center rounded-md bg-night-fill text-[11px] font-bold text-white">B</span>
            <div className="min-w-0 text-[12px] leading-snug">
              <p>
                <span className="font-semibold text-ink">Bot runner</span>
                <span className="tnum ml-1.5 text-ink-3">21:00</span>
              </p>
              <p className="mt-0.5 text-ink-2">
                Report builder crashed (SMTP authentication failed) and is stopped. Owner: Abigail Brooks. Alerted: Abigail Brooks, Alex Morgan.
              </p>
            </div>
          </div>
        </Floating>
      </Mock>
    </div>
  )
}
