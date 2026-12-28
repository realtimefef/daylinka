import { useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { Button, PageHeader, Tabs } from '@/components/ui'
import type { Txn } from '@/store/tracker'
import { TRACKER_TABS, type TrackerTab } from './lib'
import { OverviewTab } from './overview/OverviewTab'
import { HabitsTab } from './habits/HabitsTab'
import { MoneyTab } from './money/MoneyTab'
import { HealthTab } from './health/HealthTab'
import { GoalsTab } from './goals/GoalsTab'
import { TxnDialog } from './money/TxnDialog'

type TxnEditor = { txn?: Txn } | null

function readTab(value: string | null): TrackerTab {
  return TRACKER_TABS.includes(value as TrackerTab) ? (value as TrackerTab) : 'overview'
}

export default function TrackerPage() {
  const [params, setParams] = useSearchParams()
  const tab = readTab(params.get('tab'))
  const [txnEditor, setTxnEditor] = useState<TxnEditor>(null)
  const [pendingCreate, setPendingCreate] = useState<'habits' | 'goals' | null>(null)

  // ?new=1 opens the create dialog of the tab it points at (a transaction by default), then leaves the URL
  useEffect(() => {
    if (params.get('new') !== '1') return
    if (tab === 'habits' || tab === 'goals') setPendingCreate(tab)
    else setTxnEditor({})
    const next = new URLSearchParams(params)
    next.delete('new')
    setParams(next, { replace: true })
  }, [params, tab, setParams])

  const setTab = (t: TrackerTab) => setParams(t === 'overview' ? {} : { tab: t }, { replace: true })
  const logTxn = () => setTxnEditor({})
  const created = useCallback(() => setPendingCreate(null), [])
  const closeTxn = useCallback(() => setTxnEditor(null), [])

  return (
    <>
      <PageHeader
        title="Tracker"
        description="Habits, money, health and goals, logged in one place and measured over time."
        actions={
          <Button icon={<Plus className="size-4" />} onClick={logTxn}>
            Log transaction
          </Button>
        }
      >
        <Tabs<TrackerTab>
          value={tab}
          onChange={setTab}
          items={[
            { value: 'overview', label: 'Overview' },
            { value: 'habits', label: 'Habits' },
            { value: 'money', label: 'Money' },
            { value: 'health', label: 'Health' },
            { value: 'goals', label: 'Goals' },
          ]}
        />
      </PageHeader>

      {tab === 'overview' && <OverviewTab onTab={setTab} onLogTxn={logTxn} />}
      {tab === 'habits' && <HabitsTab startCreating={pendingCreate === 'habits'} onCreateStarted={created} />}
      {tab === 'money' && <MoneyTab onAdd={logTxn} onEdit={(txn) => setTxnEditor({ txn })} />}
      {tab === 'health' && <HealthTab />}
      {tab === 'goals' && <GoalsTab startCreating={pendingCreate === 'goals'} onCreateStarted={created} />}

      <TxnDialog open={!!txnEditor} txn={txnEditor?.txn} onClose={closeTxn} />
    </>
  )
}
