import type { BotTemplate } from '@/store/compute'
import { cn } from '@/lib/utils'
import { TEMPLATES } from './botMeta'

/** Template glyph on a soft tile tinted with the template's series color. Decorative: pair with a label. */
export function TemplateIcon({ template, size = 32, className }: { template: BotTemplate; size?: number; className?: string }) {
  const info = TEMPLATES[template]
  return (
    <span
      aria-hidden
      className={cn('inline-grid shrink-0 place-items-center rounded-[8px]', className)}
      style={{ width: size, height: size, color: info.color, background: `color-mix(in oklab, ${info.color} 15%, transparent)` }}
    >
      <info.icon style={{ width: size * 0.5, height: size * 0.5 }} strokeWidth={2} />
    </span>
  )
}
