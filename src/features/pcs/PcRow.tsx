import type { MouseEvent } from 'react'
import { Camera, MonitorPlay, MoreHorizontal, PanelRightOpen, Play, RotateCw, Scaling, Square, Trash2 } from 'lucide-react'
import { Button, ButtonLink, IconButton } from '@/components/ui'
import { MenuItem, Popover } from '@/components/ui/Popover'
import { MemberAvatar, useMemberMap } from '@/features/bots/people'
import type { CloudPc } from '@/store/compute'
import { useMe, type TeamMember } from '@/store/team'
import { cn, fmtMoney } from '@/lib/utils'
import { OsGlyph } from './OsGlyph'
import { PcMeters } from './PcMeters'
import { OS_INFO, describePower, describeSize } from './pcMeta'
import { pcActions } from './pcActions'
import { PcStatusPill, uptimeText } from './pcStatus'

export interface RowHandlers {
  onOpen: (id: string) => void
  onSnapshot: (id: string) => void
  onResize: (id: string) => void
  onDelete: (id: string) => void
}

/** Grid template shared by the list header and every row on wide screens. */
export const ROW_GRID =
  'xl:grid xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1.25fr)_minmax(0,0.95fr)_minmax(0,1fr)_minmax(120px,0.8fr)_232px] xl:items-center xl:gap-5'

export function PcPowerButtons({ pc, size = 'sm' }: { pc: CloudPc; size?: 'sm' | 'md' }) {
  if (pc.status === 'running') {
    return (
      <>
        <ButtonLink to={`/desktop/${pc.id}`} size={size} icon={<MonitorPlay className="size-4" />}>
          Connect
        </ButtonLink>
        <Button variant="secondary" size={size} icon={<Square className="size-3.5" />} onClick={() => pcActions.stop(pc)}>
          Stop
        </Button>
      </>
    )
  }
  if (pc.status === 'stopped') {
    return (
      <Button variant="secondary" size={size} icon={<Play className="size-4" />} onClick={() => pcActions.start(pc)}>
        Start
      </Button>
    )
  }
  return (
    <Button variant="secondary" size={size} loading disabled>
      {pc.status === 'starting' ? 'Starting' : 'Stopping'}
    </Button>
  )
}

/** Owner avatar and name, with how many others can connect. */
function OwnerLine({ pc }: { pc: CloudPc }) {
  const members = useMemberMap()
  const me = useMe()
  const owner = pc.ownerId ? members.get(pc.ownerId) : undefined
  const shared = pc.sharedWith.map((id) => members.get(id)).filter((m): m is TeamMember => !!m)
  return (
    <p className="mt-1 flex min-w-0 items-center gap-1.5 text-[12.5px]">
      {owner ? (
        <>
          <MemberAvatar member={owner} size={16} />
          <span className="truncate text-ink-2">{owner.id === me.id ? 'You' : owner.name}</span>
        </>
      ) : (
        <span className="text-ink-3">No owner</span>
      )}
      {shared.length > 0 && (
        <span className="tnum shrink-0 text-ink-3" title={`Shared with ${shared.map((m) => m.name).join(', ')}`}>
          +{shared.length} shared
        </span>
      )}
    </p>
  )
}

function RowMenu({ pc, handlers }: { pc: CloudPc; handlers: RowHandlers }) {
  return (
    <Popover
      trigger={({ open, toggle }) => (
        <IconButton label={`More actions for ${pc.name}`} size="icon-sm" aria-expanded={open} onClick={toggle}>
          <MoreHorizontal className="size-4" />
        </IconButton>
      )}
    >
      {(close) => (
        <>
          <MenuItem icon={<PanelRightOpen className="size-4" />} onClick={() => (close(), handlers.onOpen(pc.id))}>
            Open details
          </MenuItem>
          {pc.status === 'running' && (
            <MenuItem icon={<RotateCw className="size-4" />} onClick={() => (close(), pcActions.restart(pc))}>
              Restart
            </MenuItem>
          )}
          <MenuItem icon={<Camera className="size-4" />} onClick={() => (close(), handlers.onSnapshot(pc.id))}>
            Take snapshot
          </MenuItem>
          <MenuItem icon={<Scaling className="size-4" />} onClick={() => (close(), handlers.onResize(pc.id))}>
            Resize
          </MenuItem>
          <div className="my-1 h-px bg-line-soft" />
          <MenuItem danger icon={<Trash2 className="size-4" />} onClick={() => (close(), handlers.onDelete(pc.id))}>
            Delete PC
          </MenuItem>
        </>
      )}
    </Popover>
  )
}

export function PcRow({ pc, now, handlers }: { pc: CloudPc; now: Date; handlers: RowHandlers }) {
  const uptime = uptimeText(pc, now)
  const openFromRow = (e: MouseEvent<HTMLLIElement>) => {
    if ((e.target as HTMLElement).closest('a, button, input, select, [role="menu"]')) return
    handlers.onOpen(pc.id)
  }

  return (
    <li onClick={openFromRow} className={cn('flex cursor-pointer flex-col gap-3 px-4 py-4 transition-colors hover:bg-paper/60 sm:px-5', ROW_GRID)}>
      <div className="flex min-w-0 items-center gap-3">
        <OsGlyph os={pc.os} size={38} />
        <div className="min-w-0">
          <button
            type="button"
            onClick={() => handlers.onOpen(pc.id)}
            className="block max-w-full truncate text-left text-[14.5px] font-semibold text-ink hover:underline"
          >
            {pc.name}
          </button>
          <p className="truncate text-[12.5px] text-ink-3">{OS_INFO[pc.os].label}</p>
          <OwnerLine pc={pc} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-4 xl:contents">
        <div className="min-w-0">
          <p className="tnum text-[13px] text-ink">{describeSize(pc.size)}</p>
          <p className="truncate text-[12.5px] text-ink-3">{pc.region}</p>
        </div>
        <div className="min-w-0">
          <PcStatusPill pc={pc} />
          <p className={cn('tnum mt-1 truncate text-[12.5px]', uptime.live ? 'text-ink-2' : 'text-ink-3')}>
            {uptime.live ? `Up ${uptime.text}` : uptime.text}
          </p>
        </div>
        <div className="min-w-0">
          <p className="truncate text-[13px] text-ink">{describePower(pc.power)}</p>
          <p className="tnum text-[12.5px] text-ink-3">{fmtMoney(pc.monthlyCost)}/mo</p>
        </div>
        <PcMeters pc={pc} className="min-w-0 self-center" />
      </div>

      <div className="flex items-center gap-2 xl:justify-end" onClick={(e) => e.stopPropagation()}>
        <PcPowerButtons pc={pc} />
        <span className="ml-auto xl:ml-0">
          <RowMenu pc={pc} handlers={handlers} />
        </span>
      </div>
    </li>
  )
}
