/**
 * Side-effect module, imported in main.tsx before any store loads. When the bundled demo data
 * changes (new names, places or records), saved copies of the old demo data in this browser are
 * cleared once so the new data loads. Sign-in, theme and the server session are kept; with a
 * server account, workspace data is pulled again from the server.
 */
const VERSION_KEY = 'kairo:data-version'
const CURRENT = '2'
const KEEP = new Set(['kairo:auth', 'kairo:theme', 'kairo:token', 'kairo:sync-owner', VERSION_KEY])

try {
  if (localStorage.getItem(VERSION_KEY) !== CURRENT) {
    for (const key of Object.keys(localStorage)) {
      if (key.startsWith('kairo:') && !KEEP.has(key)) localStorage.removeItem(key)
    }
    localStorage.setItem(VERSION_KEY, CURRENT)
  }
} catch {
  // Storage unavailable (private mode): nothing saved, nothing to refresh
}
