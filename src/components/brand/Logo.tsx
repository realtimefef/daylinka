import { Link } from 'react-router-dom'
import { cn } from '@/lib/utils'

export function LogoMark({ size = 28, className }: { size?: number; className?: string }) {
  return (
    <img
      src="/daylinka-mark.webp"
      width={size}
      height={size}
      className={cn('shrink-0 object-contain', className)}
      alt=""
      aria-hidden="true"
    />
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
