// Writes dist/sitemap.xml with every public page of the site. Runs after `vite build`.
// Pages come from src/features/site/pages.ts; help articles, categories, customer stories and
// job posts come from their data files, so new content is listed automatically on the next deploy.
import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '..')
const SITE = (process.env.KAIRO_PUBLIC_URL || 'https://daylinka-app.onrender.com').replace(/\/+$/, '')
const read = (rel) => readFileSync(path.join(root, rel), 'utf8')
const slugs = (text) => [...text.matchAll(/^\s+slug: '([^']+)'/gm)].map((m) => m[1])

const staticPaths = [...read('src/features/site/pages.ts').matchAll(/path: '([^']+)'/g)].map((m) => m[1]).filter((p) => !p.includes(':'))
const contentDir = path.join(root, 'src/features/site/support/content')
const articleSlugs = readdirSync(contentDir)
  .filter((f) => f.endsWith('.tsx'))
  .flatMap((f) => slugs(readFileSync(path.join(contentDir, f), 'utf8')))

const pages = [
  '/',
  ...staticPaths,
  ...slugs(read('src/features/site/support/categories.ts')).map((s) => `/support/${s}`),
  ...articleSlugs.map((s) => `/support/articles/${s}`),
  ...slugs(read('src/features/site/company/customers.ts')).map((s) => `/company/customers/${s}`),
  ...slugs(read('src/features/site/company/jobs.ts')).map((s) => `/company/careers/${s}`),
]

const priority = (p) => (p === '/' ? '1.0' : /^\/(product|solutions)\/|^\/(pricing|enterprise)$/.test(p) ? '0.8' : p.startsWith('/legal/') ? '0.3' : '0.6')
const today = new Date().toISOString().slice(0, 10)
const xml = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...[...new Set(pages)].map((p) => `  <url><loc>${SITE}${p}</loc><lastmod>${today}</lastmod><priority>${priority(p)}</priority></url>`),
  '</urlset>',
  '',
].join('\n')

const dist = path.join(root, 'dist')
if (!existsSync(dist)) {
  console.error('dist/ not found. Run vite build first.')
  process.exit(1)
}
writeFileSync(path.join(dist, 'sitemap.xml'), xml)
console.log(`sitemap.xml: ${new Set(pages).size} pages on ${SITE}`)
