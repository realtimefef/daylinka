import { ArrowUpRight, CalendarDays, Check, CheckCircle2, Clock3, UsersRound } from 'lucide-react'

const stats = [
  { label: 'Tasks done', value: '08/10', note: '2 left', width: 'w-4/5', color: 'bg-[#1baf7a]' },
  { label: 'Meetings', value: '02', note: '1.5 hours', width: 'w-1/2', color: 'bg-[#6250d6]' },
  { label: 'Focus time', value: '3h 20m', note: 'On track', width: 'w-3/4', color: 'bg-[#eb6834]' },
]

const agenda = [
  { time: '09:30', title: 'Team check-in', detail: 'Weekly priorities', state: 'Done', tone: 'good' },
  { time: '11:00', title: 'Deep work', detail: 'Project planning', state: 'In progress', tone: 'active' },
  { time: '14:00', title: 'Project review', detail: 'Product team · 4 people', state: 'Up next', tone: 'next' },
]

export function HeroWorkspacePreview() {
  return (
    <figure className="relative mx-auto w-full max-w-[540px]">
      <div className="absolute -inset-5 rounded-[32px] bg-dawn/10 blur-2xl" aria-hidden />
      <div className="relative overflow-hidden rounded-[24px] border border-line bg-surface p-4 shadow-[0_28px_70px_-34px_rgba(20,8,24,0.38)] sm:p-5">
        <div className="flex items-center justify-between gap-3 border-b border-line-soft pb-4">
          <div className="flex min-w-0 items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-night-soft text-night">
              <CalendarDays className="size-5" aria-hidden />
            </span>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-ink-3">Workspace preview</p>
              <p className="heading text-[17px] text-ink">Today</p>
            </div>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#1baf7a]/25 bg-[#1baf7a]/10 px-2.5 py-1 text-[11px] font-semibold text-[#1baf7a]">
            <span className="size-1.5 rounded-full bg-[#1baf7a]" />
            On track
          </span>
        </div>

        <div className="py-5">
          <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-ink-3">Your day, organised</p>
          <h3 className="mt-1 display text-[27px] text-ink sm:text-[31px]">A clear view of what matters</h3>
          <p className="mt-2 text-[13.5px] leading-relaxed text-ink-2">Plans, progress and people together in one calm workspace.</p>
        </div>

        <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
          {stats.map((stat) => (
            <div key={stat.label} className="min-w-0 rounded-[13px] border border-line-soft bg-paper p-3 sm:p-3.5">
              <p className="truncate text-[10.5px] font-medium text-ink-3 sm:text-[11.5px]">{stat.label}</p>
              <p className="tnum mt-1 text-[20px] font-bold leading-none text-ink sm:text-[23px]">{stat.value}</p>
              <p className="mt-1 text-[10px] text-ink-3 sm:text-[11px]">{stat.note}</p>
              <div className="mt-3 h-1 overflow-hidden rounded-full bg-line">
                <div className={`h-full rounded-full ${stat.width} ${stat.color}`} />
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 rounded-[16px] border border-line-soft bg-paper p-3.5 sm:p-4">
          <div className="mb-3 flex items-center justify-between gap-3">
            <p className="heading text-[15px] text-ink">Today's plan</p>
            <span className="text-[11px] font-medium text-ink-3">3 key moments</span>
          </div>
          <div className="flex flex-col">
            {agenda.map((item, index) => (
              <div key={item.time} className="grid grid-cols-[42px_minmax(0,1fr)_auto] items-center gap-2.5 border-t border-line-soft py-3 first:border-0 first:pt-1 last:pb-1 sm:grid-cols-[48px_minmax(0,1fr)_auto] sm:gap-3">
                <span className="tnum text-[11px] font-semibold text-ink-3">{item.time}</span>
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className={`grid size-7 shrink-0 place-items-center rounded-full ${item.tone === 'good' ? 'bg-[#1baf7a]/12 text-[#1baf7a]' : item.tone === 'active' ? 'bg-dawn/15 text-dawn' : 'bg-night-soft text-night'}`}>
                    {item.tone === 'good' ? <Check className="size-3.5" aria-hidden /> : item.tone === 'active' ? <Clock3 className="size-3.5" aria-hidden /> : <UsersRound className="size-3.5" aria-hidden />}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-[12.5px] font-semibold text-ink sm:text-[13px]">{item.title}</span>
                    <span className="block truncate text-[10.5px] text-ink-3 sm:text-[11px]">{item.detail}</span>
                  </span>
                </div>
                <span className={`whitespace-nowrap rounded-full px-2 py-1 text-[9.5px] font-semibold sm:text-[10.5px] ${item.tone === 'good' ? 'bg-[#1baf7a]/10 text-[#1baf7a]' : item.tone === 'active' ? 'bg-dawn/15 text-dawn-text' : 'bg-night-soft text-night'}`}>
                  {item.state}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between gap-3 border-t border-line-soft pt-4">
          <div className="flex items-center gap-2">
            <div className="flex -space-x-2" aria-hidden>
              <span className="grid size-7 place-items-center rounded-full border-2 border-surface bg-[#6250d6] text-[9px] font-bold text-white">JD</span>
              <span className="grid size-7 place-items-center rounded-full border-2 border-surface bg-[#eb6834] text-[9px] font-bold text-white">MK</span>
              <span className="grid size-7 place-items-center rounded-full border-2 border-surface bg-[#1baf7a] text-[9px] font-bold text-white">AL</span>
            </div>
            <span className="text-[11px] text-ink-3">Your team, in sync</span>
          </div>
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-night">
            View workspace <ArrowUpRight className="size-3.5" aria-hidden />
          </span>
        </div>
      </div>
      <figcaption className="mt-4 text-center text-[12px] text-ink-3">A simple workspace preview, built around your day.</figcaption>
    </figure>
  )
}
