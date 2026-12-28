import { useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { activeConversation, useAssistant, type ActionRecord } from '@/store/assistant'
import type { ActionEnv } from './actions'
import { ask, cancelAction, confirmAction, undoAction } from './runner'

/** The open conversation plus everything the UI needs to talk to it. */
export function useAssistantChat(onNavigate?: () => void) {
  const navigate = useNavigate()
  const conversation = useAssistant(activeConversation)
  const busyId = useAssistant((s) => s.busyId)

  const env = useCallback(
    (): ActionEnv => ({
      now: new Date(),
      navigate: (to) => {
        onNavigate?.()
        navigate(to)
      },
    }),
    [navigate, onNavigate],
  )

  const send = useCallback(
    (text: string) => {
      const store = useAssistant.getState()
      const id = activeConversation(store)?.id ?? store.newConversation().id
      void ask(id, text, env())
    },
    [env],
  )

  const id = conversation?.id
  const confirm = useCallback((turnId: string, record: ActionRecord) => id && confirmAction(id, turnId, record, env()), [id, env])
  const cancel = useCallback((turnId: string, record: ActionRecord) => id && cancelAction(id, turnId, record), [id])
  const undo = useCallback((turnId: string, record: ActionRecord) => id && undoAction(id, turnId, record), [id])

  return { conversation, busy: !!busyId && busyId === id, anyBusy: !!busyId, send, confirm, cancel, undo }
}
