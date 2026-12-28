import type { RunLine, RunResult } from '../protocol'

/**
 * Runs JavaScript in a throwaway Web Worker made from a Blob, so user code can't touch the page.
 * console output is captured; the worker is terminated after the time limit.
 */

const WORKER_SOURCE = `
const fmt = (v) => {
  if (typeof v === 'string') return v
  if (v instanceof Error) return v.name + ': ' + v.message
  if (typeof v === 'function') return '[Function ' + (v.name || 'anonymous') + ']'
  if (typeof v === 'undefined') return 'undefined'
  try {
    const seen = new WeakSet()
    return JSON.stringify(v, (k, val) => {
      if (typeof val === 'bigint') return val.toString() + 'n'
      if (val instanceof Map) return Object.fromEntries(val)
      if (val instanceof Set) return Array.from(val)
      if (typeof val === 'object' && val !== null) {
        if (seen.has(val)) return '[Circular]'
        seen.add(val)
      }
      return val
    }, 2) ?? String(v)
  } catch (e) {
    return String(v)
  }
}
const send = (level, args) => postMessage({ type: 'log', level, text: args.map(fmt).join(' ') })
console.log = (...a) => send('log', a)
console.info = (...a) => send('info', a)
console.debug = (...a) => send('log', a)
console.warn = (...a) => send('warn', a)
console.error = (...a) => send('error', a)
console.table = (...a) => send('log', a)
self.onerror = (msg) => { postMessage({ type: 'error', text: String(msg) }); return true }
self.onunhandledrejection = (e) => postMessage({ type: 'error', text: 'Unhandled rejection: ' + fmt(e.reason) })
self.onmessage = async (e) => {
  try {
    const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor
    await new AsyncFunction(e.data)()
    postMessage({ type: 'done' })
  } catch (err) {
    postMessage({ type: 'error', text: err && err.name ? err.name + ': ' + err.message : String(err) })
    postMessage({ type: 'done' })
  }
}
`

type WorkerMessage = { type: 'log'; level: RunLine['level']; text: string } | { type: 'error'; text: string } | { type: 'done' }

const MAX_LINES = 400

export function runJavaScript(code: string, by: string, timeoutMs = 3000): Promise<RunResult> {
  return new Promise((resolve) => {
    const started = performance.now()
    const lines: RunLine[] = []
    let failed = false
    let finished = false
    let quiet: ReturnType<typeof setTimeout> | null = null
    const url = URL.createObjectURL(new Blob([WORKER_SOURCE], { type: 'text/javascript' }))
    const worker = new Worker(url)

    const finish = (status: RunResult['status']) => {
      if (finished) return
      finished = true
      clearTimeout(hard)
      if (quiet) clearTimeout(quiet)
      worker.terminate()
      URL.revokeObjectURL(url)
      if (status === 'timeout') lines.push({ level: 'system', text: `Stopped after ${timeoutMs / 1000} seconds. Look for an infinite loop or a long-running timer.` })
      resolve({ id: `run-${Date.now().toString(36)}`, by, at: Date.now(), ms: Math.round(performance.now() - started), status, lines })
    }

    let done = false
    const hard = setTimeout(() => finish(done ? (failed ? 'error' : 'ok') : 'timeout'), timeoutMs)
    // After the main code finishes, wait briefly for timers and promises to log
    const settle = () => {
      if (quiet) clearTimeout(quiet)
      quiet = setTimeout(() => finish(failed ? 'error' : 'ok'), 350)
    }

    worker.onmessage = (e: MessageEvent<WorkerMessage>) => {
      const msg = e.data
      if (msg.type === 'log') {
        if (lines.length < MAX_LINES) lines.push({ level: msg.level, text: msg.text })
        else if (lines.length === MAX_LINES) lines.push({ level: 'system', text: 'Output cut off after 400 lines.' })
        if (done) settle()
      } else if (msg.type === 'error') {
        failed = true
        lines.push({ level: 'error', text: msg.text })
        if (done) settle()
      } else if (msg.type === 'done') {
        done = true
        settle()
      }
    }
    worker.onerror = (e) => {
      e.preventDefault()
      failed = true
      lines.push({ level: 'error', text: e.message || 'The code could not run.' })
      done = true
      settle()
    }
    worker.postMessage(code)
  })
}
