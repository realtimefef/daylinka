import {
  Activity,
  BarChart3,
  Bot,
  CalendarClock,
  CalendarDays,
  ClipboardList,
  FileText,
  LayoutGrid,
  MessagesSquare,
  Monitor,
  Settings,
  Sparkles,
  SunMedium,
  Users,
  Video,
  Workflow,
  type LucideIcon,
} from 'lucide-react'

export type NavGroup = 'Home' | 'Team' | 'Compute' | 'Organize' | 'Account'

export interface NavItem {
  to: string
  label: string
  icon: LucideIcon
  description: string
  group: NavGroup
}

export const NAV_GROUPS: NavGroup[] = ['Home', 'Team', 'Compute', 'Organize']

export const NAV: NavItem[] = [
  { to: '/app', label: 'Today', icon: SunMedium, description: 'Your day across meetings, machines and plans', group: 'Home' },
  { to: '/app/assistant', label: 'Assistant', icon: Sparkles, description: 'Ask questions about your work and let it act for you', group: 'Home' },
  { to: '/app/calendar', label: 'Calendar', icon: CalendarDays, description: 'Sessions, time blocks, due dates and bot runs in one calendar', group: 'Home' },

  { to: '/app/meet', label: 'Meet', icon: Video, description: 'Video rooms for interviews, classes and meetings', group: 'Team' },
  { to: '/app/messages', label: 'Messages', icon: MessagesSquare, description: 'Channels and direct messages with your team', group: 'Team' },
  { to: '/app/team', label: 'People', icon: Users, description: 'Team directory, roles, availability and workload', group: 'Team' },
  { to: '/app/tasks', label: 'Team tasks', icon: ClipboardList, description: 'Assign, track and review work across the team', group: 'Team' },
  { to: '/app/reports', label: 'Daily reports', icon: FileText, description: 'Daily check-ins: done, next and blockers', group: 'Team' },
  { to: '/app/analytics', label: 'Analytics', icon: BarChart3, description: 'Daily analysis of time, tasks, focus and delivery', group: 'Team' },

  { to: '/app/bots', label: 'Bot runner', icon: Bot, description: 'Host bots and scheduled jobs that run 24/7', group: 'Compute' },
  { to: '/app/automations', label: 'Automations', icon: Workflow, description: 'Bots that remind, report and alert your team on rules you set', group: 'Compute' },
  { to: '/app/pcs', label: 'Cloud PCs', icon: Monitor, description: 'Always-on computers you open in the browser', group: 'Compute' },

  { to: '/app/manager', label: 'Manager', icon: LayoutGrid, description: 'Courses, projects, clients, bills and tasks', group: 'Organize' },
  { to: '/app/tracker', label: 'Tracker', icon: Activity, description: 'Habits, money, health and goals', group: 'Organize' },
  { to: '/app/daily', label: 'Daily planner', icon: CalendarClock, description: 'Time blocks, focus timer and journal', group: 'Organize' },

  { to: '/app/settings', label: 'Settings', icon: Settings, description: 'Profile, team, security and billing', group: 'Account' },
]

export interface QuickAction {
  label: string
  to: string
  keywords: string
}

/** Create actions. Each target page opens its create dialog when the URL has the given query flag. */
export const QUICK_ACTIONS: QuickAction[] = [
  { label: 'Create a room', to: '/app/meet?new=1', keywords: 'meeting interview class video call room' },
  { label: 'Schedule a session', to: '/app/meet?schedule=1', keywords: 'invite calendar meeting schedule' },
  { label: 'Message a teammate', to: '/app/messages?new=1', keywords: 'chat dm direct message channel talk' },
  { label: 'Assign a team task', to: '/app/tasks?new=1', keywords: 'assign ticket issue team task' },
  { label: 'Write a daily report', to: '/app/reports?new=1', keywords: 'standup check-in report yesterday today blockers' },
  { label: 'Deploy a bot', to: '/app/bots?new=1', keywords: 'bot discord telegram cron job script deploy' },
  { label: 'Create an automation', to: '/app/automations?new=1', keywords: 'automation rule workflow reminder alert bot' },
  { label: 'Create a cloud PC', to: '/app/pcs?new=1', keywords: 'computer vm desktop windows linux gpu machine' },
  { label: 'Add a task', to: '/app/manager?new=1', keywords: 'todo task assignment project personal' },
  { label: 'Log an expense', to: '/app/tracker?tab=money&new=1', keywords: 'money spend expense budget' },
  { label: 'Plan a time block', to: '/app/daily?new=1', keywords: 'plan block calendar day schedule' },
  { label: 'Start a focus timer', to: '/app/daily?focus=1', keywords: 'pomodoro focus timer study' },
  { label: 'Ask the assistant', to: '/app/assistant', keywords: 'ai assistant help summarize ask' },
]
