import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Mail } from 'lucide-react'
import type { Crumb } from '../blocks'
import { CONTACT } from '../contact'
import { LEGAL } from '../siteMap'

/** Breadcrumbs shared by every legal page. */
export function legalCrumbs(page: string): Crumb[] {
  return [{ to: '/', label: 'Home' }, { label: 'Legal' }, { label: page }]
}

/** "Last updated" line under the page title, read from contact.ts. */
export function LastUpdated() {
  return (
    <>
      Last updated <span className="tnum">{CONTACT.legalUpdated}</span>
    </>
  )
}

/**
 * Plain-language summary at the top of a section. Sits right under the section's h2,
 * so readers can skim the summaries and only read the detail they need.
 */
export function Summary({ children }: { children: ReactNode }) {
  return (
    <div className="mt-4 rounded-[var(--radius-panel)] border border-night/20 bg-night-soft px-4 py-3.5 text-[15.5px] leading-relaxed text-ink">
      <strong>In short:</strong> {children}
    </div>
  )
}

/** A table that scrolls inside itself on narrow screens instead of widening the page. */
export function LegalTable({
  caption,
  columns,
  rows,
  minWidth = 640,
}: {
  caption: string
  columns: string[]
  rows: ReactNode[][]
  /** Width below which the table scrolls sideways, in px */
  minWidth?: number
}) {
  return (
    <div className="mt-5 overflow-x-auto rounded-[var(--radius-panel)] border border-line bg-surface px-4 [&_tr:last-child_td]:border-b-0">
      <table style={{ minWidth }} className="mt-0!">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c} scope="col">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((cells, r) => (
            <tr key={r}>
              {cells.map((cell, c) => (
                <td key={c}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** Side panel for legal pages: the other policies and who to write to. */
export function LegalAside({ current, email, emailLabel }: { current: string; email: string; emailLabel: string }) {
  const others = LEGAL.filter((l) => l.to !== current)
  return (
    <div className="flex flex-col gap-6">
      <nav aria-label="Other policies" className="rounded-[var(--radius-panel)] border border-line bg-surface p-4">
        <p className="text-[13px] font-semibold text-ink">Other policies</p>
        <ul className="mt-2 flex flex-col">
          {others.map((l) => (
            <li key={l.to}>
              <Link to={l.to} className="group flex items-center gap-2.5 rounded-md py-1.5 text-[13.5px] text-ink-2 hover:text-ink">
                <l.icon className="size-4 shrink-0 text-ink-3 group-hover:text-night" aria-hidden />
                <span className="group-hover:underline">{l.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className="rounded-[var(--radius-panel)] border border-line bg-surface p-4">
        <p className="text-[13px] font-semibold text-ink">{emailLabel}</p>
        <a href={`mailto:${email}`} className="mt-2 flex items-center gap-2 break-all text-[13.5px] font-medium text-night hover:underline">
          <Mail className="size-4 shrink-0" aria-hidden />
          {email}
        </a>
        <p className="mt-2 text-[12.5px] leading-relaxed text-ink-3">We reply {CONTACT.supportResponse}.</p>
      </div>
    </div>
  )
}

/** A mailto link for use inside prose. */
export function MailLink({ email }: { email: string }) {
  return <a href={`mailto:${email}`}>{email}</a>
}
