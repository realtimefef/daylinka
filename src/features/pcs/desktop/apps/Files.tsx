import { useId, useState, type FormEvent } from 'react'
import { ArrowUp, ChevronRight, File, FilePlus2, Folder, FolderPlus, HardDrive, House, Trash2 } from 'lucide-react'
import { Button, ConfirmDialog, IconButton, toast } from '@/components/ui'
import { useElementWidth } from '@/lib/hooks'
import { cn, fmtDateTime } from '@/lib/utils'
import { useDesktop, type AppWindowProps } from '../context'
import { getNode, listDir, nodeSize, type DirEntry } from '../fs'
import { basename, dirname, isValidName, splitPath } from '../paths'

export function formatBytes(n: number) {
  if (n < 1024) return `${n} B`
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`
  return `${(n / 1024 / 1024).toFixed(1)} MB`
}

export function FilesApp(_props: AppWindowProps) {
  const env = useDesktop()
  const { root, fs, home, family } = env
  const [cwd, setCwd] = useState(home)
  const [selected, setSelected] = useState<string | null>(null)
  const [creating, setCreating] = useState<'dir' | 'file' | null>(null)
  const [newName, setNewName] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [confirm, setConfirm] = useState<DirEntry | null>(null)
  const [ref, width] = useElementWidth<HTMLDivElement>()
  const nameId = useId()

  // If the folder disappears (deleted from the terminal), fall back to home
  const current = getNode(root, cwd)?.type === 'dir' ? cwd : home
  const entries = listDir(root, current) ?? []
  const selectedEntry = entries.find((e) => e.path === selected) ?? null
  const projects = family === 'windows' ? 'Projects' : 'projects'
  const places = [
    { label: 'Home', path: home, icon: House },
    { label: 'Desktop', path: `${home}/Desktop`, icon: Folder },
    { label: 'Documents', path: `${home}/Documents`, icon: Folder },
    { label: 'Downloads', path: `${home}/Downloads`, icon: Folder },
    { label: 'Projects', path: `${home}/${projects}`, icon: Folder },
    { label: family === 'windows' ? 'Local disk (C:)' : 'Computer', path: '/', icon: HardDrive },
  ].filter((p) => getNode(root, p.path)?.type === 'dir')

  const go = (path: string) => {
    setCwd(path)
    setSelected(null)
    setCreating(null)
    setError(null)
  }

  const open = (e: DirEntry) => {
    if (e.node.type === 'dir') go(e.path)
    else env.openApp('editor', { path: e.path, title: e.name })
  }

  const startCreate = (kind: 'dir' | 'file') => {
    setCreating(kind)
    setNewName('')
    setError(null)
  }

  const create = (ev: FormEvent) => {
    ev.preventDefault()
    const name = newName.trim()
    if (!isValidName(name)) {
      setError('Use a name without / \\ : * ? " < > or |.')
      return
    }
    if (entries.some((e) => e.name === name)) {
      setError(`Something called ${name} is already here. Pick another name.`)
      return
    }
    const path = current === '/' ? `/${name}` : `${current}/${name}`
    const err = creating === 'dir' ? fs.mkdir(path) : fs.writeFile(path, '')
    if (err) {
      setError(err)
      return
    }
    toast(creating === 'dir' ? 'Folder created' : 'File created', { tone: 'success', description: name })
    setCreating(null)
    setNewName('')
    setError(null)
    setSelected(path)
  }

  const crumbs = splitPath(current)
  const narrow = width > 0 && width < 520

  return (
    <div ref={ref} className="flex h-full flex-col bg-surface text-ink">
      <div className="flex flex-wrap items-center gap-1.5 border-b border-line-soft px-2 py-1.5">
        <IconButton label="Up one folder" size="icon-sm" disabled={current === '/'} onClick={() => go(dirname(current))}>
          <ArrowUp className="size-4" />
        </IconButton>
        <nav aria-label="Folder path" className="flex min-w-0 flex-1 items-center overflow-x-auto text-[13px] scrollbar-none">
          <button type="button" onClick={() => go('/')} className="shrink-0 rounded px-1.5 py-1 text-ink-2 hover:bg-ink/5">
            {family === 'windows' ? 'C:' : '/'}
          </button>
          {crumbs.map((part, i) => (
            <span key={i} className="flex shrink-0 items-center">
              <ChevronRight className="size-3.5 text-ink-3" aria-hidden />
              <button
                type="button"
                onClick={() => go('/' + crumbs.slice(0, i + 1).join('/'))}
                aria-current={i === crumbs.length - 1 ? 'location' : undefined}
                className={cn('rounded px-1.5 py-1 hover:bg-ink/5', i === crumbs.length - 1 ? 'font-medium text-ink' : 'text-ink-2')}
              >
                {part}
              </button>
            </span>
          ))}
        </nav>
        <div className="flex items-center gap-1">
          <IconButton label="New folder" size="icon-sm" onClick={() => startCreate('dir')}>
            <FolderPlus className="size-4" />
          </IconButton>
          <IconButton label="New file" size="icon-sm" onClick={() => startCreate('file')}>
            <FilePlus2 className="size-4" />
          </IconButton>
          <IconButton label={selectedEntry ? `Delete ${selectedEntry.name}` : 'Delete (select an item first)'} size="icon-sm" disabled={!selectedEntry} onClick={() => setConfirm(selectedEntry)}>
            <Trash2 className="size-4" />
          </IconButton>
        </div>
      </div>

      <div className="flex min-h-0 flex-1">
        {!narrow && (
          <nav aria-label="Places" className="w-40 shrink-0 overflow-y-auto border-r border-line-soft bg-paper/60 p-1.5">
            {places.map((p) => (
              <button
                key={p.path}
                type="button"
                onClick={() => go(p.path)}
                className={cn(
                  'flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-[13px]',
                  current === p.path ? 'bg-night-soft font-medium text-night' : 'text-ink-2 hover:bg-ink/5',
                )}
              >
                <p.icon className="size-4 shrink-0" aria-hidden />
                <span className="truncate">{p.label}</span>
              </button>
            ))}
          </nav>
        )}

        <div className="min-w-0 flex-1 overflow-y-auto">
          {creating && (
            <form onSubmit={create} className="border-b border-line-soft bg-night-soft/40 px-3 py-2">
              <label htmlFor={nameId} className="sr-only">
                {creating === 'dir' ? 'New folder name' : 'New file name'}
              </label>
              <div className="flex items-center gap-2">
                {creating === 'dir' ? <Folder className="size-4 shrink-0 text-dawn-text" aria-hidden /> : <File className="size-4 shrink-0 text-ink-3" aria-hidden />}
                <input
                  id={nameId}
                  autoFocus
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') {
                      e.stopPropagation()
                      setCreating(null)
                    }
                  }}
                  placeholder={creating === 'dir' ? 'Folder name' : 'File name, like plan.txt'}
                  aria-invalid={!!error}
                  className="h-8 min-w-0 flex-1 rounded-md border border-line bg-surface px-2 text-[13px] focus:border-night focus:outline-none"
                />
                <Button type="submit" size="sm">
                  Create
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setCreating(null)}>
                  Cancel
                </Button>
              </div>
              {error && (
                <p role="alert" className="mt-1 text-[12px] text-critical-text">
                  {error}
                </p>
              )}
            </form>
          )}

          {entries.length === 0 && !creating ? (
            <p className="px-4 py-10 text-center text-[13px] text-ink-3">This folder is empty. Create a file or folder with the buttons above.</p>
          ) : (
            <table className="w-full text-[13px]">
              <thead className="sticky top-0 bg-surface text-left text-[12px] text-ink-3">
                <tr className="border-b border-line-soft">
                  <th className="px-3 py-1.5 font-medium">Name</th>
                  {!narrow && <th className="px-3 py-1.5 text-right font-medium">Size</th>}
                  {!narrow && <th className="px-3 py-1.5 font-medium">Modified</th>}
                </tr>
              </thead>
              <tbody>
                {entries.map((e) => {
                  const isDir = e.node.type === 'dir'
                  return (
                    <tr key={e.path} className={cn('border-b border-line-soft last:border-0', selected === e.path ? 'bg-night-soft' : 'hover:bg-ink/[0.03]')}>
                      <td className="px-1 py-0.5">
                        <button
                          type="button"
                          onClick={() => setSelected(e.path)}
                          onDoubleClick={() => open(e)}
                          onKeyDown={(ev) => {
                            if (ev.key === 'Enter') {
                              ev.preventDefault()
                              open(e)
                            }
                            if (ev.key === 'Delete') setConfirm(e)
                          }}
                          aria-label={`${e.name}, ${isDir ? 'folder' : 'file'}. Press Enter to open.`}
                          className="flex w-full min-w-0 items-center gap-2 rounded px-2 py-1 text-left"
                        >
                          {isDir ? <Folder className="size-4 shrink-0 fill-dawn/30 text-dawn-text" aria-hidden /> : <File className="size-4 shrink-0 text-ink-3" aria-hidden />}
                          <span className="truncate">{e.name}</span>
                        </button>
                      </td>
                      {!narrow && <td className="tnum whitespace-nowrap px-3 py-1 text-right text-ink-3">{isDir ? `${Object.keys(e.node.type === 'dir' ? e.node.children : {}).length} items` : formatBytes(nodeSize(e.node))}</td>}
                      {!narrow && <td className="tnum whitespace-nowrap px-3 py-1 text-ink-3">{fmtDateTime(e.node.modified)}</td>}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <div className="tnum flex items-center justify-between border-t border-line-soft px-3 py-1 text-[12px] text-ink-3">
        <span>
          {entries.length} {entries.length === 1 ? 'item' : 'items'}
        </span>
        <span>{selectedEntry ? `${selectedEntry.name} selected` : `${env.pc.size.storageGb} GB disk`}</span>
      </div>

      <ConfirmDialog
        open={!!confirm}
        onClose={() => setConfirm(null)}
        onConfirm={() => {
          if (!confirm) return
          const err = fs.remove(confirm.path, true)
          if (err) toast('Couldn’t delete that item', { tone: 'error', description: err })
          else {
            toast(confirm.node.type === 'dir' ? 'Folder deleted' : 'File deleted', { description: basename(confirm.path) })
            setSelected(null)
          }
        }}
        title={confirm?.node.type === 'dir' ? 'Delete this folder?' : 'Delete this file?'}
        description={
          confirm?.node.type === 'dir'
            ? `${confirm.name} and everything inside it will be removed from ${env.pc.name}. This can’t be undone.`
            : `${confirm?.name ?? ''} will be removed from ${env.pc.name}. This can’t be undone.`
        }
        confirmLabel={confirm?.node.type === 'dir' ? 'Delete folder' : 'Delete file'}
        danger
      />
    </div>
  )
}
