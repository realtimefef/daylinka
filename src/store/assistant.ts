import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { uid } from '@/lib/utils'
import { syncedJSONStorage, syncStore } from '@/lib/sync'

/** One action the assistant ran (or wants to run) during a reply. */
export interface ActionRecord {
  id: string
  /** Action name from the registry, e.g. "create_task" */
  name: string
  input: Record<string, unknown>
  /** pending = waiting for the person to confirm in the conversation */
  status: 'done' | 'failed' | 'pending' | 'cancelled' | 'undone'
  /** Chip text, e.g. "Created task ‘Pay rent’ due Fri" or the confirmation question */
  label: string
  /** Extra line under a confirmation question */
  detail?: string
  /** Button text for a pending confirmation, e.g. "Restart bot" */
  confirmLabel?: string
  /** Where the changed item lives */
  link?: string
}

export interface ChatTurn {
  id: string
  role: 'user' | 'assistant'
  text: string
  at: string
  actions?: ActionRecord[]
  /** Model id that answered, or "local" for the on-device engine */
  source?: string
  /** Shown under the reply, e.g. why the answer came from the device */
  note?: string
}

export interface Conversation {
  id: string
  title: string
  createdAt: string
  updatedAt: string
  turns: ChatTurn[]
}

interface AssistantState {
  conversations: Conversation[]
  activeId: string | null
  /** Conversation id that is waiting for a reply (not persisted) */
  busyId: string | null
  /** Launcher slide-over (not persisted) */
  panelOpen: boolean
  newConversation: () => Conversation
  setActive: (id: string | null) => void
  deleteConversation: (id: string) => void
  addTurn: (conversationId: string, turn: Omit<ChatTurn, 'id' | 'at'>) => ChatTurn
  updateAction: (conversationId: string, turnId: string, actionId: string, patch: Partial<ActionRecord>) => void
  setBusy: (id: string | null) => void
  setPanelOpen: (open: boolean) => void
}

const MAX_CONVERSATIONS = 50
const MAX_TURNS = 120

function titleFrom(text: string) {
  const clean = text.replace(/\s+/g, ' ').trim()
  return clean.length > 60 ? `${clean.slice(0, 57).trimEnd()}…` : clean || 'New conversation'
}

export const useAssistant = create<AssistantState>()(
  persist(
    (set, get) => ({
      conversations: [],
      activeId: null,
      busyId: null,
      panelOpen: false,

      newConversation: () => {
        const now = new Date().toISOString()
        const conversation: Conversation = { id: uid('c_'), title: 'New conversation', createdAt: now, updatedAt: now, turns: [] }
        // Reuse an untouched conversation instead of piling up empty ones
        const rest = get().conversations.filter((c) => c.turns.length > 0)
        set({ conversations: [conversation, ...rest].slice(0, MAX_CONVERSATIONS), activeId: conversation.id })
        return conversation
      },
      setActive: (id) => set({ activeId: id }),
      deleteConversation: (id) => {
        const conversations = get().conversations.filter((c) => c.id !== id)
        set({ conversations, activeId: get().activeId === id ? (conversations[0]?.id ?? null) : get().activeId })
      },
      addTurn: (conversationId, input) => {
        const turn: ChatTurn = { ...input, id: uid('t_'), at: new Date().toISOString() }
        set({
          conversations: get().conversations.map((c) => {
            if (c.id !== conversationId) return c
            const first = c.turns.length === 0 && turn.role === 'user'
            return { ...c, title: first ? titleFrom(turn.text) : c.title, updatedAt: turn.at, turns: [...c.turns, turn].slice(-MAX_TURNS) }
          }),
        })
        return turn
      },
      updateAction: (conversationId, turnId, actionId, patch) =>
        set({
          conversations: get().conversations.map((c) =>
            c.id !== conversationId
              ? c
              : {
                  ...c,
                  turns: c.turns.map((t) =>
                    t.id !== turnId ? t : { ...t, actions: t.actions?.map((a) => (a.id === actionId ? { ...a, ...patch } : a)) },
                  ),
                },
          ),
        }),
      setBusy: (busyId) => set({ busyId }),
      setPanelOpen: (panelOpen) => set({ panelOpen }),
    }),
    {
      name: 'kairo:assistant',
      version: 1,
      storage: syncedJSONStorage,
      partialize: (s) => ({ conversations: s.conversations, activeId: s.activeId }),
    },
  ),
)
syncStore(useAssistant)

/** The open conversation, or undefined when none is selected. */
export function activeConversation(state: Pick<AssistantState, 'conversations' | 'activeId'>) {
  return state.conversations.find((c) => c.id === state.activeId)
}
