import { useEffect } from 'react'
import { startEngine } from './engine'

/** Runs enabled automations in the background while the app is open. Mounted once in AppShell. */
export function AutomationEngine() {
  useEffect(() => startEngine(), [])
  return null
}
