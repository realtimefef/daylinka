# Daylinka

Daylinka is a workspace for your plans, people and projects.

**Website:** https://daylinka.com  
**Repository:** https://github.com/realtimefef/daylinka

## Run locally

Requires Node.js 24 or newer.

```bash
npm ci
npm run dev:all
```

The web app runs at `http://localhost:5173`; the API and realtime server run on port `8787`. Copy `.env.example` to `.env` for optional server settings. The app can also run in browser-only mode with `npm run dev`.

## Deploy on Render

This repository includes a Render Blueprint. In Render, choose **New → Blueprint**, connect this repository and deploy the `daylinka` web service.

The Blueprint builds the Vite app, starts the Node server, checks `/api/health`, and mounts a persistent disk at `/var/data` for the SQLite database. It uses Node 24 and the Singapore region.

After the first deploy, open the service's **Settings → Custom Domains** and follow Render's DNS instructions for `daylinka.com`. Render provisions HTTPS after the domain is verified. The configured 0.5 CPU / 512 MB web-service plan and persistent disk are paid Render resources.

The assistant can use the built-in engine without an API key. Add `ANTHROPIC_API_KEY` in the Render Dashboard only to enable the optional Anthropic model.

## Brand colours

- Deep plum: `#351A3E`
- Warm coral: `#FF8069`
- Soft cream: `#FFF6EC`
