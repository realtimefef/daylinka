import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { Save } from 'lucide-react'
import { Button, toast } from '@/components/ui'
import { cn } from '@/lib/utils'
import { useDesktop, type AppWindowProps } from '../context'
import { getNode } from '../fs'
import { basename, displayPath, isValidName, resolvePath } from '../paths'

export function EditorApp({ path: initialPath, retitle, active }: AppWindowProps) {
  const env = useDesktop()
  const { root, fs, family, home } = env
  const [path, setPath] = useState<string | null>(initialPath ?? null)
  const node = path ? getNode(root, path) : null
  const fileContent = node?.type === 'file' ? node.content : null
  const [saved, setSaved] = useState(fileContent ?? '')
  const [draft, setDraft] = useState(fileContent ?? '')
  const [existed, setExisted] = useState(fileContent !== null)
  const [saveAs, setSaveAs] = useState(false)
  const [saveName, setSaveName] = useState('untitled.txt')
  const [error, setError] = useState<string | null>(null)
  const areaRef = useRef<HTMLTextAreaElement>(null)
  const nameId = useId()
  const dirty = draft !== saved || (!!path && fileContent === null && existed)

  // Pick up changes made elsewhere (terminal, files) while there are no local edits
  useEffect(() => {
    if (fileContent === null) return
    setExisted(true)
    if (draft === saved && fileContent !== saved) {
      setSaved(fileContent)
      setDraft(fileContent)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fileContent])

  useEffect(() => {
    retitle(path ? basename(path) : 'Untitled', path ?? undefined)
  }, [path, retitle])

  useEffect(() => {
    if (active) areaRef.current?.focus({ preventScroll: true })
  }, [active])

  const writeTo = (target: string) => {
    const err = fs.writeFile(target, draft)
    if (err) {
      setError(err)
      toast('Couldn’t save the file', { tone: 'error', description: err })
      return false
    }
    setSaved(draft)
    setExisted(true)
    setError(null)
    toast('File saved', { tone: 'success', description: `${basename(target)} on ${env.pc.name}` })
    return true
  }

  const save = () => {
    if (!path) {
      setSaveAs(true)
      return
    }
    writeTo(path)
  }

  const submitSaveAs = (e: FormEvent) => {
    e.preventDefault()
    const name = saveName.trim()
    if (!isValidName(name)) {
      setError('Use a file name without / \\ : * ? " < > or |.')
      return
    }
    const folder = getNode(root, `${home}/Documents`)?.type === 'dir' ? `${home}/Documents` : home
    const target = resolvePath(name, folder, home)
    if (writeTo(target)) {
      setPath(target)
      setSaveAs(false)
    }
  }

  const lines = draft.split('\n').length

  return (
    <div className="flex h-full flex-col bg-surface text-ink">
      <div className="flex flex-wrap items-center gap-2 border-b border-line-soft px-3 py-1.5">
        <p className="min-w-0 flex-1 truncate text-[12.5px] text-ink-3" title={path ? displayPath(path, family, home) : undefined}>
          {path ? displayPath(path, family, home) : 'New file, not saved yet'}
        </p>
        <span className={cn('flex items-center gap-1.5 text-[12px]', dirty ? 'text-ink-2' : 'text-ink-3')} aria-live="polite">
          <span className={cn('size-1.5 rounded-full', dirty ? 'bg-ink-2' : 'bg-line')} aria-hidden />
          {dirty ? 'Unsaved changes' : 'Saved'}
        </span>
        <Button size="sm" icon={<Save className="size-3.5" />} onClick={save} disabled={!dirty && !!path}>
          Save
        </Button>
      </div>

      {saveAs && (
        <form onSubmit={submitSaveAs} className="flex flex-wrap items-center gap-2 border-b border-line-soft bg-night-soft/40 px-3 py-2">
          <label htmlFor={nameId} className="text-[12.5px] text-ink-2">
            Save in Documents as
          </label>
          <input
            id={nameId}
            autoFocus
            value={saveName}
            onChange={(e) => setSaveName(e.target.value)}
            aria-invalid={!!error}
            className="h-8 min-w-0 flex-1 rounded-md border border-line bg-surface px-2 text-[13px] focus:border-night focus:outline-none"
          />
          <Button type="submit" size="sm">
            Save file
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setSaveAs(false)}>
            Cancel
          </Button>
        </form>
      )}

      {path && fileContent === null && existed && (
        <p role="status" className="border-b border-line-soft bg-warn-soft px-3 py-1.5 text-[12.5px] text-warn-text">
          This file was deleted from the PC. Save to create it again.
        </p>
      )}
      {error && !saveAs && (
        <p role="alert" className="border-b border-line-soft bg-critical-soft px-3 py-1.5 text-[12.5px] text-critical-text">
          {error}
        </p>
      )}
      {error && saveAs && (
        <p role="alert" className="px-3 pt-1 text-[12px] text-critical-text">
          {error}
        </p>
      )}

      <textarea
        ref={areaRef}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
            e.preventDefault()
            save()
          }
        }}
        spellCheck={false}
        aria-label={path ? `Contents of ${basename(path)}` : 'Contents of the new file'}
        className="min-h-0 flex-1 resize-none bg-surface px-4 py-3 font-mono text-[13px] leading-[1.6] text-ink outline-none focus-visible:outline-none"
      />
      <div className="tnum flex justify-between border-t border-line-soft px-3 py-1 text-[12px] text-ink-3">
        <span>
          {lines} {lines === 1 ? 'line' : 'lines'}, {draft.length} characters
        </span>
        <span>Ctrl+S saves</span>
      </div>
    </div>
  )
}
