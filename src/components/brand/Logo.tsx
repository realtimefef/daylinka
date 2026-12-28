import { Link } from 'react-router-dom'
import { cn } from '@/lib/utils'

export function LogoMark({ size = 28, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" className={className} aria-hidden>
      <rect width="32" height="32" rx="8" fill="var(--color-night-fill)" />
      <circle cx="16" cy="16" r="9" fill="none" stroke="#fff" strokeOpacity=".32" strokeWidth="3" />
      <path d="M16 7a9 9 0 0 1 8.4 12.2" fill="none" stroke="var(--color-dawn)" strokeWidth="3" strokeLinecap="round" />
      <circle cx="16" cy="16" r="2.2" fill="#fff" />
    </svg>
  )
}

export function Logo({ to = '/', dark = false, className }: { to?: string; dark?: boolean; className?: string }) {
  return (
    <Link to={to} className={cn('inline-flex items-center gap-2.5', className)} aria-label="Daylinka home">
      <LogoMark />
      {/* One word, two weights: the bold "Kairo" carries the mark, "Together" stays lighter so the long name fits the header */}
      <span className={cn('whitespace-nowrap text-[19px] tracking-[-0.02em] stretch-wide', dark ? 'text-white' : 'text-ink')}>
        <span className="font-bold">Kairo</span>
        <span className={cn('font-medium', dark ? 'text-white/75' : 'text-ink-2')}>Together</span>
      </span>
    </Link>
  )
}
