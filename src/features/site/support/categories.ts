import {
  Bot,
  ClipboardList,
  LayoutGrid,
  MessagesSquare,
  Monitor,
  Rocket,
  ShieldCheck,
  UserCog,
  Video,
  type LucideIcon,
} from 'lucide-react'

export type CategorySlug =
  | 'getting-started'
  | 'meet'
  | 'messages-and-people'
  | 'tasks-and-reports'
  | 'bots-and-automations'
  | 'cloud-pcs'
  | 'organize'
  | 'account-and-billing'
  | 'security-and-admin'

export interface HelpCategory {
  slug: CategorySlug
  name: string
  /** One line for cards and lists */
  summary: string
  /** A short paragraph at the top of the category page */
  intro: string
  icon: LucideIcon
}

/** Help center categories, in the order they appear on the help center. */
export const CATEGORIES: HelpCategory[] = [
  {
    slug: 'getting-started',
    name: 'Getting started',
    icon: Rocket,
    summary: 'Create an account, find your way around and learn the shortcuts.',
    intro:
      'New to Daylinka? Start here. These guides cover signing up or trying the demo workspace, the parts of the screen you’ll use every day, the workspace modes, keyboard shortcuts and the assistant.',
  },
  {
    slug: 'meet',
    name: 'Meet and video rooms',
    icon: Video,
    summary: 'Rooms, scheduled sessions, interviews, classes and devices.',
    intro:
      'Meet gives you video rooms for meetings, interviews and classes, each with chat, a shared code editor and a whiteboard. Learn how to set rooms up, invite people, run an interview or teach a class, and fix camera and microphone problems.',
  },
  {
    slug: 'messages-and-people',
    name: 'Messages and people',
    icon: MessagesSquare,
    summary: 'Channels, direct messages, calls, status and the team directory.',
    intro:
      'Talk with your team in channels and direct messages, start calls from a conversation, and keep the people directory, reporting lines and workload up to date.',
  },
  {
    slug: 'tasks-and-reports',
    name: 'Tasks, reports and analytics',
    icon: ClipboardList,
    summary: 'Assign work, send daily reports and read the numbers.',
    intro:
      'Team tasks, daily reports and analytics work together: assign and track work, check in at the end of the day, turn blockers into tasks and see how the week is going in plain words.',
  },
  {
    slug: 'bots-and-automations',
    name: 'Bot runner and automations',
    icon: Bot,
    summary: 'Deploy bots, schedule them, route alerts and set up rules.',
    intro:
      'The bot runner hosts bots and scheduled jobs with an owner and alerts for each one. Automations are rules that remind people, post summaries, open tasks and restart bots for you.',
  },
  {
    slug: 'cloud-pcs',
    name: 'Cloud PCs',
    icon: Monitor,
    summary: 'Create always-on computers, use the desktop and manage cost.',
    intro:
      'Cloud PCs are Windows and Linux computers you open in a browser tab. These guides cover choosing a size and region, power schedules, the in-browser desktop, snapshots, resizing and cost estimates.',
  },
  {
    slug: 'organize',
    name: 'Manager, tracker and planner',
    icon: LayoutGrid,
    summary: 'Studies, clients or bills, habits and money, and your day.',
    intro:
      'The personal side of Daylinka: the manager for classes, clients or household paperwork, the tracker for habits, money, health and goals, the daily planner and the calendar that ties them together.',
  },
  {
    slug: 'account-and-billing',
    name: 'Account, billing and time zone',
    icon: UserCog,
    summary: 'Profile, time zone, dark mode, notifications, plans and sync.',
    intro:
      'Manage your profile, display time zone, theme and notifications, see how plans and billing work, and keep your work in sync across devices with the Daylinka server.',
  },
  {
    slug: 'security-and-admin',
    name: 'Security and admin',
    icon: ShieldCheck,
    summary: 'Invites, roles, single sign-on, the audit log and data export.',
    intro:
      'For workspace owners and admins: invite people with a link, decide who can change what, review sign-ins and changes in the audit log, set up single sign-on and get your data out.',
  },
]

export function categoryBySlug(slug: string | undefined) {
  return CATEGORIES.find((c) => c.slug === slug)
}
