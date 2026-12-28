import {
  Accessibility,
  Activity,
  BarChart3,
  Bot,
  BookOpen,
  Briefcase,
  Building2,
  CalendarClock,
  CalendarDays,
  ClipboardList,
  Code2,
  Cookie,
  FileCheck2,
  FileText,
  GraduationCap,
  Globe2,
  HeartHandshake,
  Home,
  LayoutGrid,
  LifeBuoy,
  Map,
  Megaphone,
  MessagesSquare,
  Monitor,
  Newspaper,
  Presentation,
  Radio,
  Scale,
  ShieldCheck,
  Sparkles,
  UserSearch,
  Users,
  Video,
  Workflow,
  type LucideIcon,
} from 'lucide-react'

/**
 * Every public page on the Daylinka site. The header menus, footer, sitemap page and
 * related-page links all read from here, so a page is added in exactly one place.
 */

export interface SiteLink {
  to: string
  name: string
  /** One plain sentence: what the page is about, from the reader's side */
  summary: string
  icon: LucideIcon
}

export type ProductGroup = 'Work together' | 'Keep running 24×7' | 'Organize your life'

export interface ProductLink extends SiteLink {
  slug: string
  group: ProductGroup
  /** Route inside the app where this product lives */
  appPath: string
}

export const PRODUCT_GROUPS: { title: ProductGroup; summary: string }[] = [
  { title: 'Work together', summary: 'Talk, meet, assign and report without switching apps.' },
  { title: 'Keep running 24×7', summary: 'Compute that stays on, with bots that monitor your work.' },
  { title: 'Organize your life', summary: 'The personal side, next to the work.' },
]

export const PRODUCTS: ProductLink[] = [
  { slug: 'meet', to: '/product/meet', appPath: '/app/meet', name: 'Meet', icon: Video, group: 'Work together', summary: 'Video rooms for interviews, classes and meetings, with a shared code editor and whiteboard.' },
  { slug: 'messages', to: '/product/messages', appPath: '/app/messages', name: 'Messages', icon: MessagesSquare, group: 'Work together', summary: 'Channels and direct messages with presence, mentions, reactions and calls.' },
  { slug: 'people', to: '/product/people', appPath: '/app/team', name: 'People', icon: Users, group: 'Work together', summary: 'A team directory with roles, local time, availability and workload.' },
  { slug: 'team-tasks', to: '/product/team-tasks', appPath: '/app/tasks', name: 'Team tasks', icon: ClipboardList, group: 'Work together', summary: 'Boards, owners, due dates and comments, with a view of who carries what.' },
  { slug: 'daily-reports', to: '/product/daily-reports', appPath: '/app/reports', name: 'Daily reports', icon: FileText, group: 'Work together', summary: 'Two-minute check-ins on what got done, what’s next and what’s blocked.' },
  { slug: 'analytics', to: '/product/analytics', appPath: '/app/analytics', name: 'Analytics', icon: BarChart3, group: 'Work together', summary: 'A daily read on delivery, focus, meetings and team health, in plain words.' },
  { slug: 'bot-runner', to: '/product/bot-runner', appPath: '/app/bots', name: 'Bot runner', icon: Bot, group: 'Keep running 24×7', summary: 'Host bots and scheduled jobs that restart themselves and page their owner.' },
  { slug: 'automations', to: '/product/automations', appPath: '/app/automations', name: 'Automations', icon: Workflow, group: 'Keep running 24×7', summary: 'Rules that remind people, post summaries, open tasks and restart bots.' },
  { slug: 'cloud-pcs', to: '/product/cloud-pcs', appPath: '/app/pcs', name: 'Cloud PCs', icon: Monitor, group: 'Keep running 24×7', summary: 'Windows and Linux computers that stay on 24×7 and open in any browser.' },
  { slug: 'assistant', to: '/product/assistant', appPath: '/app/assistant', name: 'Assistant', icon: Sparkles, group: 'Organize your life', summary: 'Ask about your work and let it plan, create and report for you.' },
  { slug: 'calendar', to: '/product/calendar', appPath: '/app/calendar', name: 'Calendar', icon: CalendarDays, group: 'Organize your life', summary: 'Sessions, time blocks, due dates, classes and bot runs on one calendar.' },
  { slug: 'manager', to: '/product/manager', appPath: '/app/manager', name: 'Manager', icon: LayoutGrid, group: 'Organize your life', summary: 'Classes and exams, clients and invoices, or bills and documents.' },
  { slug: 'tracker', to: '/product/tracker', appPath: '/app/tracker', name: 'Tracker', icon: Activity, group: 'Organize your life', summary: 'Habits, spending, sleep and goals, with streaks and budgets.' },
  { slug: 'daily-planner', to: '/product/daily-planner', appPath: '/app/daily', name: 'Daily planner', icon: CalendarClock, group: 'Organize your life', summary: 'Time blocks, a focus timer and a short journal at the end of the day.' },
]

export const SOLUTIONS: SiteLink[] = [
  { to: '/solutions/students', name: 'Students', icon: GraduationCap, summary: 'Classes, assignments, exams and study time in one free workspace.' },
  { to: '/solutions/business', name: 'Business teams', icon: Briefcase, summary: 'Run the team, the clients and the machines from one account.' },
  { to: '/solutions/personal', name: 'Personal life', icon: Home, summary: 'Bills, documents, habits and goals, kept quietly in order.' },
  { to: '/solutions/hiring', name: 'Hiring and interviews', icon: UserSearch, summary: 'Structured interview loops with a live editor and a question bank.' },
  { to: '/solutions/education', name: 'Teaching', icon: Presentation, summary: 'Live classes with a whiteboard, classroom controls and attendance.' },
  { to: '/solutions/remote-teams', name: 'Remote teams', icon: Globe2, summary: 'Work across time zones with async reports and one shared clock.' },
]

export const RESOURCES: SiteLink[] = [
  { to: '/support', name: 'Help center', icon: LifeBuoy, summary: 'Guides and answers for every part of Daylinka.' },
  { to: '/support/contact', name: 'Contact support', icon: HeartHandshake, summary: 'Reach a person. Replies within one business day.' },
  { to: '/docs', name: 'Developer docs', icon: Code2, summary: 'The REST API, realtime protocol and self-hosting guide.' },
  { to: '/changelog', name: 'Changelog', icon: Newspaper, summary: 'What shipped, week by week.' },
  { to: '/status', name: 'System status', icon: Radio, summary: 'Live health of the API, realtime and regions.' },
]

export const COMPANY: SiteLink[] = [
  { to: '/company/about', name: 'About', icon: Building2, summary: 'Why Daylinka exists and how the company works.' },
  { to: '/company/customers', name: 'Customers', icon: Megaphone, summary: 'How schools, startups and households use Daylinka.' },
  { to: '/company/careers', name: 'Careers', icon: BookOpen, summary: 'Open roles on a remote-first team.' },
  { to: '/company/contact', name: 'Contact sales', icon: Briefcase, summary: 'Plans for teams of 50 or more, security reviews and pilots.' },
]

export const LEGAL: SiteLink[] = [
  { to: '/legal/security', name: 'Security', icon: ShieldCheck, summary: 'How data is protected, tested and audited.' },
  { to: '/legal/privacy', name: 'Privacy policy', icon: FileCheck2, summary: 'What we collect, why, and the choices you have.' },
  { to: '/legal/terms', name: 'Terms of service', icon: Scale, summary: 'The agreement for using Daylinka.' },
  { to: '/legal/dpa', name: 'Data processing', icon: FileText, summary: 'Our data processing addendum and subprocessors.' },
  { to: '/legal/accessibility', name: 'Accessibility', icon: Accessibility, summary: 'Our accessibility commitment and conformance status.' },
  { to: '/legal/cookies', name: 'Cookie policy', icon: Cookie, summary: 'The few cookies and storage keys Daylinka uses.' },
]

export const TOP_LINKS: SiteLink[] = [
  { to: '/pricing', name: 'Pricing', icon: FileText, summary: 'Free for students. Plans for people and teams.' },
  { to: '/enterprise', name: 'Enterprise', icon: ShieldCheck, summary: 'SSO, SCIM, data residency and an SLA.' },
  { to: '/sitemap', name: 'Sitemap', icon: Map, summary: 'Every page on this site.' },
]

export function productBySlug(slug: string) {
  return PRODUCTS.find((p) => p.slug === slug)
}

/** Other products worth reading next: same group first, then the rest. */
export function relatedProducts(slug: string, count = 3) {
  const self = productBySlug(slug)
  if (!self) return PRODUCTS.slice(0, count)
  const same = PRODUCTS.filter((p) => p.group === self.group && p.slug !== slug)
  const others = PRODUCTS.filter((p) => p.group !== self.group)
  return [...same, ...others].slice(0, count)
}
