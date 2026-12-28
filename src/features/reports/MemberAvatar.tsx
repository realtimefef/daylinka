import { SERIES } from '@/components/charts/Charts'
import { Avatar } from '@/components/ui'
import type { TeamMember } from '@/store/team'

/** Avatar in the member's own chart color, so a person looks the same everywhere. */
export function MemberAvatar({ member, size = 32, className }: { member: Pick<TeamMember, 'name' | 'color'> | undefined; size?: number; className?: string }) {
  if (!member) return <Avatar name="?" size={size} color="var(--color-ink-3)" className={className} />
  return <Avatar name={member.name} size={size} color={SERIES[member.color % SERIES.length]} className={className} />
}
