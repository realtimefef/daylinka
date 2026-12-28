import { useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Settings2 } from 'lucide-react'
import { Button, PageHeader, Tabs } from '@/components/ui'
import { dateKey } from '@/lib/utils'
import { useReports } from '@/store/reports'
import { useMe } from '@/store/team'
import { History } from './History'
import { MyReport } from './MyReport'
import { SettingsDialog } from './SettingsDialog'
import { TeamDay } from './TeamDay'

type View = 'mine' | 'team' | 'history'

export default function ReportsPage() {
  const me = useMe()
  const reports = useReports((s) => s.reports)
  const today = dateKey()
  const sentToday = reports.filter((r) => r.date === today).length
  const mineSent = reports.some((r) => r.memberId === me.id && r.date === today)
  const [params, setParams] = useSearchParams()
  const [view, setView] = useState<View>(() => (params.get('new') === '1' || !mineSent ? 'mine' : 'team'))
  const [date, setDate] = useState(today)
  const [focusToken, setFocusToken] = useState(0)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const closeSettings = useCallback(() => setSettingsOpen(false), [])
  const openSettings = useCallback(() => setSettingsOpen(true), [])

  // Quick actions link here with ?new=1, possibly while this page is already open
  useEffect(() => {
    if (params.get('new') !== '1') return
    setView('mine')
    setFocusToken((t) => t + 1)
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        next.delete('new')
        return next
      },
      { replace: true },
    )
  }, [params, setParams])

  const writeMine = useCallback(() => {
    setView('mine')
    setFocusToken((t) => t + 1)
  }, [])

  return (
    <>
      <PageHeader
        title="Daily reports"
        description="What got done, what's next and what's in the way. Send yours in two minutes and see where the team needs help."
        actions={
          <Button variant="secondary" icon={<Settings2 className="size-4" aria-hidden />} onClick={openSettings}>
            Report settings
          </Button>
        }
      >
        <Tabs<View>
          value={view}
          onChange={setView}
          items={[
            { value: 'mine', label: mineSent ? 'My report' : 'Write my report' },
            { value: 'team', label: 'Team', count: sentToday },
            { value: 'history', label: 'History' },
          ]}
        />
      </PageHeader>

      {view === 'mine' && <MyReport focusToken={focusToken} />}
      {view === 'team' && <TeamDay date={date} onDate={setDate} onWriteMine={writeMine} />}
      {view === 'history' && <History onOpenSettings={openSettings} />}

      <SettingsDialog open={settingsOpen} onClose={closeSettings} />
    </>
  )
}
