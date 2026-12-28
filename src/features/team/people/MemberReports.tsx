import { Link } from 'react-router-dom'
import { AlertTriangle } from 'lucide-react'
import { fmtDate, parseDateKey } from '@/lib/utils'
import { MOOD_LABEL, useReports } from '@/store/reports'

export function MemberReports({ memberId }: { memberId: string }) {
  const reports = useReports((s) => s.reports)
  const recent = reports
    .filter((r) => r.memberId === memberId)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 3)

  if (!recent.length) return <p className="text-[13.5px] text-ink-3">No daily reports yet.</p>

  return (
    <>
      <ol className="flex flex-col gap-4">
        {recent.map((r) => (
          <li key={r.id} className="border-l-2 border-line pl-3">
            <p className="tnum text-[12.5px] text-ink-3">
              {fmtDate(parseDateKey(r.date), { weekday: 'short', month: 'short', day: 'numeric' })}, {r.hours} h, feeling {MOOD_LABEL[r.mood].toLowerCase()}
            </p>
            <p className="mt-1 text-[13.5px] text-ink-2">
              <span className="font-medium text-ink">Done: </span>
              {r.done}
            </p>
            <p className="mt-0.5 text-[13.5px] text-ink-2">
              <span className="font-medium text-ink">Next: </span>
              {r.next}
            </p>
            {r.blockers && (
              <p className="mt-1 flex items-start gap-1.5 text-[13px] text-warn-text">
                <AlertTriangle className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                <span>
                  <span className="font-medium">Blocked: </span>
                  {r.blockers}
                </span>
              </p>
            )}
          </li>
        ))}
      </ol>
      <Link to="/app/reports" className="mt-3 inline-block text-[13px] font-medium text-night hover:underline">
        Open daily reports
      </Link>
    </>
  )
}
