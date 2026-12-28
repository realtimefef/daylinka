import { Plus } from 'lucide-react'
import { MoreLinks } from './MoreLinks'

const faqs = [
  {
    q: 'Do cloud PCs keep running when I close the browser?',
    a: 'Yes. An always-on machine stays powered 24×7 whether or not you are connected. Scheduled machines start and stop on the hours you set, and auto-sleep machines wake when you connect.',
  },
  {
    q: 'What can I run on the bot runner?',
    a: 'Anything that runs as a long-lived process or a scheduled job: chat bots, scrapers, webhooks, report builders and trading scripts. Start from a template, a Git branch or an uploaded file, in Node, Python, Go or a container.',
  },
  {
    q: 'Do interview candidates or students need an account?',
    a: 'No. Guests join from the invite link in their browser. If the room has a password, they enter it once before joining.',
  },
  {
    q: 'Can I use one account for school, work and personal life?',
    a: 'Yes. Switch the workspace mode from the sidebar and the manager changes to match. Your tracker, daily plan and machines stay the same.',
  },
  {
    q: 'Is Daylinka really free for students?',
    a: 'The Student plan is free with a school email and includes rooms, the full manager, tracker and planner, one scheduled bot and 20 cloud PC hours a month.',
  },
  {
    q: 'What can the assistant do on its own?',
    a: 'It answers from your workspace data and can create tasks, plan time blocks, log expenses, schedule sessions, message teammates and draft your daily report. It shows each change it makes and asks before anything that can’t be undone.',
  },
  {
    q: 'Is there a dark mode?',
    a: 'Yes. Pick light, dark or match your system from the top bar or from Settings. Video rooms and cloud PC desktops stay dark in both.',
  },
  {
    q: 'Where is my data stored?',
    a: 'In the region you choose when you create the workspace. Enterprise plans can pin each product, including cloud PCs, to a specific region and bring their own encryption keys.',
  },
]

export function FaqSection() {
  return (
    <section id="faq" className="scroll-mt-20 border-t border-line">
      <div className="mx-auto grid grid-cols-1 max-w-[1240px] gap-10 px-5 py-20 sm:px-8 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)] lg:py-24">
        <div>
          <h2 className="display text-[34px] text-ink sm:text-[42px]">Questions people ask first.</h2>
          <p className="mt-4 max-w-[36ch] text-[15.5px] text-ink-2">Anything else, the sales and support team answers within one business day.</p>
          <MoreLinks
            className="mt-6"
            links={[
              { to: '/support', label: 'Visit the help center' },
              { to: '/support/contact', label: 'Contact support' },
            ]}
          />
        </div>
        <div className="divide-y divide-line border-y border-line">
          {faqs.map((f) => (
            <details key={f.q} className="group py-1">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-4 text-[16.5px] font-medium text-ink [&::-webkit-details-marker]:hidden">
                {f.q}
                <Plus className="size-5 shrink-0 text-ink-3 transition-transform group-open:rotate-45" aria-hidden />
              </summary>
              <p className="max-w-[64ch] pb-5 text-[15px] leading-relaxed text-ink-2">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
