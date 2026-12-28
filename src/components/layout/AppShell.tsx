import { Suspense, useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Bell, ChevronsUpDown, LifeBuoy, LogOut, Menu, Newspaper, Plus, Radio, Search, Settings, UserRound, X } from 'lucide-react'
import { Logo } from '@/components/brand/Logo'
import { Avatar, Kbd, Segmented, ThemeToggle, buttonClass } from '@/components/ui'
import { MenuItem, Popover } from '@/components/ui/Popover'
import { CommandPalette } from './CommandPalette'
import { NAV, NAV_GROUPS, QUICK_ACTIONS } from './nav'
import { SyncStatus } from './SyncStatus'
import { AssistantLauncher } from '@/features/assistant/AssistantLauncher'
import { AutomationEngine } from '@/features/automations/AutomationEngine'
import { ensureMeInTeam, useMe } from '@/store/team'
import { unreadCount, useMessages } from '@/store/messages'
import { useReports } from '@/store/reports'
import { dateKey } from '@/lib/utils'
import { useBotSimulator } from '@/features/bots/sim'
import { PERSONA_LABEL, useAuth, type Persona } from '@/store/auth'
import { useNotifications } from '@/store/notifications'
import { cn, relativeTime } from '@/lib/utils'

/** Small counts and reminders shown next to sidebar items. */
function useNavBadges(): Record<string, { text: string; label: string } | undefined> {
  const me = useMe()
  const channels = useMessages((s) => s.channels)
  const messages = useMessages((s) => s.messages)
  const lastRead = useMessages((s) => s.lastRead)
  const reports = useReports((s) => s.reports)
  const settings = useReports((s) => s.settings)
  const unread = channels
    .filter((c) => c.kind === 'channel' || c.memberIds.includes(me.id))
    .reduce((n, c) => n + unreadCount({ messages, lastRead }, c.id, me.id), 0)
  const today = new Date()
  const reportDue =
    settings.days.includes(today.getDay()) && !settings.excluded.includes(me.id) && !reports.some((r) => r.memberId === me.id && r.date === dateKey(today))
  return {
    '/app/messages': unread ? { text: unread > 99 ? '99+' : String(unread), label: `${unread} unread` } : undefined,
    '/app/reports': reportDue ? { text: 'Due', label: 'Today’s report not sent' } : undefined,
  }
}

function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const user = useAuth((s) => s.user)!
  const setPersona = useAuth((s) => s.setPersona)
  const badges = useNavBadges()

  return (
    <div className="on-dark flex h-full flex-col bg-chrome text-white">
      <div className="flex h-16 items-center px-5">
        <Logo to="/app" dark />
      </div>

      <div className="mx-3 mb-3 rounded-lg bg-white/[0.06] px-3 py-2.5">
        <p className="truncate text-[13.5px] font-medium">{user.org}</p>
        <p className="text-[12px] text-white/55">
          {user.plan} plan, {PERSONA_LABEL[user.persona].toLowerCase()} workspace
        </p>
      </div>

      <nav aria-label="Main" className="scrollbar-none flex-1 overflow-y-auto px-3 pb-4">
        {NAV_GROUPS.map((group) => (
          <div key={group} className="mt-3 first:mt-0">
            {group !== 'Home' && <p className="px-2.5 pb-1 pt-2 text-[11.5px] font-medium text-white/40">{group}</p>}
            <ul className="flex flex-col gap-0.5">
              {NAV.filter((n) => n.group === group).map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.to === '/app'}
                    onClick={onNavigate}
                    className={({ isActive }) =>
                      cn(
                        'relative flex h-9 items-center gap-3 rounded-md px-2.5 text-[14px] transition-colors',
                        isActive ? 'bg-white/[0.1] font-medium text-white' : 'text-white/70 hover:bg-white/[0.05] hover:text-white',
                      )
                    }
                  >
                    {({ isActive }) => (
                      <>
                        {isActive && <span className="absolute -left-3 top-2 h-5 w-[3px] rounded-r bg-dawn" aria-hidden />}
                        <item.icon className="size-[18px]" aria-hidden />
                        {item.label}
                        {badges[item.to] && (
                          <span className="ml-auto rounded-full bg-dawn px-1.5 text-[11px] font-semibold leading-[18px] text-ink-fixed">
                            <span aria-hidden>{badges[item.to]!.text}</span>
                            <span className="sr-only">{badges[item.to]!.label}</span>
                          </span>
                        )}
                      </>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-white/10 px-3 py-3">
        <p className="mb-1.5 px-1 text-[12px] text-white/50">Workspace mode</p>
        <div className="mb-3 [&_[role=radiogroup]]:flex [&_[role=radiogroup]]:w-full [&_[role=radiogroup]]:bg-white/[0.08] [&_[role=radio]]:flex-1 [&_[role=radio]]:justify-center [&_[role=radio][aria-checked=false]]:text-white/60 [&_[role=radio][aria-checked=false]:hover]:text-white">
          <Segmented<Persona>
            size="sm"
            label="Workspace mode"
            value={user.persona}
            onChange={setPersona}
            items={[
              { value: 'student', label: 'Student' },
              { value: 'business', label: 'Business' },
              { value: 'personal', label: 'Personal' },
            ]}
          />
        </div>
        <NavLink
          to="/app/settings"
          onClick={onNavigate}
          className={({ isActive }) =>
            cn('flex h-9 items-center gap-3 rounded-md px-2.5 text-[14px]', isActive ? 'bg-white/[0.1] text-white' : 'text-white/70 hover:bg-white/[0.05] hover:text-white')
          }
        >
          <Settings className="size-[18px]" aria-hidden />
          Settings
        </NavLink>
      </div>
    </div>
  )
}

function Notifications() {
  const { items, markAllRead, markRead } = useNotifications()
  const navigate = useNavigate()
  const unread = items.filter((i) => !i.read).length
  return (
    <Popover
      className="w-[min(360px,calc(100vw-2rem))]"
      trigger={({ toggle, open }) => (
        <button
          type="button"
          onClick={toggle}
          aria-expanded={open}
          aria-label={unread ? `Notifications, ${unread} unread` : 'Notifications'}
          className="relative grid size-10 place-items-center rounded-[var(--radius-control)] text-ink-2 hover:bg-ink/5 hover:text-ink"
        >
          <Bell className="size-[18px]" />
          {unread > 0 && <span className="absolute right-2 top-2 size-2 rounded-full bg-dawn ring-2 ring-paper" aria-hidden />}
        </button>
      )}
    >
      {(close) => (
        <div>
          <div className="flex items-center justify-between px-2.5 pb-2 pt-1.5">
            <p className="text-sm font-semibold text-ink">Notifications</p>
            {unread > 0 && (
              <button type="button" onClick={markAllRead} className="text-[12.5px] font-medium text-night hover:underline">
                Mark all as read
              </button>
            )}
          </div>
          <ul className="max-h-[360px] overflow-y-auto">
            {items.map((n) => (
              <li key={n.id}>
                <button
                  type="button"
                  onClick={() => {
                    markRead(n.id)
                    close()
                    navigate(n.to)
                  }}
                  className="flex w-full gap-3 rounded-md px-2.5 py-2.5 text-left hover:bg-ink/5"
                >
                  <span className={cn('mt-1.5 size-2 shrink-0 rounded-full', n.read ? 'bg-transparent' : 'bg-dawn')} aria-hidden />
                  <span className="min-w-0">
                    <span className="block text-[13.5px] text-ink">{n.title}</span>
                    <span className="block text-[12px] text-ink-3">{relativeTime(n.at)}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Popover>
  )
}

function Topbar({ onMenu, onSearch }: { onMenu: () => void; onSearch: () => void }) {
  const user = useAuth((s) => s.user)!
  const signOut = useAuth((s) => s.signOut)
  const navigate = useNavigate()
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-2 border-b border-line bg-paper/90 px-4 backdrop-blur sm:px-6 lg:px-8">
      <button type="button" onClick={onMenu} aria-label="Open menu" className="grid size-10 place-items-center rounded-md text-ink-2 hover:bg-ink/5 lg:hidden">
        <Menu className="size-5" />
      </button>
      <button
        type="button"
        onClick={onSearch}
        className="flex h-10 min-w-0 flex-1 items-center gap-2.5 rounded-[var(--radius-control)] border border-line bg-surface px-3 text-left text-sm text-ink-3 hover:border-ink-3/40 sm:max-w-[420px]"
      >
        <Search className="size-4 shrink-0" aria-hidden />
        <span className="truncate">Search or jump to</span>
        <span className="ml-auto hidden items-center gap-1 sm:flex">
          <Kbd>Ctrl</Kbd>
          <Kbd>K</Kbd>
        </span>
      </button>
      <div className="ml-auto flex items-center gap-1">
        <SyncStatus />
        <Popover
          trigger={({ toggle, open }) => (
            <button type="button" onClick={toggle} aria-expanded={open} className={buttonClass('primary', 'md', 'px-3 sm:px-4')}>
              <Plus className="size-4" aria-hidden />
              <span className="hidden sm:inline">New</span>
            </button>
          )}
        >
          {(close) =>
            QUICK_ACTIONS.map((a) => (
              <MenuItem
                key={a.to}
                onClick={() => {
                  close()
                  navigate(a.to)
                }}
              >
                {a.label}
              </MenuItem>
            ))
          }
        </Popover>
        <Notifications />
        <ThemeToggle />
        <Popover
          trigger={({ toggle, open }) => (
            <button type="button" onClick={toggle} aria-expanded={open} aria-label="Account menu" className="flex items-center gap-2 rounded-[var(--radius-control)] p-1 pr-2 hover:bg-ink/5">
              <Avatar name={user.name} size={30} />
              <ChevronsUpDown className="hidden size-3.5 text-ink-3 sm:block" aria-hidden />
            </button>
          )}
        >
          {(close) => (
            <div className="w-60">
              <div className="border-b border-line-soft px-2.5 pb-2.5 pt-1.5">
                <p className="truncate text-sm font-semibold text-ink">{user.name}</p>
                <p className="truncate text-[12.5px] text-ink-3">{user.email}</p>
              </div>
              <div className="pt-1.5">
                <MenuItem icon={<UserRound className="size-4" />} onClick={() => (close(), navigate('/app/settings'))}>
                  Profile and settings
                </MenuItem>
                <MenuItem icon={<LifeBuoy className="size-4" />} onClick={() => (close(), navigate('/support'))}>
                  Help center
                </MenuItem>
                <MenuItem icon={<Newspaper className="size-4" />} onClick={() => (close(), navigate('/changelog'))}>
                  What’s new
                </MenuItem>
                <MenuItem icon={<Radio className="size-4" />} onClick={() => (close(), navigate('/status'))}>
                  System status
                </MenuItem>
                <MenuItem
                  danger
                  icon={<LogOut className="size-4" />}
                  onClick={() => {
                    close()
                    signOut()
                    navigate('/login')
                  }}
                >
                  Sign out
                </MenuItem>
              </div>
            </div>
          )}
        </Popover>
      </div>
    </header>
  )
}

export function PageFallback() {
  return (
    <div className="flex flex-col gap-4" aria-busy="true" aria-label="Loading">
      <div className="h-8 w-56 animate-pulse rounded-md bg-line-soft" />
      <div className="h-4 w-96 max-w-full animate-pulse rounded bg-line-soft" />
      <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-36 animate-pulse rounded-[var(--radius-panel)] bg-line-soft" />
        ))}
      </div>
    </div>
  )
}

export function AppShell() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const location = useLocation()

  useEffect(() => setMobileOpen(false), [location.pathname])
  useEffect(() => ensureMeInTeam(), [])
  // Bots keep producing logs, scheduled runs and the occasional crash on every page, not just the bot runner
  useBotSimulator()
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setPaletteOpen((o) => !o)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <div className="min-h-screen lg:pl-[248px]">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[70] focus:rounded-md focus:bg-surface focus:px-3 focus:py-2">
        Skip to content
      </a>
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[248px] lg:block">
        <Sidebar />
      </aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 animate-fade-in bg-scrim" onClick={() => setMobileOpen(false)} aria-hidden />
          <div className="relative h-full w-[272px] animate-slide-in">
            <Sidebar onNavigate={() => setMobileOpen(false)} />
            <button type="button" onClick={() => setMobileOpen(false)} aria-label="Close menu" className="absolute right-3 top-4 grid size-8 place-items-center rounded-md text-white/70 hover:bg-white/10">
              <X className="size-4" />
            </button>
          </div>
        </div>
      )}
      <Topbar onMenu={() => setMobileOpen(true)} onSearch={() => setPaletteOpen(true)} />
      <main id="main" className="mx-auto w-full max-w-[1360px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <Suspense fallback={<PageFallback />}>
          <Outlet />
        </Suspense>
      </main>
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
      <AssistantLauncher />
      <AutomationEngine />
    </div>
  )
}
