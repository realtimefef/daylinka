import type { PcOs } from '@/store/compute'
import { cn } from '@/lib/utils'
import { OS_INFO } from './pcMeta'

/**
 * Generic OS glyph: a tinted tile with a neutral shape (a window frame for the
 * desktop-style system, a shell prompt for the Linux family). No vendor marks.
 */
export function OsGlyph({ os, size = 36, className }: { os: PcOs; size?: number; className?: string }) {
  const info = OS_INFO[os]
  return (
    <span
      className={cn('inline-grid shrink-0 place-items-center rounded-[9px]', className)}
      style={{ width: size, height: size, background: info.tint }}
      aria-hidden
    >
      <svg width={size * 0.58} height={size * 0.58} viewBox="0 0 24 24" fill="none">
        {info.family === 'windows' ? (
          <>
            <rect x="3" y="4.5" width="18" height="15" rx="2.5" stroke="white" strokeWidth="1.8" />
            <path d="M3 9h18" stroke="white" strokeWidth="1.8" />
            <circle cx="6.2" cy="6.8" r="0.9" fill="white" />
            <circle cx="8.9" cy="6.8" r="0.9" fill="white" />
          </>
        ) : (
          <>
            <path d="M5 7.5l4.5 4.5L5 16.5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M12 17h7" stroke="white" strokeWidth="2" strokeLinecap="round" />
            {os === 'ubuntu2404' && <circle cx="18.5" cy="6" r="1.6" fill="white" fillOpacity=".85" />}
            {os === 'debian12' && <path d="M16 4.5a2.5 2.5 0 1 1 0 5" stroke="white" strokeOpacity=".85" strokeWidth="1.6" strokeLinecap="round" />}
            {os === 'fedora41' && <rect x="16.6" y="4.4" width="3.2" height="3.2" rx="0.8" fill="white" fillOpacity=".85" />}
          </>
        )}
      </svg>
    </span>
  )
}
