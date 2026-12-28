import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { cn } from '@/lib/utils'

/** A row of "read more" links from a landing section to the full pages. */
export function MoreLinks({ links, dark = false, className }: { links: { to: string; label: string }[]; dark?: boolean; className?: string }) {
  return (
    <ul className={cn('flex flex-wrap gap-x-6 gap-y-2', className)}>
      {links.map((l) => (
        <li key={l.to}>
          <Link to={l.to} className={cn('inline-flex items-center gap-1 text-[14.5px] font-semibold hover:underline', dark ? 'text-dawn' : 'text-night')}>
            {l.label}
            <ArrowUpRight className="size-4" aria-hidden />
          </Link>
        </li>
      ))}
    </ul>
  )
}
