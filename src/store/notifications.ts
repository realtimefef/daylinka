import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { uid } from '@/lib/utils'
import { syncedJSONStorage, syncStore } from '@/lib/sync'

export interface Notification {
  id: string
  title: string
  to: string
  at: string
  read: boolean
}

interface NotificationState {
  items: Notification[]
  push: (title: string, to: string) => void
  markRead: (id: string) => void
  markAllRead: () => void
}

const ago = (mins: number) => new Date(Date.now() - mins * 60000).toISOString()

export const useNotifications = create<NotificationState>()(
  persist(
    (set, get) => ({
      items: [
        { id: 'n1', title: 'price-watcher restarted after a crash and is running again', to: '/app/bots', at: ago(18), read: false },
        { id: 'n2', title: 'Paige accepted your invite to “Frontend interview, round 2”', to: '/app/meet', at: ago(55), read: false },
        { id: 'n3', title: 'Studio workstation snapshot finished', to: '/app/pcs', at: ago(190), read: false },
        { id: 'n4', title: 'Electricity bill is due in 3 days', to: '/app/manager', at: ago(600), read: true },
      ],
      push: (title, to) => set({ items: [{ id: uid('n'), title, to, at: new Date().toISOString(), read: false }, ...get().items].slice(0, 30) }),
      markRead: (id) => set({ items: get().items.map((i) => (i.id === id ? { ...i, read: true } : i)) }),
      markAllRead: () => set({ items: get().items.map((i) => ({ ...i, read: true })) }),
    }),
    { name: 'kairo:notifications', storage: syncedJSONStorage },
  ),
)
syncStore(useNotifications)
