import { X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { ChatPanel } from './ChatPanel'
import { CodePanel } from './code/CodePanel'
import { Whiteboard } from './board/Whiteboard'
import { useLive } from './liveStore'
import { PeoplePanel } from './PeoplePanel'
import { useRoom, type PanelTab } from './roomContext'
import { DarkIconButton } from './ui'

const TABS: { value: PanelTab; label: string }[] = [
  { value: 'chat', label: 'Chat' },
  { value: 'people', label: 'People' },
  { value: 'code', label: 'Code' },
  { value: 'board', label: 'Whiteboard' },
]

/** Right-hand panel on wide screens; a full-height sheet above the stage on small ones. */
export function SidePanel() {
  const { panel, setPanel, stage } = useRoom()
  const unread = useLive((s) => s.unread)
  const count = useLive((s) => Object.keys(s.peers).length + 1)
  if (!panel) return null
  const wide = panel === 'code' || panel === 'board'
  const tabs = TABS.filter((t) => t.value !== stage)

  return (
    <aside
      aria-label={TABS.find((t) => t.value === panel)?.label}
      className={cn(
        'z-30 flex min-h-0 flex-col bg-chrome',
        'fixed inset-x-0 bottom-[76px] top-14 lg:static lg:inset-auto lg:shrink-0 lg:border-l lg:border-white/10',
        wide ? 'lg:w-[min(560px,44vw)]' : 'lg:w-[340px]',
      )}
    >
      <div className="flex h-11 shrink-0 items-center gap-1 border-b border-white/10 px-2">
        <div role="tablist" aria-label="Side panel" className="scrollbar-none flex min-w-0 flex-1 items-center gap-0.5 overflow-x-auto">
          {tabs.map((t) => (
            <button
              key={t.value}
              type="button"
              role="tab"
              aria-selected={panel === t.value}
              onClick={() => setPanel(t.value)}
              className={cn(
                'flex h-8 shrink-0 items-center gap-1.5 rounded-md px-2.5 text-[13px] font-medium transition-colors',
                panel === t.value ? 'bg-white/[0.12] text-white' : 'text-white/60 hover:text-white',
              )}
            >
              {t.label}
              {t.value === 'chat' && unread > 0 && panel !== 'chat' && <span className="tnum rounded bg-dawn px-1 text-[11px] text-ink-fixed">{unread}</span>}
              {t.value === 'people' && <span className="tnum text-[11.5px] text-white/50">{count}</span>}
            </button>
          ))}
        </div>
        <DarkIconButton label="Close panel" onClick={() => setPanel(null)}>
          <X className="size-4" />
        </DarkIconButton>
      </div>
      <div className="min-h-0 flex-1" role="tabpanel">
        {panel === 'chat' && <ChatPanel />}
        {panel === 'people' && <PeoplePanel />}
        {panel === 'code' && <CodePanel />}
        {panel === 'board' && <Whiteboard />}
      </div>
    </aside>
  )
}
