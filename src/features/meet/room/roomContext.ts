import { createContext, useContext } from 'react'
import type { Room } from '@/store/meet'
import type { RoomController } from './controller'
import type { LocalMedia } from './localMedia'

export type PanelTab = 'chat' | 'people' | 'code' | 'board'
export type StageMode = 'videos' | 'code' | 'board'

export interface RoomContextValue {
  controller: RoomController
  media: LocalMedia
  room: Omit<Room, 'password'>
  panel: PanelTab | null
  setPanel: (panel: PanelTab | null) => void
  stage: StageMode
  setStage: (stage: StageMode) => void
}

export const RoomContext = createContext<RoomContextValue | null>(null)

export function useRoom() {
  const ctx = useContext(RoomContext)
  if (!ctx) throw new Error('useRoom must be used inside a room')
  return ctx
}
