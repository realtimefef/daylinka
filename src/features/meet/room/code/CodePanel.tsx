import { useEffect, useMemo, useState } from 'react'
import CodeMirror, { EditorView } from '@uiw/react-codemirror'
import { BookOpen, Copy, Maximize2, Minimize2, Play, RotateCcw } from 'lucide-react'
import { ConfirmDialog, StatusPill, toast } from '@/components/ui'
import { useMeet } from '@/store/meet'
import { cn } from '@/lib/utils'
import { LANGUAGES, copyText, fmtTime, languageLabel, type CodeLanguage } from '../../meetUtils'
import { DifficultyMeter } from '../../DifficultyMeter'
import { useIsHost, useLive } from '../liveStore'
import { useRoom } from '../roomContext'
import { DarkButton, DarkIconButton, DarkPopover, DarkSelect, darkField } from '../ui'
import { STARTERS, asComment, languageExtension } from './languages'
import { runJavaScript } from './runner'

const LINE_TONE = {
  log: 'text-white/85',
  info: 'text-white/85',
  warn: 'text-warn',
  error: 'text-[color-mix(in_oklab,var(--color-critical),white_38%)]',
  system: 'text-white/55 italic',
} as const

function useNotes(roomId: string) {
  const key = `kairo:meet-notes:${roomId}`
  const [notes, setNotes] = useState(() => localStorage.getItem(key) ?? '')
  useEffect(() => {
    const t = setTimeout(() => {
      if (notes) localStorage.setItem(key, notes)
      else localStorage.removeItem(key)
    }, 400)
    return () => clearTimeout(t)
  }, [key, notes])
  return [notes, setNotes] as const
}

function QuestionPicker({ language, onPick }: { language: CodeLanguage; onPick: (title: string, text: string) => void }) {
  const questions = useMeet((s) => s.questions)
  return (
    <DarkPopover
      label="Question bank"
      side="bottom"
      className="w-[min(360px,calc(100vw-16px))]"
      trigger={({ toggle, open }) => (
        <DarkButton icon={<BookOpen className="size-4" aria-hidden />} onClick={toggle} aria-expanded={open}>
          Questions
        </DarkButton>
      )}
    >
      {(close) =>
        questions.length === 0 ? (
          <p className="px-2.5 py-3 text-[13px] text-white/60">The question bank is empty. Add questions from the Interview question bank tab in Meet.</p>
        ) : (
          <ul className="max-h-80 overflow-y-auto">
            {questions.map((q) => (
              <li key={q.id}>
                <button
                  type="button"
                  onClick={() => {
                    onPick(q.title, asComment(language, [`Question: ${q.title} (${q.difficulty})`, '', q.prompt]))
                    close()
                  }}
                  className="flex w-full flex-col items-start gap-0.5 rounded-md px-2.5 py-2 text-left hover:bg-white/10"
                >
                  <span className="flex w-full items-center justify-between gap-3 text-[13.5px] text-white">
                    {q.title}
                    <DifficultyMeter difficulty={q.difficulty} onDark className="shrink-0" />
                  </span>
                  <span className="line-clamp-2 text-[12px] text-white/55">{q.prompt}</span>
                </button>
              </li>
            ))}
          </ul>
        )
      }
    </DarkPopover>
  )
}

/** Shared code editor. Everyone edits the same document; the latest edit wins. */
export function CodePanel() {
  const { controller, room, stage, setStage, setPanel } = useRoom()
  const code = useLive((s) => s.code)
  const run = useLive((s) => s.run)
  const running = useLive((s) => s.running)
  const selfName = useLive((s) => s.self.name)
  const selfId = useLive((s) => s.selfId)
  const isHost = useIsHost()
  const [tab, setTab] = useState<'output' | 'notes'>('output')
  const [confirmReset, setConfirmReset] = useState(false)
  const [notes, setNotes] = useNotes(room.id)
  const onStage = stage === 'code'
  const showNotes = room.kind === 'interview' && isHost
  const canRun = code.language === 'javascript'

  const extensions = useMemo(() => [languageExtension(code.language), EditorView.lineWrapping], [code.language])

  const changeLanguage = (lang: CodeLanguage) => {
    if (lang === code.language) return
    const untouched = !code.text.trim() || code.text === STARTERS[code.language]
    controller.setLanguage(lang, untouched ? STARTERS[lang] : code.text)
    if (!untouched) toast(`Switched to ${languageLabel(lang)}`, { description: `Your code was kept. Use Reset to load the ${languageLabel(lang)} starter.` })
  }

  const runCode = async () => {
    if (!canRun || running) return
    setTab('output')
    controller.setRunning(true)
    const result = await runJavaScript(code.text, selfName)
    controller.publishRun(result)
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex flex-wrap items-center gap-2 border-b border-white/10 px-3 py-2">
        <DarkSelect value={code.language} onChange={(e) => changeLanguage(e.target.value as CodeLanguage)} aria-label="Editor language" className="w-36">
          {LANGUAGES.map((l) => (
            <option key={l.value} value={l.value}>
              {l.label}
            </option>
          ))}
        </DarkSelect>
        {room.kind === 'interview' && (
          <QuestionPicker
            language={code.language}
            onPick={(title, header) => {
              controller.editCode(`${header}\n\n${code.text}`)
              toast('Question added to the editor', { description: `${title} is at the top of the shared code.` })
            }}
          />
        )}
        <div className="ml-auto flex items-center gap-1">
          <DarkIconButton
            label="Copy code"
            onClick={async () => {
              const ok = await copyText(code.text)
              toast(ok ? 'Code copied' : 'Couldn’t copy the code', { tone: ok ? 'success' : 'error', description: ok ? undefined : 'Select the code in the editor and copy it with your keyboard.' })
            }}
          >
            <Copy className="size-4" />
          </DarkIconButton>
          <DarkIconButton label="Reset to the starter code" onClick={() => setConfirmReset(true)}>
            <RotateCcw className="size-4" />
          </DarkIconButton>
          <DarkIconButton
            label={onStage ? 'Move code back to the side panel' : 'Put code on stage'}
            onClick={() => {
              if (onStage) {
                setStage('videos')
                setPanel('code')
              } else setStage('code')
            }}
          >
            {onStage ? <Minimize2 className="size-4" /> : <Maximize2 className="size-4" />}
          </DarkIconButton>
          <DarkButton
            variant="solid"
            icon={<Play className="size-3.5" aria-hidden />}
            onClick={() => void runCode()}
            disabled={!canRun || running}
            title={canRun ? 'Run the code in your browser (3 second limit)' : `${languageLabel(code.language)} needs a cloud runner`}
            className="ml-1"
          >
            {running ? 'Running…' : 'Run'}
          </DarkButton>
        </div>
      </div>

      <div className="relative min-h-[180px] flex-1 overflow-hidden" aria-label="Shared code editor">
        <CodeMirror
          value={code.text}
          height="100%"
          theme="dark"
          extensions={extensions}
          onChange={(value) => controller.editCode(value)}
          basicSetup={{ foldGutter: false, highlightActiveLineGutter: true }}
          className="absolute inset-0"
        />
      </div>
      <p className="border-t border-white/10 px-3 py-1.5 text-[12px] text-white/45">
        {code.author && code.author !== selfId ? `Last edit by ${code.authorName}. ` : ''}Everyone in the room edits this code together.
      </p>

      <div className={cn('flex shrink-0 flex-col border-t border-white/10', onStage ? 'h-48' : 'h-44')}>
        <div className="flex items-center gap-1 px-2 pt-1.5" role="tablist" aria-label="Output and notes">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'output'}
            onClick={() => setTab('output')}
            className={cn('rounded-md px-2.5 py-1 text-[12.5px] font-medium', tab === 'output' ? 'bg-white/10 text-white' : 'text-white/60 hover:text-white')}
          >
            Output
          </button>
          {showNotes && (
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'notes'}
              onClick={() => setTab('notes')}
              className={cn('rounded-md px-2.5 py-1 text-[12.5px] font-medium', tab === 'notes' ? 'bg-white/10 text-white' : 'text-white/60 hover:text-white')}
            >
              Private notes
            </button>
          )}
          {tab === 'output' && run && (
            <span className="ml-auto flex items-center gap-2 pr-1 text-[12px] text-white/50">
              <StatusPill status={run.status === 'ok' ? 'healthy' : run.status === 'timeout' ? 'warning' : 'failed'} label={run.status === 'ok' ? 'Finished' : run.status === 'timeout' ? 'Timed out' : 'Error'} />
              <span className="tnum hidden sm:inline">
                {run.ms} ms, run by {run.by} at {fmtTime(new Date(run.at))}
              </span>
            </span>
          )}
        </div>
        {tab === 'notes' && showNotes ? (
          <div className="flex min-h-0 flex-1 flex-col gap-1 p-2">
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              aria-label="Private interviewer notes"
              placeholder="Signals, follow-up questions, concerns"
              className={cn(darkField, 'min-h-0 flex-1 resize-none py-2 leading-relaxed')}
            />
            <p className="text-[11.5px] text-white/45">Only you can see these. They’re saved on this device.</p>
          </div>
        ) : (
          <pre className="min-h-0 flex-1 overflow-auto whitespace-pre-wrap break-words px-3 py-2 font-mono text-[12.5px] leading-relaxed" aria-live="polite">
            {!canRun ? (
              <span className="text-white/55">
                Run works for JavaScript, right in your browser. {languageLabel(code.language)} needs a cloud runner, which this room doesn’t have. Switch the language to JavaScript to run code here.
              </span>
            ) : running ? (
              <span className="text-white/55">Running…</span>
            ) : !run ? (
              <span className="text-white/55">Select Run to execute the code. console.log output appears here for everyone.</span>
            ) : run.lines.length === 0 ? (
              <span className="text-white/55">The code ran without printing anything.</span>
            ) : (
              run.lines.map((l, i) => (
                <span key={i} className={cn('block', LINE_TONE[l.level])}>
                  {l.level === 'error' && !/^\w*Error\b/.test(l.text) ? `Error: ${l.text}` : l.level === 'warn' ? `Warning: ${l.text}` : l.text}
                </span>
              ))
            )}
          </pre>
        )}
      </div>

      <ConfirmDialog
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        onConfirm={() => {
          controller.setLanguage(code.language, STARTERS[code.language])
          toast('Editor reset', { description: `Everyone now sees the ${languageLabel(code.language)} starter.` })
        }}
        title="Reset the editor?"
        description={`This replaces the code for everyone in the room with the ${languageLabel(code.language)} starter. You can’t undo it.`}
        confirmLabel="Reset code"
        danger
      />
    </div>
  )
}
