import { lazy, Suspense, type ReactNode } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AppShell } from '@/components/layout/AppShell'
import { useAuth } from '@/store/auth'
import LandingPage from '@/features/landing/LandingPage'
import { SiteLayout } from '@/features/site/SiteLayout'
import { SITE_PAGES } from '@/features/site/pages'
import { LoginPage, RegisterPage } from '@/features/auth/AuthPages'
import NotFoundPage from '@/features/auth/NotFoundPage'

const TodayPage = lazy(() => import('@/features/today/TodayPage'))
const MeetPage = lazy(() => import('@/features/meet/MeetPage'))
const RoomPage = lazy(() => import('@/features/meet/RoomPage'))
const BotsPage = lazy(() => import('@/features/bots/BotsPage'))
const PcsPage = lazy(() => import('@/features/pcs/PcsPage'))
const PcDesktopPage = lazy(() => import('@/features/pcs/PcDesktopPage'))
const ManagerPage = lazy(() => import('@/features/manager/ManagerPage'))
const TrackerPage = lazy(() => import('@/features/tracker/TrackerPage'))
const DailyPage = lazy(() => import('@/features/daily/DailyPage'))
const SettingsPage = lazy(() => import('@/features/settings/SettingsPage'))
const AssistantPage = lazy(() => import('@/features/assistant/AssistantPage'))
const CalendarPage = lazy(() => import('@/features/calendar/CalendarPage'))
const MessagesPage = lazy(() => import('@/features/messages/MessagesPage'))
const PeoplePage = lazy(() => import('@/features/team/PeoplePage'))
const TeamTasksPage = lazy(() => import('@/features/team/TeamTasksPage'))
const ReportsPage = lazy(() => import('@/features/reports/ReportsPage'))
const AnalyticsPage = lazy(() => import('@/features/analytics/AnalyticsPage'))
const AutomationsPage = lazy(() => import('@/features/automations/AutomationsPage'))

function RequireAuth({ children }: { children: ReactNode }) {
  const user = useAuth((s) => s.user)
  const location = useLocation()
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
  return <>{children}</>
}

function FullScreen({ children }: { children: ReactNode }) {
  return (
    <RequireAuth>
      <Suspense
        fallback={
          <div className="grid min-h-screen place-items-center bg-chrome text-sm text-white/70" aria-busy="true">
            Preparing your workspace…
          </div>
        }
      >
        {children}
      </Suspense>
    </RequireAuth>
  )
}

export default function App() {
  return (
    <Routes>
      <Route element={<SiteLayout />}>
        <Route path="/" element={<LandingPage />} />
        {SITE_PAGES.map(({ path, Component }) => (
          <Route key={path} path={path} element={<Component />} />
        ))}
        <Route path="*" element={<NotFoundPage />} />
      </Route>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route
        path="/app"
        element={
          <RequireAuth>
            <AppShell />
          </RequireAuth>
        }
      >
        <Route index element={<TodayPage />} />
        <Route path="meet" element={<MeetPage />} />
        <Route path="bots" element={<BotsPage />} />
        <Route path="pcs" element={<PcsPage />} />
        <Route path="manager" element={<ManagerPage />} />
        <Route path="tracker" element={<TrackerPage />} />
        <Route path="daily" element={<DailyPage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="assistant" element={<AssistantPage />} />
        <Route path="calendar" element={<CalendarPage />} />
        <Route path="messages" element={<MessagesPage />} />
        <Route path="team" element={<PeoplePage />} />
        <Route path="tasks" element={<TeamTasksPage />} />
        <Route path="reports" element={<ReportsPage />} />
        <Route path="analytics" element={<AnalyticsPage />} />
        <Route path="automations" element={<AutomationsPage />} />
        <Route path="*" element={<NotFoundPage inApp />} />
      </Route>
      <Route path="/room/:roomId" element={<FullScreen><RoomPage /></FullScreen>} />
      <Route path="/desktop/:pcId" element={<FullScreen><PcDesktopPage /></FullScreen>} />
    </Routes>
  )
}

