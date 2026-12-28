import { useId, type ChangeEvent } from 'react'
import { FileUp } from 'lucide-react'
import { Field, Input, Segmented, Select } from '@/components/ui'
import type { BotRuntime } from '@/store/compute'
import { RUNTIMES, RUNTIME_ORDER, TEMPLATES, defaultStartCommand } from '../botMeta'
import type { BotDraft, Errors, SourceKind } from './draft'

function fmtBytes(n: number) {
  if (n < 1024) return `${n} B`
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`
  return `${(n / 1024 / 1024).toFixed(1)} MB`
}

export function StepCode({ draft, set, errors }: { draft: BotDraft; set: (patch: Partial<BotDraft>) => void; errors: Errors }) {
  const fileId = useId()
  const fileHint = useId()
  const template = draft.template ?? 'custom'

  const onFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) set({ fileName: file.name, fileSize: file.size })
  }
  const setRuntime = (runtime: BotRuntime) =>
    set({ runtime, startCommand: draft.startCommandEdited ? draft.startCommand : defaultStartCommand(template, runtime, draft.name) })

  return (
    <div className="flex flex-col gap-6">
      <Field label="Bot name" error={errors.name} hint="Shown in the bot list, alerts and logs.">
        {(id) => (
          <Input
            id={id}
            value={draft.name}
            maxLength={40}
            placeholder={template === 'discord' ? 'support-bot' : template === 'scraper' ? 'price-watcher' : 'my-bot'}
            onChange={(e) => set({ name: e.target.value })}
            aria-invalid={!!errors.name}
            data-autofocus
          />
        )}
      </Field>

      <div className="flex flex-col gap-3">
        <p id={`${fileId}-source`} className="text-[13px] font-medium text-ink-2">
          Where the code comes from
        </p>
        <Segmented<SourceKind>
          label="Where the code comes from"
          value={draft.sourceKind}
          onChange={(sourceKind) => set({ sourceKind })}
          items={[
            { value: 'git', label: 'Git repository' },
            { value: 'upload', label: 'Upload a file' },
            { value: 'template', label: 'Starter template' },
          ]}
          className="self-start"
        />
        {draft.sourceKind === 'git' && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_160px]">
            <Field label="Repository URL" error={errors.repo}>
              {(id) => (
                <Input
                  id={id}
                  value={draft.repo}
                  placeholder="https://git.example.com/team/bot.git"
                  onChange={(e) => set({ repo: e.target.value })}
                  aria-invalid={!!errors.repo}
                  spellCheck={false}
                  className="font-mono text-[13px]"
                />
              )}
            </Field>
            <Field label="Branch" error={errors.branch}>
              {(id) => <Input id={id} value={draft.branch} onChange={(e) => set({ branch: e.target.value })} aria-invalid={!!errors.branch} spellCheck={false} className="font-mono text-[13px]" />}
            </Field>
          </div>
        )}
        {draft.sourceKind === 'upload' && (
          <div className="flex flex-col gap-1.5">
            <div className="flex flex-wrap items-center gap-3 rounded-[var(--radius-control)] border border-dashed border-line px-4 py-3">
              <FileUp className="size-5 text-ink-3" aria-hidden />
              <div className="min-w-0 flex-1">
                {draft.fileName ? (
                  <>
                    <p className="truncate text-[13.5px] font-medium text-ink">{draft.fileName}</p>
                    <p className="tnum text-[12.5px] text-ink-3">{fmtBytes(draft.fileSize)}</p>
                  </>
                ) : (
                  <p className="text-[13.5px] text-ink-3">No file chosen</p>
                )}
              </div>
              <label
                htmlFor={fileId}
                className="inline-flex h-8 cursor-pointer items-center rounded-[var(--radius-control)] border border-line bg-surface px-3 text-[13px] font-medium text-ink hover:bg-paper has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-night"
              >
                {draft.fileName ? 'Choose another file' : 'Choose file'}
                <input id={fileId} type="file" className="sr-only" onChange={onFile} aria-describedby={fileHint} accept=".zip,.gz,.tgz,.tar,.js,.mjs,.ts,.py,.go,.sh,Dockerfile" />
              </label>
            </div>
            {errors.file ? (
              <p className="text-[12.5px] text-critical-text" role="alert">
                {errors.file}
              </p>
            ) : (
              <p id={fileHint} className="text-[12.5px] text-ink-3">
                A .zip or .tar.gz of your project, or a single script. The file name is kept.
              </p>
            )}
          </div>
        )}
        {draft.sourceKind === 'template' && (
          <p className="rounded-[var(--radius-control)] bg-paper px-4 py-3 text-[13.5px] text-ink-2">
            Starts from the {TEMPLATES[template].label.toLowerCase()} starter: a working example with logging and a health check. You can connect a repository later.
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-[200px_minmax(0,1fr)]">
        <Field label="Runtime">
          {(id) => (
            <Select id={id} value={draft.runtime} onChange={(e) => setRuntime(e.target.value as BotRuntime)}>
              {RUNTIME_ORDER.map((r) => (
                <option key={r} value={r}>
                  {RUNTIMES[r]}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field label="Start command" error={errors.startCommand} hint="Runs from the project folder when the bot starts.">
          {(id) => (
            <Input
              id={id}
              value={draft.startCommand}
              onChange={(e) => set({ startCommand: e.target.value, startCommandEdited: true })}
              aria-invalid={!!errors.startCommand}
              spellCheck={false}
              className="font-mono text-[13px]"
            />
          )}
        </Field>
      </div>
    </div>
  )
}
