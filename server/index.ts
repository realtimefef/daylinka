import http from 'node:http'
import { createApp } from './app.ts'
import { config } from './config.ts'
import { cleanup, closeDb } from './db.ts'
import { RealtimeHub } from './realtime.ts'

/**
 * Daylinka server: REST API (/api), realtime relay (/ws) and, after `npm run build`, the web app itself.
 * Optional: the web app works without it and keeps everything on the device.
 *
 *   npm run server     API only (http://localhost:8787), restarts on changes
 *   npm run dev:all    web app + API together
 *   npm start          after npm run build: everything on one port
 */

const hub = new RealtimeHub()
const server = http.createServer(createApp(hub))
hub.attach(server)

cleanup()
setInterval(cleanup, 60 * 60_000).unref()

server.on('error', (err: NodeJS.ErrnoException) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`[kairo] Port ${config.port} is already in use. Stop the other process, or set PORT in .env to a free port.`)
  } else {
    console.error('[kairo] Server error:', err)
  }
  process.exit(1)
})

server.listen(config.port, () => {
  console.log(`[kairo] Server ${config.version} listening on http://localhost:${config.port}`)
  console.log(`[kairo] Database: ${config.dbPath}`)
})

let stopping = false
function shutdown() {
  if (stopping) return
  stopping = true
  hub.close()
  server.close(() => {
    closeDb()
    process.exit(0)
  })
  server.closeAllConnections()
  setTimeout(() => process.exit(0), 3000).unref()
}

process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)
