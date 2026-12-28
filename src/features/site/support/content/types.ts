import type { ReactNode } from 'react'
import type { CategorySlug } from '../categories'

export interface HelpArticle {
  slug: string
  category: CategorySlug
  title: string
  /** One or two sentences: what the reader will be able to do */
  summary: string
  /** Date of the last meaningful change, "2026-10-14" */
  updated: string
  /** Extra words people search for: synonyms, older names, error messages */
  keywords?: string
  /** Slugs of articles worth reading next */
  related?: string[]
  /** Shown under "Popular articles" on the help center */
  popular?: boolean
  /** Article body. Each section starts with <h2 id="…">; the contents list is built from them. */
  body: ReactNode
}
