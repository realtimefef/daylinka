import { existsSync } from 'node:fs'
import path from 'node:path'
import express, { type Express } from 'express'
import { assistantModel } from './assistant.ts'
import { config } from './config.ts'
import { errorHandler, securityHeaders } from './http.ts'
import type { RealtimeHub } from './realtime.ts'
import { assistantRouter } from './routes/assistant.ts'
import { authRouter } from './routes/auth.ts'
import { stateRouter } from './routes/state.ts'
import { workspaceRouter } from './routes/workspace.ts'

function isApiPath(p: string) {
  return p === '/api' || p.startsWith('/api/') || p === '/ws' || p.startsWith('/ws/')
}

/** Serve the production build from dist/ with an SPA fallback, when it exists. */
function serveApp(app: Express) {
  const index = path.join(config.distDir, 'index.html')
  if (!existsSync(index)) {
    app.get('/', (_req, res) => {
      res
        .type('text/plain')
        .send('The Daylinka API server is running. Start the web app with npm run dev (or npm run dev:all), or run npm run build so this server serves it too.')
    })
    return
  }
  // Hashed bundles never change; a missing one is a real 404, not the app shell
  app.use('/assets', express.static(path.join(config.distDir, 'assets'), { immutable: true, maxAge: '1y', fallthrough: false }))
  app.use(express.static(config.distDir, { index: false, maxAge: '1h' }))
  app.use((req, res, next) => {
    if ((req.method !== 'GET' && req.method !== 'HEAD') || isApiPath(req.path)) return next()
    res.set('Cache-Control', 'no-cache')
    res.sendFile(index)
  })
}

/** One public address: www.<domain> redirects permanently to <domain> (from KAIRO_PUBLIC_URL). Local development is untouched. */
function canonicalHost(): express.RequestHandler {
  const target = config.publicUrl ? new URL(config.publicUrl) : null
  return (req, res, next) => {
    if (target && req.hostname === `www.${target.hostname}`) {
      res.redirect(301, `${target.origin}${req.originalUrl}`)
      return
    }
    next()
  }
}

export function createApp(hub: RealtimeHub) {
  const app = express()
  app.disable('x-powered-by')
  // Loopback locally (Vite dev proxy); one hop on Render; see config.trustProxy
  app.set('trust proxy', config.trustProxy)
  app.use(canonicalHost())
  app.use(securityHeaders)

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, version: config.version, assistantModel: assistantModel() })
  })
  app.use('/api', authRouter(hub))
  app.use('/api', stateRouter(hub))
  app.use('/api', workspaceRouter(hub))
  app.use('/api', assistantRouter())
  app.use('/api', (req, res) => {
    res.status(404).json({ error: 'not_found', message: `There’s no API route for ${req.method} ${req.baseUrl}${req.path}.` })
  })

  serveApp(app)
  app.use(errorHandler)
  return app
}
