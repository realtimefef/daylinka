import type { MouseEvent } from 'react'
import { PanelRightOpen, Play, RotateCw, Square } from 'lucide-react'
import { Sparkline, SERIES } from '@/components/charts/Charts'
import { IconButton, StatusPill } from '@/components/ui'
import type { Bot } from '@/store/compute'
import type { TeamMember } from '@/store/team'
import { cn } from '@/lib/utils'
import { RUNTIMES, TEMPLATES, botStatus, scheduleText, statusDetail } from './botMeta'
import { botActions } from './botActions'
import { MemberChip } from './people'
import { useBotSeries } from './sim'
import { TemplateIcon } from './TemplateIcon'

function CpuCell({ bot }: { bot: Bot }) {
  const s = useBotSeries(bot.id)
  const recent = s.cpu.slice(-30)
  const now = recent[recent.length - 1] ?? 0
  const off = bot.status === 'stopped' || bot.status === 'failed'
  return (
    <div className="flex items-center gap-2">
      <div className="w-16 shrink-0">{recent.length > 1 && <Sparkline values={recent} color={off ? 'var(--color-line)' : SERIES[0]} height={22} />}</div>
      <span className="tnum w-9 text-right text-[12.5px] text-ink-2">{off ? 'Off' : `${Math.round(now)}%`}</span>
    </div>
  )
}

export function BotPowerButtons({ bot, size = 'icon-sm' }: { bot: Bot; size?: 'icon' | 'icon-sm' }) {
  const live = bot.status === 'running' || bot.status === 'starting'
  return (
    <>
      {live ? (
        <IconButton size={size} label={`Stop ${bot.name}`} onClick={() => botActions.stop(bot)}>
          <Square className="size-3.5" />
        </IconButton>
      ) : (
        <IconButton size={size} label={`Start ${bot.name}`} onClick={() => botActions.start(bot)}>
          <Play className="size-4" />
        </IconButton>
      )}
      <IconButton size={size} label={`Restart ${bot.name}`} disabled={bot.status !== 'running'} onClick={() => botActions.restart(bot)} className="disabled:opacity-30">
        <RotateCw className="size-4" />
      </IconButton>
    </>
  )
}

export function BotTableRow({
  bot,
  now,
  owner,
  meId,
  selected,
  onSelect,
  onOpen,
}: {
  bot: Bot
  now: Date
  owner?: TeamMember
  meId?: string
  selected: boolean
  onSelect: (checked: boolean) => void
  onOpen: () => void
}) {
  const st = botStatus(bot, now)
  const detail = statusDetail(bot, now)
  const openFromRow = (e: MouseEvent<HTMLTableRowElement>) => {
    if ((e.target as HTMLElement).closest('a, button, input, select, label')) return
    onOpen()
  }
  return (
    <tr onClick={openFromRow} className={cn('cursor-pointer transition-colors', selected ? 'bg-night-soft/50' : 'hover:bg-paper/70')}>
      <td className="w-10 py-3 pl-4 pr-1 sm:pl-5">
        <input
          type="checkbox"
          checked={selected}
          onChange={(e) => onSelect(e.target.checked)}
          aria-label={`Select ${bot.name}`}
          className="size-4 rounded border-line accent-[var(--color-night)]"
        />
      </td>
      <td className="max-w-[220px] px-3 py-3">
        <div className="flex min-w-0 items-center gap-3">
          <TemplateIcon template={bot.template} size={32} />
          <div className="min-w-0">
            <button type="button" onClick={onOpen} className="block max-w-full truncate text-left text-[14px] font-semibold text-ink hover:underline">
              {bot.name}
            </button>
            <p className="truncate text-[12.5px] text-ink-3">
              <span className="hidden sm:inline">{TEMPLATES[bot.template].label}</span>
              <span className="sm:hidden">{scheduleText(bot.schedule)}</span>
            </p>
          </div>
        </div>
      </td>
      <td className="px-3 py-3">
        <StatusPill status={st.status} label={st.label} />
        <p className="tnum mt-1 max-w-[190px] truncate text-[12.5px] text-ink-3" title={detail}>
          {detail}
        </p>
      </td>
      <td className="hidden px-3 py-3 text-[13px] text-ink-2 xl:table-cell">{RUNTIMES[bot.runtime]}</td>
      <td className="hidden max-w-[200px] px-3 py-3 text-[13px] text-ink sm:table-cell">{scheduleText(bot.schedule)}</td>
      <td className="hidden max-w-[180px] px-3 py-3 md:table-cell">
        <MemberChip member={owner} meId={meId} />
      </td>
      <td className="hidden px-3 py-3 text-[13px] text-ink-2 lg:table-cell">{bot.region}</td>
      <td className="hidden px-3 py-3 lg:table-cell">
        <CpuCell bot={bot} />
      </td>
      <td className="py-3 pl-2 pr-4 sm:pr-5">
        <div className="flex items-center justify-end gap-0.5">
          <BotPowerButtons bot={bot} />
          <IconButton size="icon-sm" label={`Open ${bot.name}`} onClick={onOpen}>
            <PanelRightOpen className="size-4" />
          </IconButton>
        </div>
      </td>
    </tr>
  )
}
