import { RotateCw, Square, UserRound, X } from 'lucide-react'
import { Button } from '@/components/ui'
import { MenuItem, Popover } from '@/components/ui/Popover'
import type { Bot } from '@/store/compute'
import { useTeam } from '@/store/team'
import { botActions } from './botActions'
import { MemberAvatar } from './people'

/** Actions for the checked rows: restart, stop, hand to a new owner. */
export function BulkBar({ bots, onClear }: { bots: Bot[]; onClear: () => void }) {
  const members = useTeam((s) => s.members)
  return (
    <div role="region" aria-label="Bulk actions" className="flex flex-wrap items-center gap-2 border-b border-line-soft bg-night-soft px-4 py-2.5 sm:px-5">
      <p className="tnum mr-2 text-[13.5px] font-medium text-ink">
        {bots.length} {bots.length === 1 ? 'bot' : 'bots'} selected
      </p>
      <Button size="sm" variant="secondary" icon={<RotateCw className="size-3.5" />} onClick={() => botActions.restartMany(bots)}>
        Restart
      </Button>
      <Button size="sm" variant="secondary" icon={<Square className="size-3.5" />} onClick={() => botActions.stopMany(bots)}>
        Stop
      </Button>
      <Popover
        align="start"
        className="max-h-80 w-64 overflow-y-auto"
        trigger={({ open, toggle }) => (
          <Button size="sm" variant="secondary" icon={<UserRound className="size-3.5" />} aria-expanded={open} onClick={toggle}>
            Assign owner
          </Button>
        )}
      >
        {(close) => (
          <>
            {members.map((m) => (
              <MenuItem
                key={m.id}
                icon={<MemberAvatar member={m} size={22} />}
                onClick={() => {
                  close()
                  botActions.assignOwner(bots, m.id)
                }}
              >
                {m.name}
              </MenuItem>
            ))}
          </>
        )}
      </Popover>
      <Button size="sm" variant="ghost" icon={<X className="size-3.5" />} onClick={onClear} className="ml-auto">
        Clear selection
      </Button>
    </div>
  )
}
