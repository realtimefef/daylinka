import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import { cn } from '@/lib/utils'
import { hash01, OS_INFO } from '../../pcMeta'
import { useDesktop, type AppWindowProps } from '../context'
import { basename, displayPath } from '../paths'
import { completeInput, runShell, type ShellContext } from '../shell'
import { line, type ShellLine, type Tone } from '../shellInfo'

interface Entry {
  id: number
  parts: ShellLine
}

const TONES: Record<Tone, string> = {
  muted: 'text-white/45',
  error: 'text-[#ff9b9b]',
  accent: 'text-[#8ec2ff]',
  good: 'text-[#7ee2a8]',
  warn: 'text-[#f6c86b]',
  bold: 'font-semibold text-white',
}

const MAX_LINES = 600

interface PingRun {
  timer: ReturnType<typeof setInterval>
  host: string
  ip: string
  times: number[]
}

export function TerminalApp({ close, active }: AppWindowProps) {
  const env = useDesktop()
  const { family, user, hostname, home, pc } = env
  const windows = family === 'windows'
  const nextId = useRef(0)
  const make = (parts: ShellLine): Entry => ({ id: nextId.current++, parts })
  const [entries, setEntries] = useState<Entry[]>(() => [
    make(line(`Remote session on ${pc.name}, ${OS_INFO[pc.os].label}`, 'bold')),
    make(line('Type help to see the commands you can use here.', 'muted')),
    make(line('')),
  ])
  const [cwd, setCwd] = useState(home)
  const [input, setInput] = useState('')
  const [history, setHistory] = useState<string[]>([])
  const [histIdx, setHistIdx] = useState<number | null>(null)
  const [busy, setBusy] = useState(false)
  const pingRef = useRef<PingRun | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  const push = (lines: ShellLine[]) => setEntries((prev) => [...prev, ...lines.map(make)].slice(-MAX_LINES))

  useLayoutEffect(() => {
    const el = scrollRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [entries])

  useEffect(() => {
    if (active) inputRef.current?.focus({ preventScroll: true })
  }, [active])

  useEffect(() => () => {
    if (pingRef.current) clearInterval(pingRef.current.timer)
  }, [])

  const prompt: ShellLine = windows
    ? [{ text: `PS ${displayPath(cwd, family, home)}> `, tone: 'accent' }]
    : [
        { text: `${user}@${hostname}`, tone: 'good' },
        { text: ':' },
        { text: displayPath(cwd, family, home, true), tone: 'accent' },
        { text: '$ ' },
      ]

  const ctx = (): ShellContext => ({
    pc,
    family,
    user,
    hostname,
    home,
    cwd,
    fs: env.fs,
    history,
    resolution: env.resolution,
    openInEditor: (path) => env.openApp('editor', { path, title: basename(path) }),
    closeTerminal: close,
  })

  const finishPing = (interrupted: boolean) => {
    const run = pingRef.current
    if (!run) return
    clearInterval(run.timer)
    pingRef.current = null
    setBusy(false)
    const n = run.times.length
    const min = n ? Math.min(...run.times) : 0
    const max = n ? Math.max(...run.times) : 0
    const avg = n ? run.times.reduce((a, b) => a + b, 0) / n : 0
    const out: ShellLine[] = interrupted ? [line('^C')] : []
    if (windows) {
      out.push(
        line(''),
        line(`Ping statistics for ${run.ip}:`),
        line(`    Packets: Sent = ${n}, Received = ${n}, Lost = 0 (0% loss),`),
        line('Approximate round trip times in milli-seconds:'),
        line(`    Minimum = ${Math.round(min)}ms, Maximum = ${Math.round(max)}ms, Average = ${Math.round(avg)}ms`),
      )
    } else {
      const mdev = n ? Math.sqrt(run.times.reduce((a, t) => a + (t - avg) ** 2, 0) / n) : 0
      out.push(
        line(''),
        line(`--- ${run.host} ping statistics ---`),
        line(`${n} packets transmitted, ${n} received, 0% packet loss, time ${Math.max(0, n - 1) * 1001}ms`),
        line(`rtt min/avg/max/mdev = ${min.toFixed(3)}/${avg.toFixed(3)}/${max.toFixed(3)}/${mdev.toFixed(3)} ms`),
      )
    }
    push(out)
  }

  const startPing = (host: string, ip: string) => {
    push([line(windows ? `Pinging ${host} [${ip}] with 32 bytes of data:` : `PING ${host} (${ip}) 56(84) bytes of data.`)])
    const base = ip === '127.0.0.1' ? 0.05 : 8 + hash01(host) * 42
    setBusy(true)
    const timer = setInterval(() => {
      const run = pingRef.current
      if (!run) return
      const t = base * (0.85 + Math.random() * 0.35)
      run.times.push(t)
      const seq = run.times.length
      push([
        line(
          windows
            ? `Reply from ${ip}: bytes=32 time${t < 1 ? '<1' : `=${Math.round(t)}`}ms TTL=56`
            : `64 bytes from ${host} (${ip}): icmp_seq=${seq} ttl=56 time=${t < 1 ? t.toFixed(3) : t.toFixed(1)} ms`,
        ),
      ])
      if (seq >= 4) finishPing(false)
    }, 1000)
    pingRef.current = { timer, host, ip, times: [] }
  }

  const submit = () => {
    const cmd = input
    push([[...prompt, { text: cmd }]])
    setInput('')
    setHistIdx(null)
    if (!cmd.trim()) return
    const nextHistory = [...history, cmd].slice(-200)
    setHistory(nextHistory)
    const result = runShell(cmd, { ...ctx(), history: nextHistory })
    if (result.clear) {
      setEntries([])
    } else if (result.lines.length) {
      push(result.lines)
    }
    if (result.cwd) setCwd(result.cwd)
    if (result.ping) startPing(result.ping.host, result.ping.ip)
  }

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.ctrlKey && e.key.toLowerCase() === 'c') {
      // Leave copy alone when text is selected
      if (!busy && window.getSelection()?.toString()) return
      e.preventDefault()
      if (busy) finishPing(true)
      else {
        push([[...prompt, { text: input }, { text: '^C', tone: 'muted' }]])
        setInput('')
      }
      return
    }
    if (e.ctrlKey && e.key.toLowerCase() === 'l') {
      e.preventDefault()
      setEntries([])
      return
    }
    if (busy) {
      e.preventDefault()
      return
    }
    if (e.key === 'Enter') {
      e.preventDefault()
      submit()
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      if (!history.length) return
      const idx = histIdx === null ? history.length - 1 : Math.max(0, histIdx - 1)
      setHistIdx(idx)
      setInput(history[idx] ?? '')
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      if (histIdx === null) return
      const idx = histIdx + 1
      if (idx >= history.length) {
        setHistIdx(null)
        setInput('')
      } else {
        setHistIdx(idx)
        setInput(history[idx] ?? '')
      }
    } else if (e.key === 'Tab' && input.trim()) {
      // Tab completes when there is something to complete; on an empty line it moves focus as usual
      e.preventDefault()
      const { value, options } = completeInput(input, ctx())
      setInput(value)
      if (options.length) push([[...prompt, { text: input }], line(options.join('  '), 'accent')])
    }
  }

  return (
    <div
      ref={scrollRef}
      className="on-dark h-full overflow-auto bg-chrome p-3 font-mono text-[13px] leading-[1.5] text-white/85"
      onMouseUp={() => {
        if (!window.getSelection()?.toString()) inputRef.current?.focus({ preventScroll: true })
      }}
    >
      <div role="log" aria-label="Terminal output">
        {entries.map((entry) => (
          <div key={entry.id} className="min-h-[1.5em] whitespace-pre-wrap break-words">
            {entry.parts.map((seg, i) => (
              <span key={i} className={seg.tone ? TONES[seg.tone] : undefined}>
                {seg.text}
              </span>
            ))}
          </div>
        ))}
      </div>
      <div className={cn('flex items-baseline whitespace-pre', busy && 'opacity-0')}>
        {prompt.map((seg, i) => (
          <span key={i} className={seg.tone ? TONES[seg.tone] : undefined}>
            {seg.text}
          </span>
        ))}
        <input
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={onKeyDown}
          aria-label="Terminal command"
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          className="min-w-0 flex-1 bg-transparent font-mono text-[13px] text-white caret-dawn outline-none focus-visible:outline-none"
        />
      </div>
    </div>
  )
}
