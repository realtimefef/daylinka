import { useId } from 'react'
import type { BotTemplate, PcOs } from '@/store/compute'
import { cn } from '@/lib/utils'
import { BOT_TEMPLATES, OS_INFO } from './catalog'

/** Bot template glyph on a soft tile in the template's color, as the bot runner draws it. */
export function TemplateGlyph({ template, size = 32, className }: { template: BotTemplate; size?: number; className?: string }) {
  const info = BOT_TEMPLATES[template]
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

/** Neutral system glyph: a window frame for Windows, a shell prompt for Linux. No vendor marks. */
export function OsMark({ os, size = 36, className }: { os: PcOs; size?: number; className?: string }) {
  const info = OS_INFO[os]
  return (
    <span className={cn('inline-grid shrink-0 place-items-center rounded-[9px]', className)} style={{ width: size, height: size, background: info.tint }} aria-hidden>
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

/** Dusk sky behind the desktop mockup: deep night with two soft light bands. Always dark. */
export function DuskWallpaper() {
  const id = useId().replace(/:/g, '')
  return (
    <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#081033" />
          <stop offset="0.55" stopColor="#1b2a6b" />
          <stop offset="1" stopColor="#3b2b9a" />
        </linearGradient>
        <linearGradient id={`${id}-warm`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#f2a93b" stopOpacity="0" />
          <stop offset="0.45" stopColor="#f2a93b" stopOpacity="0.8" />
          <stop offset="1" stopColor="#e87ba4" stopOpacity="0.2" />
        </linearGradient>
        <linearGradient id={`${id}-cool`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#86b6ef" stopOpacity="0.05" />
          <stop offset="0.6" stopColor="#86b6ef" stopOpacity="0.5" />
          <stop offset="1" stopColor="#6250d6" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={`${id}-glow`} cx="0.68" cy="0.62" r="0.5">
          <stop offset="0" stopColor="#f2a93b" stopOpacity="0.3" />
          <stop offset="1" stopColor="#f2a93b" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="1600" height="900" fill={`url(#${id}-sky)`} />
      <rect width="1600" height="900" fill={`url(#${id}-glow)`} />
      <path d="M-100 640 C 300 520, 620 760, 980 560 S 1500 420, 1750 520 L 1750 600 C 1500 520, 1260 640, 980 650 S 380 640, -100 720 Z" fill={`url(#${id}-warm)`} />
      <path d="M-100 560 C 260 420, 700 640, 1040 470 S 1480 330, 1750 400 L 1750 430 C 1460 380, 1240 500, 1040 520 S 300 520, -100 610 Z" fill={`url(#${id}-cool)`} />
      {Array.from({ length: 32 }, (_, i) => (
        <circle key={i} cx={(i * 397) % 1600} cy={(i * 211) % 380} r={i % 5 === 0 ? 1.6 : 1} fill="white" opacity={0.15 + (i % 4) * 0.1} />
      ))}
    </svg>
  )
}
