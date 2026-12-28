import { Link } from 'react-router-dom'
import { AlertTriangle, Lightbulb, TrendingUp } from 'lucide-react'
import { Panel, PanelHeader } from '@/components/ui'
import type { Insight } from './insights'

const ICON = {
  warn: <AlertTriangle className="size-4 text-warn-text" aria-hidden />,
  good: <TrendingUp className="size-4 text-good-text" aria-hidden />,
  neutral: <Lightbulb className="size-4 text-ink-3" aria-hidden />,
}

const TONE_LABEL = { warn: 'Needs attention', good: 'Going well', neutral: 'Worth knowing' }

export function InsightsPanel({ insights, className }: { insights: Insight[]; className?: string }) {
  return (
    <Panel className={className}>
      <PanelHeader title="Insights" description="What stands out in this range, and where to act on it." />
      {insights.length === 0 ? (
        <p className="px-5 py-6 text-[13.5px] text-ink-3">Not enough activity in this range yet. Try a longer range, or check back after a few reports and finished tasks.</p>
      ) : (
        <ul className="divide-y divide-line-soft">
          {insights.map((i) => (
            <li key={i.id} className="flex gap-3 px-5 py-3.5">
              <span className="mt-0.5 shrink-0" title={TONE_LABEL[i.tone]}>
                {ICON[i.tone]}
                <span className="sr-only">{TONE_LABEL[i.tone]}: </span>
              </span>
              <div className="min-w-0 text-[14px]">
                <p className="text-ink">{i.text}</p>
                <Link to={i.to} className="mt-0.5 inline-block text-[13px] font-medium text-night underline-offset-2 hover:underline print:hidden">
                  {i.action}
                </Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  )
}
