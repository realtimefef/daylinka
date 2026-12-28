import { DEFAULT_TIME_ZONE, installTimeZone } from './timezone'

/**
 * Side-effect module, imported first in main.tsx: installs the display time zone before any
 * other module creates a date. Reads the signed-in user's zone straight from storage, because
 * the auth store isn't created yet.
 */
function savedZone() {
  try {
    const raw = localStorage.getItem('kairo:auth')
    const saved = raw ? (JSON.parse(raw) as { state?: { user?: { timezone?: string } | null }; version?: number }) : null
    // Accounts saved before version 1 used the browser's zone by accident; they move to GMT+0 (see the auth store migration)
    if (!saved?.version) return DEFAULT_TIME_ZONE
    return saved.state?.user?.timezone || DEFAULT_TIME_ZONE
  } catch {
    return DEFAULT_TIME_ZONE
  }
}

installTimeZone(savedZone())
