import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'
import { STEPS } from './draft'

/** Numbered wizard steps. Steps already reached can be revisited. */
export function WizardSteps({ current, reached, onGo }: { current: number; reached: number; onGo: (i: number) => void }) {
  return (
    <nav aria-label="Deploy steps" className="hidden lg:block">
      <ol className="flex flex-col gap-1">
        {STEPS.map((s, i) => {
          const done = i < current || (i <= reached && i !== current)
          const active = i === current
          return (
            <li key={s.id}>
              <button
                type="button"
                onClick={() => onGo(i)}
                disabled={i > reached}
                aria-current={active ? 'step' : undefined}
                className={cn(
                  'flex w-full items-center gap-3 rounded-md px-2 py-2 text-left text-[13.5px] transition-colors disabled:cursor-default',
                  active ? 'bg-night-soft font-medium text-ink' : i <= reached ? 'text-ink-2 hover:bg-ink/5' : 'text-ink-3',
                )}
              >
                <span
                  className={cn(
                    'tnum grid size-6 shrink-0 place-items-center rounded-full border text-[12px] font-semibold',
                    active ? 'border-night bg-night-fill text-white' : done ? 'border-night text-night' : 'border-line text-ink-3',
                  )}
                  aria-hidden
                >
                  {done && !active ? <Check className="size-3.5" /> : i + 1}
                </span>
                {s.label}
              </button>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
