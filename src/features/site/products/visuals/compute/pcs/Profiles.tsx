import type { PcOs, PcPlan } from '@/store/compute'
import { OS_INFO } from '../catalog'
import { OsMark } from '../glyphs'
import { monthly, planById, powerById, usd, type PowerId } from './pricing'

const profiles: { who: string; machine: string; os: PcOs; plan: PcPlan['id']; power: PowerId; text: string; cost?: string }[] = [
  {
    who: 'Designers',
    machine: 'Studio workstation',
    os: 'windows11',
    plan: 'pro',
    power: 'always',
    text: 'A Windows desktop with the design tools installed once, reachable from a laptop at home, a client’s office or a borrowed machine.',
  },
  {
    who: 'Render and data work',
    machine: 'Render box',
    os: 'ubuntu2404',
    plan: 'gpu',
    power: 'weekdays',
    text: 'A 24 GB GPU that wakes at 08:00 on weekdays and shuts down at 20:00, so long jobs run in office hours and the bill stops at night.',
  },
  {
    who: 'Developers and QA',
    machine: 'Debian sandbox',
    os: 'debian12',
    plan: 'starter',
    power: 'sleep',
    text: 'A throwaway Linux box shared with two teammates. It sleeps after 30 idle minutes and a snapshot takes it back to clean.',
  },
  {
    who: 'Students',
    machine: 'Systems course lab',
    os: 'fedora41',
    plan: 'starter',
    power: 'sleep',
    text: 'A real Linux machine for coursework without dual-booting a laptop, asleep whenever nobody is connected.',
    cost: '20 hours a month included on the Student plan',
  },
]

/** Four real-world machines: who runs them, on what, and what they cost. */
export function Profiles() {
  return (
    <ul className="grid grid-cols-1 gap-x-10 gap-y-10 md:grid-cols-2">
      {profiles.map((p) => {
        const plan = planById(p.plan)
        return (
          <li key={p.machine} className="flex gap-5 border-t border-white/15 pt-6">
            <OsMark os={p.os} size={44} />
            <div className="min-w-0">
              <h3 className="heading text-[19px] text-white">{p.who}</h3>
              <p className="mt-2 max-w-[48ch] text-[15px] leading-relaxed text-white/70">{p.text}</p>
              <dl className="mt-4 grid grid-cols-[auto_minmax(0,1fr)] gap-x-5 gap-y-1 text-[13.5px]">
                <dt className="text-white/50">Machine</dt>
                <dd className="text-white/85">
                  {p.machine}, {OS_INFO[p.os].short}
                </dd>
                <dt className="text-white/50">Size</dt>
                <dd className="text-white/85">{plan.name}</dd>
                <dt className="text-white/50">Power</dt>
                <dd className="text-white/85">{powerById(p.power).label}</dd>
                <dt className="text-white/50">Cost</dt>
                <dd className="tnum text-white/85">{p.cost ?? `About ${usd(monthly(plan, p.power))} a month`}</dd>
              </dl>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
