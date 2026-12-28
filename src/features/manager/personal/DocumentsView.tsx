import { useState } from 'react'
import { Copy, Eye, EyeOff, FolderLock, Pencil, Plus } from 'lucide-react'
import { Button, EmptyState, IconButton, Panel, toast } from '@/components/ui'
import { useManager, type PersonalDocument } from '@/store/manager'
import { useNow } from '@/lib/hooks'
import { daysFromToday, fmtDayKey } from '../lib'
import { SearchInput } from '../components/SearchInput'
import { Toolbar } from '../components/Toolbar'
import { TableWrap, Td, Th, rowClass } from '../components/Table'
import { ExpiryFlag, expiryState } from './DocumentExpiry'
import { DocumentDialog } from './DocumentDialog'
import { DOCUMENT_TYPE, lastFour, maskNumber } from './personalMeta'
import { RenewSoon } from './RenewSoon'
import { useReveal } from './useReveal'

async function copyNumber(doc: PersonalDocument) {
  try {
    await navigator.clipboard.writeText(doc.number)
    toast('Number copied', { tone: 'success', description: `${doc.name} number is on your clipboard.` })
  } catch {
    toast('Couldn’t copy the number', { tone: 'error', description: 'Your browser blocked clipboard access. Show the number and copy it by hand.' })
  }
}

export function DocumentsView() {
  const documents = useManager((s) => s.documents)
  const now = useNow(60_000)
  const { shown, toggle, hideAll } = useReveal()
  const [query, setQuery] = useState('')
  const [dialog, setDialog] = useState<{ document?: PersonalDocument } | null>(null)

  const withDays = documents.map((doc) => ({ doc, days: doc.expires ? daysFromToday(doc.expires, now) : null }))
  const attention = withDays
    .filter((x): x is { doc: PersonalDocument; days: number } => {
      const state = expiryState(x.days)
      return state === 'expired' || state === 'soon'
    })
    .sort((a, b) => a.days - b.days)

  const q = query.trim().toLowerCase()
  const rows = withDays
    .filter(({ doc }) => !q || `${doc.name} ${DOCUMENT_TYPE[doc.type].label} ${doc.notes ?? ''}`.toLowerCase().includes(q))
    .sort((a, b) => (a.days ?? Infinity) - (b.days ?? Infinity) || a.doc.name.localeCompare(b.doc.name))

  const addButton = (
    <Button icon={<Plus className="size-4" aria-hidden />} onClick={() => setDialog({})}>
      Add document
    </Button>
  )

  return (
    <div>
      {attention.length > 0 && <RenewSoon items={attention} now={now} />}

      <Toolbar
        actions={
          <>
            {shown.size > 0 && (
              <Button variant="ghost" icon={<EyeOff className="size-4" aria-hidden />} onClick={hideAll}>
                Hide numbers
              </Button>
            )}
            {addButton}
          </>
        }
      >
        <SearchInput value={query} onChange={setQuery} label="Search documents" />
        <p className="text-[12.5px] text-ink-3">Shown numbers hide again after 30 seconds.</p>
      </Toolbar>

      <Panel>
        {documents.length === 0 ? (
          <EmptyState
            icon={<FolderLock className="size-5" />}
            title="Your vault is empty"
            description="Add your passport, licenses, insurance cards and warranties to keep numbers handy and get a warning before they expire."
          />
        ) : rows.length === 0 ? (
          <EmptyState title="No documents match your search" description="Try a different name or type, or clear the search." />
        ) : (
          <TableWrap label="Documents" minWidth={820}>
            <thead>
              <tr>
                <Th>Document</Th>
                <Th>Number</Th>
                <Th>Expires</Th>
                <Th>Notes</Th>
                <Th>
                  <span className="sr-only">Actions</span>
                </Th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ doc, days }) => {
                const { Icon, label } = DOCUMENT_TYPE[doc.type]
                const visible = shown.has(doc.id)
                return (
                  <tr key={doc.id} className={rowClass}>
                    <Td>
                      <div className="flex items-center gap-3">
                        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-paper text-ink-2" aria-hidden>
                          <Icon className="size-4" />
                        </span>
                        <div className="min-w-0">
                          <p className="font-medium text-ink">{doc.name}</p>
                          <p className="text-[12.5px] text-ink-3">{label}</p>
                        </div>
                      </div>
                    </Td>
                    <Td>
                      <div className="flex items-center gap-1">
                        <code className="tnum min-w-[9.5rem] font-mono text-[13px] text-ink" aria-live="polite">
                          {visible ? (
                            doc.number
                          ) : (
                            <>
                              <span aria-hidden>{maskNumber(doc.number)}</span>
                              <span className="sr-only">{lastFour(doc.number) ? `Hidden, ends in ${lastFour(doc.number)}` : 'Hidden'}</span>
                            </>
                          )}
                        </code>
                        <IconButton
                          label={visible ? `Hide number: ${doc.name}` : `Show number: ${doc.name}`}
                          aria-pressed={visible}
                          size="icon-sm"
                          onClick={() => toggle(doc.id)}
                        >
                          {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                        </IconButton>
                        <IconButton label={`Copy number: ${doc.name}`} size="icon-sm" onClick={() => void copyNumber(doc)}>
                          <Copy className="size-4" />
                        </IconButton>
                      </div>
                    </Td>
                    <Td>
                      {doc.expires && <p className="tnum text-[13px] text-ink-2">{fmtDayKey(doc.expires, { month: 'short', day: 'numeric', year: 'numeric' })}</p>}
                      <ExpiryFlag days={days} />
                    </Td>
                    <Td className="max-w-[18rem]">
                      {doc.notes ? <p className="line-clamp-2 text-[13px] text-ink-2">{doc.notes}</p> : <span className="text-[12.5px] text-ink-3">None</span>}
                    </Td>
                    <Td className="text-right">
                      <IconButton label={`Edit ${doc.name}`} size="icon-sm" onClick={() => setDialog({ document: doc })}>
                        <Pencil className="size-4" />
                      </IconButton>
                    </Td>
                  </tr>
                )
              })}
            </tbody>
          </TableWrap>
        )}
      </Panel>

      <DocumentDialog key={dialog?.document?.id ?? 'new'} open={!!dialog} onClose={() => setDialog(null)} document={dialog?.document} />
    </div>
  )
}
