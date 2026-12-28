import { CalendarDays, CheckCircle2, UsersRound } from 'lucide-react'
import { DayDial, DIAL_RINGS } from '@/components/DayDial'
import { Button, ButtonLink } from '@/components/ui'
import { DEMO_DIAL } from './demoDial'
import { useDemoEntry } from '@/features/site/useDemoEntry'

const proof = [
  { icon: CalendarDays, text: 'A clearer plan for today' },
  { icon: UsersRound, text: 'Your people in the loop' },
  { icon: CheckCircle2, text: 'Progress in one place' },
]

export function Hero() {
  const enterDemo = useDemoEntry()
  return (
    <section className="mx-auto grid grid-cols-1 max-w-[1240px] items-center gap-12 px-5 pb-20 pt-10 sm:px-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-8 lg:pb-28 lg:pt-16">
      <div>
        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-dawn/30 bg-dawn-soft px-3.5 py-2 text-[12px] font-semibold text-dawn-text">
          <span className="size-2 rounded-full bg-dawn" />
          A calmer way to work and plan
        </div>
        <h1 className="display max-w-[14ch] text-[46px] text-ink sm:text-[64px] xl:text-[76px]">
          Your work and day, in sync.
        </h1>
        <p className="mt-6 max-w-[54ch] text-[17.5px] leading-relaxed text-ink-2">
          Bring plans, people and projects into one clear space. Daylinka helps you organise the day, stay close to your team and keep important work moving.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <ButtonLink to="/register" size="lg">Get started</ButtonLink>
          <Button variant="secondary" size="lg" onClick={enterDemo}>Explore the demo</Button>
        </div>
        <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-[13.5px] text-ink-3">
          {proof.map((p) => (
            <li key={p.text} className="flex items-center gap-2">
              <p.icon className="size-4 text-night" aria-hidden />
              {p.text}
            </li>
          ))}
        </ul>
      </div>
      <div className="relative">
        <DayDial
          items={DEMO_DIAL}
          rings={DIAL_RINGS}
          caption={<p className="text-[12.5px] text-ink-3">A simple view of everything happening in your day.</p>}
        />
      </div>
    </section>
  )
}
