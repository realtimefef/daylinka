import { Globe2, KeyRound, ShieldCheck } from 'lucide-react'
import { DayDial, DIAL_RINGS } from '@/components/DayDial'
import { Button, ButtonLink } from '@/components/ui'
import { DEMO_DIAL } from './demoDial'
import { useDemoEntry } from '@/features/site/useDemoEntry'

const proof = [
  { icon: KeyRound, text: 'Single sign-on and SCIM' },
  { icon: Globe2, text: 'Data kept in the region you pick' },
  { icon: ShieldCheck, text: '99.95% uptime SLA' },
]

export function Hero() {
  const enterDemo = useDemoEntry()
  return (
    <section className="mx-auto grid grid-cols-1 max-w-[1240px] items-center gap-12 px-5 pb-20 pt-10 sm:px-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-8 lg:pb-28 lg:pt-16">
      <div>
        <h1 className="display max-w-[14ch] text-[46px] text-ink sm:text-[64px] xl:text-[76px]">Run your meetings, machines and day on one clock.</h1>
        <p className="mt-6 max-w-[54ch] text-[17.5px] leading-relaxed text-ink-2">
          Daylinka is one workspace for video rooms with a live code editor and whiteboard, bots and cloud PCs that stay on 24×7, and the plans, habits and money that
          fill the rest of your day.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <ButtonLink to="/register" size="lg">
            Start free
          </ButtonLink>
          <Button variant="secondary" size="lg" onClick={enterDemo}>
            Explore the demo
          </Button>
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
          caption={<p className="text-[12.5px] text-ink-3">A real day in Daylinka. Hover any arc to see what was running.</p>}
        />
      </div>
    </section>
  )
}
