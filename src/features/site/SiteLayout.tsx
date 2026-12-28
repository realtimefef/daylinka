import { Suspense, useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { SiteFooter } from './SiteFooter'
import { SiteHeader } from './SiteHeader'

function PageLoading() {
  return (
    <div className="mx-auto max-w-[1240px] px-5 py-20 sm:px-8" aria-busy="true" aria-label="Loading page">
      <div className="h-5 w-40 animate-pulse rounded bg-line-soft" />
      <div className="mt-6 h-14 w-[min(640px,100%)] animate-pulse rounded-md bg-line-soft" />
      <div className="mt-4 h-5 w-[min(520px,100%)] animate-pulse rounded bg-line-soft" />
      <div className="mt-12 h-72 animate-pulse rounded-[var(--radius-showcase)] bg-line-soft" />
    </div>
  )
}

/** Moves to the top on a new page, or to the #section in the URL. */
function useScrollOnNavigate() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) {
      const id = decodeURIComponent(hash.slice(1))
      // Wait a frame so lazily loaded sections exist
      requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView())
      return
    }
    window.scrollTo({ top: 0 })
  }, [pathname, hash])
}

/** Shell for every public page: header with menus, the page, and the full footer. */
export function SiteLayout() {
  useScrollOnNavigate()
  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <SiteHeader />
      <main id="site-main" className="flex-1">
        <Suspense fallback={<PageLoading />}>
          <Outlet />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  )
}
