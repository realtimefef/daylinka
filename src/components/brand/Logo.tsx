import { Link } from 'react-router-dom'
import { cn } from '@/lib/utils'

export function LogoMark({ size = 28, className }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      className={cn('shrink-0', className)}
      role="img"
      aria-label="Daylinka"
    >
      <rect width="48" height="48" rx="14" fill="#351a3e" />
      <rect x="7" y="13" width="27" height="25" rx="7" fill="#fff6ec" />
      <path d="M15 10v8M26 10v8" stroke="#fff6ec" strokeWidth="4" strokeLinecap="round" />
      <path d="M13 24h4M22 24h4M13 31h4" stroke="#efb89f" strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="34" cy="31" r="10" fill="#ff8069" />
      <path d="M34 25v6l4 3" fill="none" stroke="#351a3e" strokeWidth="2.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function Logo({ to = '/', dark = false, className }: { to?: string; dark?: boolean; className?: string }) {
  return (
    <Link to={to} className={cn('inline-flex items-center gap-2.5', className)} aria-label="Daylinka home">
      <LogoMark size={32} />
      <span className={cn('whitespace-nowrap text-[19px] font-bold tracking-[-0.035em]', dark ? 'text-white' : 'text-ink')}>
        Daylinka
      </span>
    </Link>
  )
}
