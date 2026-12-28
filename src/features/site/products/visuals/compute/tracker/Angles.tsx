import { SERIES } from '@/components/charts/Charts'

const angles: { who: string; text: string; setup: { label: string; detail: string; color: string }[] }[] = [
  {
    who: 'Students',
    text: 'Keep a study habit alive through exam season and make the grocery money last to the end of the month.',
    setup: [
      { label: 'Spanish practice', detail: '5 times a week', color: SERIES[1] },
      { label: 'Groceries budget', detail: '$520 a month', color: SERIES[0] },
      { label: 'TypeScript course', detail: '31 of 48 lessons', color: SERIES[6] },
    ],
  },
  {
    who: 'Freelancers',
    text: 'Income arrives in lumps. See what came in, what went out and how close the emergency fund is to three months of costs.',
    setup: [
      { label: 'Freelance income', detail: 'Its own category', color: SERIES[2] },
      { label: 'Net for the month', detail: 'Income minus spending', color: SERIES[0] },
      { label: 'Emergency fund', detail: '$8,350 of $12,000', color: SERIES[3] },
    ],
  },
  {
    who: 'Training for something',
    text: 'Sleep, steps and mood logged in a few taps, next to the run you’re building up to and the milestones on the way.',
    setup: [
      { label: 'Sleep', detail: 'Target 8 hours', color: SERIES[6] },
      { label: 'Steps', detail: 'Target 8,000 a day', color: SERIES[0] },
      { label: 'Half marathon', detail: '16 of 21.1 km', color: SERIES[2] },
    ],
  },
]

/** Three ways people set up the tracker, with what each one tracks. */
export function Angles() {
  return (
    <div className="grid grid-cols-1 gap-12 md:grid-cols-3 md:gap-10">
      {angles.map((a) => (
        <div key={a.who} className="border-t-2 border-night pt-6">
          <h3 className="heading text-[20px] text-ink">{a.who}</h3>
          <p className="mt-2 text-[15px] leading-relaxed text-ink-2">{a.text}</p>
          <ul className="mt-5 flex flex-col divide-y divide-line-soft border-y border-line-soft">
            {a.setup.map((s) => (
              <li key={s.label} className="flex items-center gap-3 py-2.5 text-[14px]">
                <span className="size-2.5 shrink-0 rounded-full" style={{ background: s.color }} aria-hidden />
                <span className="flex-1 text-ink">{s.label}</span>
                <span className="tnum text-[13px] text-ink-3">{s.detail}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  )
}
