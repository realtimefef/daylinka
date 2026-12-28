import { version as appVersion } from '../../../../package.json'
import { useServer } from '@/lib/api'
import { displayZoneLabel } from '@/lib/timezone'
import { useResolvedTheme, useTheme } from '@/store/theme'

/** "Chrome 141 on Windows" from a user agent string. Good enough for a support ticket. */
export function describeBrowser(ua: string) {
  const pick = (re: RegExp) => re.exec(ua)?.[1]?.split('.')[0]
  let browser = 'Unknown browser'
  const edge = pick(/Edg(?:e|A|iOS)?\/([\d.]+)/)
  const opera = pick(/OPR\/([\d.]+)/)
  const firefox = pick(/(?:Firefox|FxiOS)\/([\d.]+)/)
  const chrome = pick(/(?:Chrome|CriOS)\/([\d.]+)/)
  const safari = /Safari\//.test(ua) ? pick(/Version\/([\d.]+)/) : undefined
  if (edge) browser = `Edge ${edge}`
  else if (opera) browser = `Opera ${opera}`
  else if (firefox) browser = `Firefox ${firefox}`
  else if (chrome) browser = `Chrome ${chrome}`
  else if (safari) browser = `Safari ${safari}`

  let os = 'an unknown system'
  if (/Windows/.test(ua)) os = 'Windows'
  else if (/iPhone|iPad|iPod/.test(ua)) os = 'iOS'
  else if (/Mac OS X|Macintosh/.test(ua)) os = 'macOS'
  else if (/Android/.test(ua)) os = 'Android'
  else if (/CrOS/.test(ua)) os = 'ChromeOS'
  else if (/Linux/.test(ua)) os = 'Linux'
  return `${browser} on ${os}`
}

export interface DiagnosticRow {
  label: string
  value: string
}

/** What "Include diagnostics" would attach to a support request. Nothing from the workspace itself. */
export function useDiagnostics(): DiagnosticRow[] {
  const online = useServer((s) => s.online)
  const signedIn = useServer((s) => s.authenticated)
  const mode = useTheme((s) => s.mode)
  const resolved = useResolvedTheme()
  const theme = resolved === 'dark' ? 'Dark' : 'Light'
  const server =
    online === null
      ? 'Checking the Daylinka server'
      : online
        ? `Daylinka server reachable${signedIn ? ', signed in' : ''}`
        : 'Daylinka server not reachable from this browser; working on this device'
  return [
    { label: 'Browser', value: typeof navigator === 'undefined' ? 'Unknown' : describeBrowser(navigator.userAgent) },
    { label: 'Theme', value: mode === 'system' ? `${theme}, matching the system` : theme },
    { label: 'Time zone', value: displayZoneLabel() },
    { label: 'App version', value: appVersion },
    { label: 'Server status', value: server },
    { label: 'Window size', value: typeof window === 'undefined' ? 'Unknown' : `${window.innerWidth} × ${window.innerHeight}` },
  ]
}
