import { isValidElement, type ReactNode } from 'react'
import type { TocItem } from '../blocks'
import { CATEGORIES, type CategorySlug } from './categories'
import { ACCOUNT } from './content/account'
import { BOTS_AUTOMATIONS } from './content/botsAutomations'
import { CLOUD_PCS } from './content/cloudPcs'
import { GETTING_STARTED } from './content/gettingStarted'
import { MEET } from './content/meet'
import { MESSAGES_PEOPLE } from './content/messagesPeople'
import { ORGANIZE } from './content/organize'
import { Note, TableWrap } from './content/parts'
import { SECURITY } from './content/security'
import { TASKS_REPORTS } from './content/tasksReports'
import type { HelpArticle } from './content/types'

export type { HelpArticle }

/** Every help article, grouped by category in help center order. */
export const ARTICLES: HelpArticle[] = [
  ...GETTING_STARTED,
  ...MEET,
  ...MESSAGES_PEOPLE,
  ...TASKS_REPORTS,
  ...BOTS_AUTOMATIONS,
  ...CLOUD_PCS,
  ...ORGANIZE,
  ...ACCOUNT,
  ...SECURITY,
].sort((a, b) => CATEGORIES.findIndex((c) => c.slug === a.category) - CATEGORIES.findIndex((c) => c.slug === b.category))

export function articleBySlug(slug: string | undefined) {
  return ARTICLES.find((a) => a.slug === slug)
}

export function articlesIn(category: CategorySlug) {
  return ARTICLES.filter((a) => a.category === category)
}

export const POPULAR_ARTICLES = ARTICLES.filter((a) => a.popular)

/** Most recently updated first. */
export function recentlyUpdated(count: number) {
  return [...ARTICLES].sort((a, b) => b.updated.localeCompare(a.updated)).slice(0, count)
}

// ---------------------------------------------------------------------------
// Reading the JSX body as text, for search, reading time and the contents list

/** Elements that start a new block of text, so words on either side never run together. */
const BLOCK_TAGS = new Set(['p', 'div', 'section', 'ul', 'ol', 'li', 'h2', 'h3', 'h4', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'pre', 'figure', 'figcaption'])
const BLOCK_COMPONENTS = new Set<unknown>([Note, TableWrap])

/** Plain text of a JSX tree, read from children and from text-like props (title, items, keys). */
export function textOf(node: ReactNode): string {
  if (node === null || node === undefined || typeof node === 'boolean') return ''
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  if (Array.isArray(node)) return node.map((n: ReactNode) => textOf(n)).join('')
  if (isValidElement(node)) {
    const props = node.props as { children?: ReactNode; title?: unknown; items?: unknown; keys?: unknown }
    const parts: string[] = []
    if (typeof props.title === 'string') parts.push(`${props.title} `)
    if (Array.isArray(props.items) && props.items.every((v) => typeof v === 'string')) parts.push((props.items as string[]).join(', '))
    if (Array.isArray(props.keys) && props.keys.every((v) => typeof v === 'string')) parts.push((props.keys as string[]).join('+'))
    parts.push(textOf(props.children))
    const text = parts.join('')
    const block = (typeof node.type === 'string' && BLOCK_TAGS.has(node.type)) || BLOCK_COMPONENTS.has(node.type)
    return block ? ` ${text} ` : text
  }
  return ''
}

function collectHeadings(node: ReactNode, out: TocItem[]) {
  if (Array.isArray(node)) {
    node.forEach((n: ReactNode) => collectHeadings(n, out))
    return
  }
  if (!isValidElement(node)) return
  const props = node.props as { id?: unknown; children?: ReactNode }
  if (node.type === 'h2' && typeof props.id === 'string') {
    out.push({ id: props.id, title: textOf(props.children).replace(/\s+/g, ' ').trim() })
    return
  }
  collectHeadings(props.children, out)
}

interface Derived {
  text: string
  toc: TocItem[]
  minutes: number
}

const derived = new Map<string, Derived>()

function derive(article: HelpArticle): Derived {
  const hit = derived.get(article.slug)
  if (hit) return hit
  const text = textOf(article.body).replace(/\s+/g, ' ').trim()
  const toc: TocItem[] = []
  collectHeadings(article.body, toc)
  const words = text.split(' ').length
  const value = { text, toc, minutes: Math.max(1, Math.ceil(words / 200)) }
  derived.set(article.slug, value)
  return value
}

/** The article body as one line of plain text. */
export function articleText(article: HelpArticle) {
  return derive(article).text
}

/** The contents list, from the body’s <h2 id> headings. */
export function articleToc(article: HelpArticle) {
  return derive(article).toc
}

/** Reading time in whole minutes at about 200 words a minute. */
export function readingMinutes(article: HelpArticle) {
  return derive(article).minutes
}

/** Articles to read next: the ones the author picked, then others from the same category. */
export function relatedArticles(article: HelpArticle, count = 4) {
  const picked = (article.related ?? []).map((slug) => articleBySlug(slug)).filter((a): a is HelpArticle => !!a)
  const sameCategory = ARTICLES.filter((a) => a.category === article.category && a.slug !== article.slug && !picked.includes(a))
  return [...picked, ...sameCategory].slice(0, count)
}
