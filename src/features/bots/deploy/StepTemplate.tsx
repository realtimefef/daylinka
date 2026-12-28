import type { BotTemplate } from '@/store/compute'
import { cn } from '@/lib/utils'
import { TEMPLATES, TEMPLATE_ORDER } from '../botMeta'
import { TemplateIcon } from '../TemplateIcon'
import type { BotDraft, Errors } from './draft'

export function StepTemplate({ draft, onPick, errors }: { draft: BotDraft; onPick: (t: BotTemplate) => void; errors: Errors }) {
  return (
    <fieldset>
      <legend className="mb-1 text-[13.5px] text-ink-3">Pick what you’re building. It sets a runtime, start command and schedule you can change in the next steps.</legend>
      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2" role="radiogroup" aria-label="Template" aria-invalid={!!errors.template}>
        {TEMPLATE_ORDER.map((t) => {
          const info = TEMPLATES[t]
          const selected = draft.template === t
          return (
            <label
              key={t}
              className={cn(
                'flex cursor-pointer items-start gap-3 rounded-[var(--radius-control)] border p-3 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-night',
                selected ? 'border-night bg-night-soft/60' : 'border-line hover:border-ink-3/40',
              )}
            >
              <input type="radio" name="bot-template" value={t} checked={selected} onChange={() => onPick(t)} className="sr-only" />
              <TemplateIcon template={t} size={36} />
              <span className="min-w-0">
                <span className="block text-[14px] font-medium text-ink">{info.label}</span>
                <span className="block text-[12.5px] leading-snug text-ink-3">{info.description}</span>
              </span>
            </label>
          )
        })}
      </div>
      {errors.template && (
        <p className="mt-3 text-[12.5px] text-critical-text" role="alert">
          {errors.template}
        </p>
      )}
    </fieldset>
  )
}
