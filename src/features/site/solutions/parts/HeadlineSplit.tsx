import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { Checklist, type Tone } from '../../blocks'
import { cn } from '@/lib/utils'

/**
 * Text and visual side by side, for a section that holds a single idea. Same rhythm as
 * Spotlight, but the title is the section's h2 so the heading outline stays in order.
 */
export function HeadlineSplit({
  title,
  text,
  points,
  visual,
  reverse,
  tone = 'light',
  link,
}: {
  title: string
  text: ReactNode
  points?: ReactNode[]
  visual: ReactNode
  reverse?: boolean
  tone?: Tone
  link?: { to: string; label: string }
}) {
  const dark = tone === 'dark'
  return (
    <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-16">
      <div className={cn(reverse && 'lg:order-2')}>
        <h2 className={cn('display max-w-[18ch] text-[32px] sm:text-[42px]', dark ? 'text-white' : 'text-ink')}>{title}</h2>
        <div className={cn('mt-5 max-w-[54ch] text-[16px] leading-relaxed', dark ? 'text-white/70' : 'text-ink-2')}>{text}</div>
        {points && points.length > 0 && <Checklist items={points} tone={tone} className="mt-6" />}
        {link && (
          <Link to={link.to} className={cn('mt-6 inline-flex items-center gap-1 text-[14.5px] font-semibold hover:underline', dark ? 'text-dawn' : 'text-night')}>
            {link.label}
            <ArrowUpRight className="size-4" aria-hidden />
          </Link>
        )}
      </div>
      <div className={cn(reverse && 'lg:order-1')}>{visual}</div>
    </div>
  )
}
