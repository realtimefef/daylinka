# Daylinka

Daylinka is a workspace for your plans, people and projects.

**Website:** https://daylinka-app.onrender.com  
**Repository:** https://github.com/realtimefef/daylinka

## Run locally

Requires Node.js 24 or newer.

```bash
npm ci
npm run dev:all
```

The web app runs at `http://localhost:5173`; the API and realtime server run on port `8787`. Copy `.env.example` to `.env` for optional server settings. The app can also run in browser-only mode with `npm run dev`.

## Deploy on Render

Daylinka is a **full-stack Node web service**, not a Render Static Site. Its Node server serves the compiled Vite frontend, REST API, and realtime WebSocket endpoint on the same port.

This repository includes a Render Blueprint that creates a service named **`daylinka-app`**. In Render, choose **New → Blueprint**, connect this repository, and apply the Blueprint. Do not reuse the old manually configured Static Site as the app server: a Static Site cannot run `npm start` or serve the API/WebSocket endpoints.

The Blueprint runs:

- Build: `npm ci --include=dev && npm run build`
- Start: `npm start`
- Health check: `/api/health`

It uses Node 24, the Singapore region, and a persistent disk mounted at `/var/data` for SQLite. The confirmed public URL is `https://daylinka-app.onrender.com`. Verify the web service is healthy before adding any custom domain in Render's **Settings → Custom Domains**. Render provisions HTTPS after the domain is verified. The configured 0.5 CPU / 512 MB web-service plan and persistent disk are paid Render resources.

The assistant can use the built-in engine without an API key. Add `ANTHROPIC_API_KEY` in the Render Dashboard only to enable the optional Anthropic model.

## Brand colours

- Deep plum: `#351A3E`
- Warm coral: `#FF8069`
- Soft cream: `#FFF6EC`
