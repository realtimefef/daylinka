import { CheckCircle2, ListPlus } from 'lucide-react'
import { Button, Panel, PanelHeader, toast } from '@/components/ui'
import { useManager, type PersonalDocument } from '@/store/manager'
import { addDays, dateKey, parseDateKey } from '@/lib/utils'
import { fmtDayKey, plural } from '../lib'
import { ExpiryFlag } from './DocumentExpiry'
import { DOCUMENT_TYPE, EXPIRY_WARNING_DAYS } from './personalMeta'

function renewalTitle(name: string) {
  const lower = name.length > 1 && name[1] === name[1]!.toLowerCase() ? name[0]!.toLowerCase() + name.slice(1) : name
  return `Renew ${lower}`
}

/** Expired documents and ones expiring within 60 days, with a shortcut to plan the renewal as a task. */
export function RenewSoon({ items, now }: { items: { doc: PersonalDocument; days: number }[]; now: Date }) {
  const tasks = useManager((s) => s.tasks)
  const addTask = useManager((s) => s.addTask)

  const hasTask = (doc: PersonalDocument) =>
    tasks.some((t) => t.persona === 'personal' && t.status !== 'done' && t.title === renewalTitle(doc.name))

  const planRenewal = (doc: PersonalDocument, days: number) => {
    // Aim to finish two weeks before it expires, or today if that's already passed.
    const due = days <= 14 || !doc.expires ? dateKey(now) : dateKey(addDays(parseDateKey(doc.expires), -14))
    addTask({
      title: renewalTitle(doc.name),
      notes: doc.notes,
      status: 'todo',
      priority: days < 0 ? 'high' : 'medium',
      due,
      persona: 'personal',
      tags: ['documents'],
      subtasks: [],
    })
    toast('Renewal task added', { tone: 'success', description: `Due ${fmtDayKey(due, { month: 'long', day: 'numeric' })} in your personal tasks.` })
  }

  return (
    <Panel className="mb-5">
      <PanelHeader
        title="Renew soon"
        description={`${plural(items.length, 'document')} expired or expiring within ${EXPIRY_WARNING_DAYS} days`}
      />
      <ul className="divide-y divide-line-soft">
        {items.map(({ doc, days }) => {
          const { Icon, label } = DOCUMENT_TYPE[doc.type]
          const planned = hasTask(doc)
          return (
            <li key={doc.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-paper text-ink-2" aria-hidden>
                <Icon className="size-4" />
              </span>
              <div className="min-w-[10rem] flex-1">
                <p className="font-medium text-ink">{doc.name}</p>
                <p className="tnum text-[12.5px] text-ink-3">
                  {label}, {days < 0 ? 'expired' : 'expires'} {doc.expires && fmtDayKey(doc.expires, { month: 'long', day: 'numeric', year: 'numeric' })}
                </p>
              </div>
              <ExpiryFlag days={days} />
              <div className="ml-auto">
                {planned ? (
                  <span className="inline-flex h-8 items-center gap-1.5 text-[12.5px] text-good-text">
                    <CheckCircle2 className="size-3.5" aria-hidden />
                    Renewal task added
                  </span>
                ) : (
                  <Button
                    variant="secondary"
                    size="sm"
                    icon={<ListPlus className="size-3.5" aria-hidden />}
                    onClick={() => planRenewal(doc, days)}
                    aria-label={`Add renewal task: ${doc.name}`}
                  >
                    Add renewal task
                  </Button>
                )}
              </div>
            </li>
          )
        })}
      </ul>
    </Panel>
  )
}
