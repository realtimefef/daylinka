export type OsFamily = 'windows' | 'linux'

/** Split an absolute path into its parts: "/home/alex" -> ["home", "alex"] */
export function splitPath(path: string) {
  return path.split('/').filter(Boolean)
}

export function joinPath(parts: string[]) {
  return '/' + parts.join('/')
}

export function basename(path: string) {
  const parts = splitPath(path)
  return parts[parts.length - 1] ?? '/'
}

export function dirname(path: string) {
  const parts = splitPath(path)
  return joinPath(parts.slice(0, -1))
}

/**
 * Resolve user input against the working directory. Accepts both slash styles,
 * an optional drive letter ("C:\Users"), "~", "." and "..".
 */
export function resolvePath(input: string, cwd: string, home: string) {
  let s = input.trim().replace(/\\/g, '/').replace(/^[a-zA-Z]:/, '')
  if (s === '') return cwd
  if (s === '~' || s.startsWith('~/')) s = home + s.slice(1)
  if (!s.startsWith('/')) s = `${cwd}/${s}`
  const out: string[] = []
  for (const part of s.split('/')) {
    if (!part || part === '.') continue
    if (part === '..') out.pop()
    else out.push(part)
  }
  return joinPath(out)
}

/** How a path reads to the person at the keyboard. */
export function displayPath(path: string, family: OsFamily, home: string, shortHome = false) {
  if (family === 'windows') {
    return 'C:\\' + splitPath(path).join('\\')
  }
  if (shortHome && (path === home || path.startsWith(home + '/'))) return '~' + path.slice(home.length)
  return path
}

export function slugHost(name: string) {
  return (
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 30) || 'cloud-pc'
  )
}

export function safeUser(username: string | undefined) {
  const u = (username ?? '').toLowerCase().replace(/[^a-z0-9_-]/g, '')
  return u || 'user'
}

export function homeFor(family: OsFamily, user: string) {
  return family === 'windows' ? `/Users/${user}` : `/home/${user}`
}

export function isValidName(name: string) {
  return name.length > 0 && name.length <= 80 && !/[\\/:*?"<>|]/.test(name) && name !== '.' && name !== '..'
}
