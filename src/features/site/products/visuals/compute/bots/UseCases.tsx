import type { BotTemplate } from '@/store/compute'
import { BOT_TEMPLATES } from '../catalog'
import { TemplateGlyph } from '../glyphs'

const groups: { who: string; text: string; templates: BotTemplate[]; example: string }[] = [
  {
    who: 'Community and support teams',
    text: 'A Discord bot that opens tickets, a Telegram bot that answers in group chats, a Slack app that collects stand-up answers.',
    templates: ['discord', 'telegram', 'slack'],
    example: 'Support bot, always on, 3 Discord servers',
  },
  {
    who: 'Data and operations',
    text: 'Scrapers that check prices every few hours, a nightly backup, a report that builds itself on Friday evening.',
    templates: ['scraper', 'cron'],
    example: 'price-watcher, every 4 hours, 60 pages a run',
  },
  {
    who: 'Developers',
    text: 'A webhook relay that checks signatures before forwarding, a small internal API, or any container with your own start command.',
    templates: ['api', 'custom'],
    example: 'Webhook relay, always on, Docker image',
  },
  {
    who: 'Students and tinkerers',
    text: 'One scheduled bot is free on the Student plan. Trading bots start in paper mode, so a strategy can prove itself before it touches money.',
    templates: ['trading', 'cron'],
    example: 'Market signals, paper trading only',
  },
]

/** Who runs what on the bot runner, with the templates each group starts from. */
export function UseCases() {
  return (
    <div className="grid grid-cols-1 gap-px overflow-hidden rounded-[var(--radius-showcase)] border border-line bg-line md:grid-cols-2">
      {groups.map((g) => (
        <div key={g.who} className="flex flex-col bg-surface p-6 sm:p-7">
          <h3 className="heading text-[19px] text-ink">{g.who}</h3>
          <p className="mt-2 max-w-[48ch] text-[14.5px] leading-relaxed text-ink-2">{g.text}</p>
          <ul className="mt-5 flex flex-wrap gap-2">
            {g.templates.map((t) => (
              <li key={t} className="flex items-center gap-2 rounded-[var(--radius-control)] bg-paper py-1 pl-1 pr-2.5 text-[13px] text-ink">
                <TemplateGlyph template={t} size={24} />
                {BOT_TEMPLATES[t].label}
              </li>
            ))}
          </ul>
          <p className="mt-auto pt-5 text-[13px] text-ink-3">
            For example: <span className="text-ink-2">{g.example}</span>
          </p>
        </div>
      ))}
    </div>
  )
}
