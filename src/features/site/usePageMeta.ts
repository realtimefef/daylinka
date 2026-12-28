import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { BRAND } from '@/lib/brand'

const DEFAULT_DESCRIPTION =
  'Daylinka is one workspace for video rooms, team messages and reports, 24/7 bots and cloud PCs, and planning your work and day.'

function setMeta(attr: 'name' | 'property', key: string, value: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.content = value
}

/**
 * Sets the title, description, canonical address and share tags for a public page.
 * The canonical address always points at the production domain, whatever host serves the page.
 */
export function usePageMeta(title: string | null, description = DEFAULT_DESCRIPTION) {
  const { pathname } = useLocation()
  useEffect(() => {
    const fullTitle = title ? `${title} | ${BRAND.name}` : `${BRAND.name}: meetings, machines and your day on one clock`
    const url = BRAND.url + (pathname === '/' ? '/' : pathname.replace(/\/+$/, ''))
    document.title = fullTitle
    setMeta('name', 'description', description)
    setMeta('property', 'og:title', fullTitle)
    setMeta('property', 'og:description', description)
    setMeta('property', 'og:url', url)
    setMeta('name', 'twitter:title', fullTitle)
    setMeta('name', 'twitter:description', description)
    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    if (!canonical) {
      canonical = document.createElement('link')
      canonical.rel = 'canonical'
      document.head.appendChild(canonical)
    }
    canonical.href = url
  }, [title, description, pathname])
}
