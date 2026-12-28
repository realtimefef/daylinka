import { cn, initials } from '@/lib/utils'
import { PRESENCE_LABEL, type Presence, type TeamMember } from '@/store/team'
import { memberColor, textOn } from '../lib/members'

/** Shape differs as well as color: solid for available states, a bar for busy, a hollow ring for offline. */
const DOT: Record<Presence, string> = {
  online: 'bg-good',
  away: 'bg-warn',
  busy: 'bg-critical',
  offline: 'bg-surface ring-[1.5px] ring-inset ring-ink-3',
}

/**
 * Presence dot. With `decorative` it hides from assistive tech because a visible
 * label sits next to it; otherwise it carries the label itself (and a tooltip).
 */
export function PresenceDot({ presence, decorative, className }: { presence: Presence; decorative?: boolean; className?: string }) {
  return (
    <span
      role={decorative ? undefined : 'img'}
      aria-hidden={decorative || undefined}
      aria-label={decorative ? undefined : PRESENCE_LABEL[presence]}
      title={PRESENCE_LABEL[presence]}
      className={cn('relative inline-grid size-2.5 shrink-0 place-items-center rounded-full', DOT[presence], className)}
    >
      {presence === 'busy' && <span className="h-[1.5px] w-1.5 rounded-full bg-white" />}
    </span>
  )
}

export function PresenceLabel({ presence, className }: { presence: Presence; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-1.5 text-[13px] text-ink-2', className)}>
      <PresenceDot presence={presence} decorative />
      {PRESENCE_LABEL[presence]}
    </span>
  )
}

/** Avatar in the member's color with an optional presence dot (the dot is labelled). */
export function MemberAvatar({
  member,
  size = 32,
  presence = true,
  className,
}: {
  member: Pick<TeamMember, 'name' | 'color' | 'presence'>
  size?: number
  presence?: boolean
  className?: string
}) {
  const bg = memberColor(member)
  return (
    <span className={cn('relative inline-flex shrink-0', className)}>
      <span
        aria-hidden
        className={cn('inline-grid place-items-center rounded-full font-semibold', textOn(bg))}
        style={{ width: size, height: size, fontSize: Math.round(size * 0.38), background: bg }}
      >
        {initials(member.name)}
      </span>
      {presence && (
        <span className="absolute -bottom-0.5 -right-0.5 grid place-items-center rounded-full bg-surface p-[2px]">
          <PresenceDot presence={member.presence} className={size < 28 ? 'size-2' : undefined} />
        </span>
      )}
    </span>
  )
}
