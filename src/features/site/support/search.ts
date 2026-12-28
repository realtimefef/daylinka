import { ARTICLES, articleText, type HelpArticle } from './articles'
import { categoryBySlug, type HelpCategory } from './categories'

/**
 * Client-side search over help articles: titles, summaries, keywords and body text.
 * Words match at the start of a word, so "cal" finds "calendar" but "old" doesn't find "hold".
 * By default every meaningful word has to appear in the article; matches in the title and
 * keywords count for more than matches in the body.
 */

export interface SearchHit {
  article: HelpArticle
  category: HelpCategory
  score: number
  /** A short piece of text around the first match, or the summary */
  snippet: string
}

const STOP_WORDS = new Set([
  'a', 'an', 'and', 'are', 'can', 'do', 'does', 'for', 'from', 'get', 'how', 'i', 'in', 'is', 'it', 'my', 'of', 'on', 'or', 'the', 'to', 'what', 'when', 'where', 'why', 'with', 'you', 'your',
])

const WORD_CHAR = /[\p{L}\p{N}]/u

export function normalize(value: string) {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[’‘]/g, "'")
}

/** Meaningful words of a query. Falls back to every word when the query is only common words. */
export function queryTerms(query: string) {
  const words = normalize(query)
    .split(/[^\p{L}\p{N}]+/u)
    .filter((w) => w.length > 0)
  const meaningful = words.filter((w) => !STOP_WORDS.has(w) && (w.length > 1 || /\d/.test(w)))
  return Array.from(new Set(meaningful.length ? meaningful : words))
}

/** Positions where `term` starts a word in `text`, up to `cap` of them. */
function wordStarts(text: string, term: string, cap: number) {
  const found: number[] = []
  let from = 0
  while (found.length < cap) {
    const i = text.indexOf(term, from)
    if (i === -1) break
    if (i === 0 || !WORD_CHAR.test(text[i - 1]!)) found.push(i)
    from = i + 1
  }
  return found
}

interface Indexed {
  article: HelpArticle
  category: HelpCategory
  title: string
  summary: string
  keywords: string
  categoryName: string
  body: string
  rawBody: string
}

let index: Indexed[] | null = null

function getIndex() {
  index ??= ARTICLES.map((article) => {
    const category = categoryBySlug(article.category)!
    const rawBody = articleText(article)
    return {
      article,
      category,
      title: normalize(article.title),
      summary: normalize(article.summary),
      keywords: normalize(article.keywords ?? ''),
      categoryName: normalize(category.name),
      body: normalize(rawBody),
      rawBody,
    }
  })
  return index
}

function termScore(entry: Indexed, t: string) {
  const has = (text: string) => wordStarts(text, t, 1).length > 0
  return (has(entry.title) ? 12 : 0) + (has(entry.keywords) ? 8 : 0) + (has(entry.summary) ? 5 : 0) + (has(entry.categoryName) ? 3 : 0) + wordStarts(entry.body, t, 5).length
}

function snippetFor(entry: Indexed, terms: string[]) {
  let at = -1
  let length = 0
  for (const t of terms) {
    const i = wordStarts(entry.body, t, 1)[0]
    if (i !== undefined && (at === -1 || i < at)) {
      at = i
      length = t.length
    }
  }
  if (at === -1) return entry.article.summary
  const text = entry.rawBody
  let start = Math.max(0, at - 70)
  let end = Math.min(text.length, at + length + 130)
  if (start > 0) {
    const space = text.indexOf(' ', start)
    if (space !== -1 && space < at) start = space + 1
  }
  if (end < text.length) {
    const space = text.lastIndexOf(' ', end)
    if (space > at + length) end = space
  }
  return `${start > 0 ? '…' : ''}${text.slice(start, end).trim()}${end < text.length ? '…' : ''}`
}

/**
 * Articles for a query, best first.
 * Strict (default): every meaningful word appears; if none do, articles with most of the words.
 * Loose: any article with at least half of the words, ranked by score. Used to recover from
 * broken links, whose words rarely all appear in one article.
 */
export function searchArticles(query: string, { loose = false }: { loose?: boolean } = {}): SearchHit[] {
  const terms = queryTerms(query)
  if (!terms.length) return []
  const phrase = normalize(query).trim()
  const all: SearchHit[] = []
  const partial: (SearchHit & { matched: number })[] = []
  for (const entry of getIndex()) {
    const scores = terms.map((t) => termScore(entry, t))
    const matched = scores.filter((s) => s > 0).length
    if (!matched) continue
    let score = scores.reduce((a, b) => a + b, 0)
    if (terms.length > 1 && entry.title.includes(phrase)) score += 20
    else if (terms.length > 1 && entry.body.includes(phrase)) score += 6
    const found = terms.filter((_, i) => scores[i]! > 0)
    const hit = { article: entry.article, category: entry.category, score, snippet: snippetFor(entry, found) }
    if (matched === terms.length) all.push(hit)
    else if (terms.length > 1 && matched >= Math.ceil(terms.length / 2)) partial.push({ ...hit, matched })
  }
  const byScore = (a: SearchHit, b: SearchHit) => b.score - a.score || a.article.title.localeCompare(b.article.title)
  if (loose) return [...all, ...partial].sort(byScore)
  if (all.length) return all.sort(byScore)
  return partial.sort((a, b) => b.matched - a.matched || byScore(a, b))
}

/** Splits text into plain and matching parts so matches can be wrapped in <mark>. */
export function highlight(text: string, terms: string[]): { text: string; match: boolean }[] {
  if (!terms.length) return [{ text, match: false }]
  const escaped = terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).sort((a, b) => b.length - a.length)
  const re = new RegExp(`(?<![\\p{L}\\p{N}])(${escaped.join('|')})`, 'giu')
  const parts: { text: string; match: boolean }[] = []
  let last = 0
  for (const m of text.matchAll(re)) {
    const i = m.index ?? 0
    if (i > last) parts.push({ text: text.slice(last, i), match: false })
    parts.push({ text: m[0], match: true })
    last = i + m[0].length
  }
  if (last < text.length) parts.push({ text: text.slice(last), match: false })
  return parts
}
