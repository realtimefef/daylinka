import { useId, type ReactNode } from 'react'
import { Segmented } from '@/components/ui'
import { fmtMoney } from '@/lib/utils'
import { RegionPicker } from '@/features/pcs/RegionPicker'
import { CPU_OPTIONS, MEMORY_OPTIONS, fmtCpu, fmtMemory, monthlyBotCost } from '../botMeta'
import { EnvEditor } from '../EnvEditor'
import { draftSchedule, type BotDraft, type Errors } from './draft'

function Group({ title, hint, children, id }: { title: string; hint?: string; children: ReactNode; id: string }) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-2.5">
      <div>
        <h3 id={id} className="text-[13.5px] font-medium text-ink">
          {title}
        </h3>
        {hint && <p className="text-[12.5px] text-ink-3">{hint}</p>}
      </div>
      {children}
    </section>
  )
}

export function StepResources({ draft, set, errors }: { draft: BotDraft; set: (patch: Partial<BotDraft>) => void; errors: Errors }) {
  const id = useId()
  const cost = monthlyBotCost(draft.memoryMb, draft.cpuShare, draftSchedule(draft))
  return (
    <div className="flex flex-col gap-7">
      <Group
        id={`${id}-env`}
        title="Environment variables"
        hint="Your code reads these at start. Mark tokens and passwords as secret: they’re encrypted and hidden after you deploy."
      >
        <EnvEditor idPrefix={id} value={draft.envVars} onChange={(envVars) => set({ envVars })} errors={errors.env} />
      </Group>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <Group id={`${id}-mem`} title="Memory" hint="The bot restarts if it goes over.">
          <div className="max-w-full overflow-x-auto">
            <Segmented<string>
              label="Memory"
              value={String(draft.memoryMb)}
              onChange={(v) => set({ memoryMb: Number(v) })}
              items={MEMORY_OPTIONS.map((m) => ({ value: String(m), label: fmtMemory(m) }))}
            />
          </div>
        </Group>
        <Group id={`${id}-cpu`} title="CPU share" hint="Most chat bots are fine with half a vCPU.">
          <Segmented<string>
            label="CPU share"
            value={String(draft.cpuShare)}
            onChange={(v) => set({ cpuShare: Number(v) })}
            items={CPU_OPTIONS.map((c) => ({ value: String(c), label: fmtCpu(c) }))}
            className="self-start"
          />
        </Group>
      </div>

      <Group id={`${id}-region`} title="Region" hint="Run it close to the services it talks to.">
        <RegionPicker name="bot-region" value={draft.region} onChange={(region) => set({ region })} />
      </Group>

      <p className="tnum rounded-[var(--radius-control)] bg-paper px-4 py-3 text-[13.5px] text-ink-2">
        About <span className="font-semibold text-ink">{fmtMoney(cost)} a month</span> at these settings
        {draft.scheduleMode === 'always' ? ', running around the clock.' : ', billed only while runs are in progress.'}
      </p>
    </div>
  )
}
