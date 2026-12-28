// Must stay the first import: every date in the app follows the chosen time zone
import '@/lib/installTimezone'
// Must run before any store loads: refreshes saved demo data when it changes
import '@/lib/demoDataVersion'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import { Toaster } from '@/components/ui'
import { toastAfterReload } from '@/components/ui/Toast'
import { useAuth } from '@/store/auth'
import { DEFAULT_TIME_ZONE, displayTimeZone, gmtLabel, isValidTimeZone } from '@/lib/timezone'
import { initTheme } from '@/store/theme'
import { bootstrapServer } from '@/lib/bootstrap'
import './index.css'

initTheme()
void bootstrapServer()

// A different time zone (changed in Settings, or a server account with its own) applies on a fresh load,
// so no screen ever mixes two zones
useAuth.subscribe((state) => {
  const tz = state.user?.timezone || DEFAULT_TIME_ZONE
  if (tz !== displayTimeZone() && isValidTimeZone(tz)) {
    toastAfterReload('Time zone changed', `Times now show in ${gmtLabel(tz)} (${tz.replace(/_/g, ' ')}).`)
    window.location.reload()
  }
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
      <Toaster />
    </BrowserRouter>
  </StrictMode>,
)
