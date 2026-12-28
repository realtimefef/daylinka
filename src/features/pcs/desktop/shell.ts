import type { CloudPc } from '@/store/compute'
import { fmtDate } from '@/lib/utils'
import { hash01 } from '../pcMeta'
import { listDir, nodeSize, type FsOps } from './fs'
import { basename, dirname, displayPath, resolvePath, type OsFamily } from './paths'
import { line, pythonVersion, shellDate, sysinfoLines, topLines, unameLine, type ShellLine } from './shellInfo'

export interface ShellContext {
  pc: CloudPc
  family: OsFamily
  user: string
  hostname: string
  home: string
  cwd: string
  fs: FsOps
  history: string[]
  resolution: string
  openInEditor: (path: string) => void
  closeTerminal: () => void
}

export interface ShellResult {
  lines: ShellLine[]
  cwd?: string
  clear?: boolean
  ping?: { host: string; ip: string }
}

type Command = (args: string[], ctx: ShellContext) => ShellResult

const ok = (lines: ShellLine[] = []): ShellResult => ({ lines })
const err = (text: string): ShellResult => ({ lines: [line(text, 'error')] })

/** Split on whitespace, keeping quoted strings together. */
export function tokenize(input: string) {
  const out: string[] = []
  const re = /"([^"]*)"|'([^']*)'|(>>|>)|([^\s"'>]+)/g
  let m: RegExpExecArray | null
  while ((m = re.exec(input))) out.push(m[1] ?? m[2] ?? m[3] ?? m[4] ?? '')
  return out
}

function splitFlags(args: string[]) {
  const flags = new Set<string>()
  const rest: string[] = []
  args.forEach((a) => {
    if (a.startsWith('-') && a.length > 1) a.slice(1).split('').forEach((f) => flags.add(f))
    else rest.push(a)
  })
  return { flags, rest }
}

const at = (ctx: ShellContext, p: string) => resolvePath(p, ctx.cwd, ctx.home)

function fakeIp(host: string) {
  if (host === 'localhost' || host === '127.0.0.1') return '127.0.0.1'
  if (/^\d+\.\d+\.\d+\.\d+$/.test(host)) return host
  const blocks = ['198.51.100', '203.0.113', '192.0.2']
  return `${blocks[Math.floor(hash01(host) * 3)]}.${10 + Math.floor(hash01(host + 'x') * 240)}`
}

const HELP: [string, string][] = [
  ['help', 'Show this list'],
  ['ls [-a] [-l] [path]', 'List files'],
  ['cd [path]', 'Change folder (.., ~ and full paths work)'],
  ['pwd', 'Print the current folder'],
  ['cat <file>', 'Print a file'],
  ['echo <text> [> file]', 'Print text, or write it to a file with > or >>'],
  ['mkdir [-p] <folder>', 'Create a folder'],
  ['touch <file>', 'Create an empty file'],
  ['rm [-r] <path>', 'Delete a file, or a folder with -r'],
  ['edit <file>', 'Open a file in the text editor'],
  ['whoami', 'Print your user name'],
  ['uname -a', 'Print system details'],
  ['date', 'Print the date and time'],
  ['sysinfo', 'Overview of this machine'],
  ['top', 'Snapshot of running processes'],
  ['ping <host>', 'Check the network (Ctrl+C stops)'],
  ['python3 --version', 'Print the Python version'],
  ['history', 'Commands you ran'],
  ['clear', 'Clear the screen (or Ctrl+L)'],
  ['exit', 'Close this terminal'],
]

const commands: Record<string, Command> = {
  help: () =>
    ok([
      line('Commands on this cloud PC:', 'bold'),
      ...HELP.map(([cmd, text]): ShellLine => [{ text: `  ${cmd.padEnd(22)}`, tone: 'accent' }, { text }]),
    ]),

  ls: (args, ctx) => {
    const { flags, rest } = splitFlags(args)
    const targets = rest.length ? rest : ['.']
    const out: ShellLine[] = []
    for (const t of targets) {
      const path = at(ctx, t)
      const node = ctx.fs.read(path)
      if (!node) {
        out.push(line(`ls: cannot access '${t}': No such file or directory`, 'error'))
        continue
      }
      if (targets.length > 1) out.push(line(`${t}:`, 'bold'))
      const entries = node.type === 'file' ? [{ name: basename(path), path, node }] : listDir(ctx.fs.root(), path, flags.has('a')) ?? []
      if (flags.has('l')) {
        entries.forEach((e) => {
          const isDir = e.node.type === 'dir'
          const size = isDir ? 4096 : nodeSize(e.node)
          out.push([
            { text: `${isDir ? 'drwxr-xr-x' : '-rw-r--r--'}  ${ctx.user.padEnd(8)} ${String(size).padStart(7)}  ${fmtDate(e.node.modified, { month: 'short', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false })}  `, tone: 'muted' },
            { text: e.name, tone: isDir ? 'accent' : undefined },
          ])
        })
      } else if (entries.length) {
        const segs: ShellLine = []
        entries.forEach((e, i) => {
          segs.push({ text: e.name, tone: e.node.type === 'dir' ? 'accent' : undefined })
          if (i < entries.length - 1) segs.push({ text: '  ' })
        })
        out.push(segs)
      }
    }
    return ok(out)
  },

  cd: (args, ctx) => {
    const target = args[0] ?? '~'
    const path = at(ctx, target)
    const node = ctx.fs.read(path)
    if (!node) return err(`cd: ${target}: No such file or directory`)
    if (node.type !== 'dir') return err(`cd: ${target}: Not a directory`)
    return { lines: [], cwd: path }
  },

  pwd: (_args, ctx) => ok([line(displayPath(ctx.cwd, ctx.family, ctx.home))]),

  cat: (args, ctx) => {
    if (!args.length) return err('cat: missing file name. Try: cat notes.md')
    const out: ShellLine[] = []
    for (const a of args) {
      const node = ctx.fs.read(at(ctx, a))
      if (!node) out.push(line(`cat: ${a}: No such file or directory`, 'error'))
      else if (node.type === 'dir') out.push(line(`cat: ${a}: Is a directory`, 'error'))
      else node.content.replace(/\n$/, '').split('\n').forEach((l) => out.push(line(l)))
    }
    return ok(out)
  },

  echo: (args) => ok([line(args.join(' '))]),

  whoami: (_args, ctx) => ok([line(ctx.family === 'windows' ? `${ctx.hostname}\\${ctx.user}` : ctx.user)]),

  hostname: (_args, ctx) => ok([line(ctx.hostname)]),

  uname: (args, ctx) => ok([line(unameLine(ctx.pc, ctx.family, ctx.hostname, args[0]))]),

  date: (_args, ctx) => ok([line(shellDate(ctx.family))]),

  clear: () => ({ lines: [], clear: true }),

  mkdir: (args, ctx) => {
    const { flags, rest } = splitFlags(args)
    if (!rest.length) return err('mkdir: missing folder name')
    const errors = rest.map((p) => ctx.fs.mkdir(at(ctx, p), flags.has('p'))).filter((e): e is string => !!e)
    return ok(errors.map((e) => line(`mkdir: ${e}`, 'error')))
  },

  touch: (args, ctx) => {
    if (!args.length) return err('touch: missing file name')
    const errors = args.map((p) => ctx.fs.touch(at(ctx, p))).filter((e): e is string => !!e)
    return ok(errors.map((e) => line(`touch: ${e}`, 'error')))
  },

  rm: (args, ctx) => {
    const { flags, rest } = splitFlags(args)
    if (!rest.length) return err('rm: missing operand')
    const recursive = flags.has('r') || flags.has('R')
    const out: ShellLine[] = []
    rest.forEach((p) => {
      const path = at(ctx, p)
      if (ctx.cwd === path || ctx.cwd.startsWith(path + '/')) {
        out.push(line(`rm: refusing to remove '${p}': you are inside it`, 'error'))
        return
      }
      const e = ctx.fs.remove(path, recursive)
      if (e && !(flags.has('f') && e.includes('No such file'))) out.push(line(`rm: ${e}`, 'error'))
    })
    return ok(out)
  },

  edit: (args, ctx) => {
    if (!args[0]) return err('edit: missing file name. Try: edit notes.md')
    const path = at(ctx, args[0])
    const node = ctx.fs.read(path)
    if (node?.type === 'dir') return err(`edit: ${args[0]}: Is a directory`)
    if (!ctx.fs.read(dirname(path))) return err(`edit: ${dirname(path)}: No such folder`)
    ctx.openInEditor(path)
    return ok([line(`Opening ${basename(path)} in Text editor`, 'muted')])
  },

  sysinfo: (_args, ctx) => ok(sysinfoLines(ctx.pc, ctx.user, ctx.hostname, ctx.resolution)),

  top: (_args, ctx) => ok(topLines(ctx.pc, ctx.family, ctx.user)),

  ping: (args) => {
    const host = args.find((a) => !a.startsWith('-'))
    if (!host) return err('ping: usage error: destination address required. Try: ping example.com')
    return { lines: [], ping: { host, ip: fakeIp(host) } }
  },

  python3: (args, ctx) => {
    if (args[0] === '--version' || args[0] === '-V') return ok([line(pythonVersion(ctx.pc))])
    if (!args[0]) return ok([line(`${pythonVersion(ctx.pc)}. The interactive prompt isn't available here; run a script with python3 <file>.`, 'muted')])
    const node = ctx.fs.read(at(ctx, args[0]))
    if (!node) return err(`python3: can't open file '${args[0]}': No such file or directory`)
    if (node.type === 'dir') return err(`python3: '${args[0]}' is a directory, not a script`)
    const prints = [...node.content.matchAll(/print\((?:f?)(["'])(.*?)\1(?:\s*\+\s*\w+)?\)/g)].map((m) => m[2] ?? '')
    return ok(prints.map((p) => line(p)))
  },

  history: (_args, ctx) => ok(ctx.history.map((h, i) => line(`${String(i + 1).padStart(5)}  ${h}`))),

  exit: (_args, ctx) => {
    ctx.closeTerminal()
    return ok()
  },
}

const ALIASES: Record<string, string> = {
  dir: 'ls',
  ll: 'ls',
  'get-childitem': 'ls',
  gci: 'ls',
  cls: 'clear',
  'clear-host': 'clear',
  type: 'cat',
  'get-content': 'cat',
  md: 'mkdir',
  del: 'rm',
  'remove-item': 'rm',
  python: 'python3',
  py: 'python3',
  neofetch: 'sysinfo',
  'get-date': 'date',
  'get-location': 'pwd',
  'set-location': 'cd',
  nano: 'edit',
  vim: 'edit',
  vi: 'edit',
  notepad: 'edit',
  code: 'edit',
}

function runOne(tokens: string[], ctx: ShellContext): ShellResult {
  const [raw, ...args] = tokens
  if (!raw) return ok()
  const name = raw.toLowerCase()
  const has = (o: object, k: string) => Object.hasOwn(o, k)
  const resolved = has(commands, raw) ? raw : has(ALIASES, name) ? ALIASES[name] : has(commands, name) && ctx.family === 'windows' ? name : undefined
  if (!resolved) return err(`${raw}: command not found. Type help to see what works here.`)
  const finalArgs = name === 'll' ? ['-l', ...args] : args
  return commands[resolved]!(finalArgs, ctx)
}

/** Run one line of input. Supports `cmd > file` and `cmd >> file`. */
export function runShell(input: string, ctx: ShellContext): ShellResult {
  const tokens = tokenize(input.trim())
  if (!tokens.length) return ok()
  const redirect = tokens.findIndex((t) => t === '>' || t === '>>')
  if (redirect === -1) return runOne(tokens, ctx)
  const target = tokens[redirect + 1]
  if (!target) return err("syntax error near unexpected token 'newline'")
  const result = runOne(tokens.slice(0, redirect), ctx)
  const errors = result.lines.filter((l) => l.some((s) => s.tone === 'error'))
  const output = result.lines.filter((l) => !l.some((s) => s.tone === 'error'))
  const text = output.map((l) => l.map((s) => s.text).join('')).join('\n')
  const writeErr = ctx.fs.writeFile(at(ctx, target), text ? text + '\n' : '', tokens[redirect] === '>>')
  return { ...result, lines: writeErr ? [...errors, line(writeErr, 'error')] : errors }
}

/** Tab completion for the last word. Returns the new input, or the options when ambiguous. */
export function completeInput(input: string, ctx: ShellContext): { value: string; options: string[] } {
  const match = /(\S*)$/.exec(input)
  const word = match?.[1] ?? ''
  const before = input.slice(0, input.length - word.length)
  if (!before.trim()) {
    const names = [...Object.keys(commands), ...Object.keys(ALIASES)].filter((c) => c.startsWith(word.toLowerCase()))
    if (names.length === 1) return { value: names[0]! + ' ', options: [] }
    return { value: input, options: names.length > 1 ? names.sort() : [] }
  }
  const normalized = word.replace(/\\/g, '/')
  const slash = normalized.lastIndexOf('/')
  const dirPart = slash >= 0 ? normalized.slice(0, slash + 1) : ''
  const prefix = slash >= 0 ? normalized.slice(slash + 1) : normalized
  const dirPath = at(ctx, dirPart || '.')
  const entries = (listDir(ctx.fs.root(), dirPath, prefix.startsWith('.')) ?? []).filter((e) => e.name.startsWith(prefix))
  if (entries.length === 1) {
    const e = entries[0]!
    return { value: `${before}${dirPart}${e.name}${e.node.type === 'dir' ? '/' : ' '}`, options: [] }
  }
  if (entries.length > 1) {
    const names = entries.map((e) => e.name)
    let common = prefix
    while (names.every((n) => n.startsWith(common + (names[0]![common.length] ?? '\u0000')))) common += names[0]![common.length]
    return { value: `${before}${dirPart}${common}`, options: common === prefix ? names : [] }
  }
  return { value: input, options: [] }
}
