import { useCallback, useEffect, useState } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { Hash, MessageSquarePlus, MessagesSquare } from 'lucide-react'
import { Button, EmptyState, PageHeader, Panel, toast } from '@/components/ui'
import { useMediaQuery } from '@/lib/hooks'
import { cn } from '@/lib/utils'
import { useMessages } from '@/store/messages'
import { useMe } from '@/store/team'
import { ChannelList } from './ChannelList'
import { Conversation } from './Conversation'
import { CreateChannelDialog } from './CreateChannelDialog'
import { canSee } from './lib/names'
import { NewMessageDialog } from './NewMessageDialog'

export default function MessagesPage() {
  const me = useMe()
  const channels = useMessages((s) => s.channels)
  const openDm = useMessages((s) => s.openDm)
  const [params, setParams] = useSearchParams()
  const location = useLocation()
  const navigate = useNavigate()
  const wide = useMediaQuery('(min-width: 768px)')
  const [newMessage, setNewMessage] = useState(0)
  const [newChannel, setNewChannel] = useState(0)

  const updateParams = useCallback(
    (fn: (p: URLSearchParams) => void, push = false) =>
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          fn(next)
          return next
        },
        push ? { state: { fromList: true } } : { replace: true },
      ),
    [setParams],
  )

  // Quick actions link here with ?new=1, possibly while the page is already open
  useEffect(() => {
    if (params.get('new') !== '1') return
    setNewMessage((n) => n + 1)
    updateParams((p) => p.delete('new'))
  }, [params, updateParams])

  const requested = params.get('channel')
  const visible = channels.filter((c) => canSee(c, me.id))
  const fromUrl = requested ? visible.find((c) => c.id === requested) : undefined
  // On wide screens something is always open; on phones the list is its own screen
  const active = fromUrl ?? (wide ? visible.find((c) => c.id === 'ch-general') ?? visible[0] : undefined)

  // On phones, opening a conversation adds a history entry so the system back button returns to the list
  const select = (id: string) => updateParams((p) => p.set('channel', id), !wide)
  const back = () => {
    const state = location.state as { fromList?: boolean } | null
    if (state?.fromList) navigate(-1)
    else updateParams((p) => p.delete('channel'))
  }

  useEffect(() => {
    if (!requested || fromUrl) return
    toast('That conversation isn’t available', { tone: 'warning', description: 'It may have been removed, or you’re not a member. Pick another one from the list.' })
    updateParams((p) => p.delete('channel'))
  }, [requested, fromUrl, updateParams])

  const closeNewMessage = useCallback(() => setNewMessage(0), [])
  const closeNewChannel = useCallback(() => setNewChannel(0), [])

  const startDm = (memberIds: string[]) => {
    const dm = openDm([me.id, ...memberIds])
    setNewMessage(0)
    select(dm.id)
  }

  return (
    <>
      <PageHeader
        title="Messages"
        description="Channels for topics and teams, direct messages for everything else."
        actions={
          <>
            <Button variant="secondary" icon={<Hash className="size-4" />} onClick={() => setNewChannel((n) => n + 1)}>
              Create channel
            </Button>
            <Button icon={<MessageSquarePlus className="size-4" />} onClick={() => setNewMessage((n) => n + 1)}>
              New message
            </Button>
          </>
        }
      />

      <Panel className="flex h-[calc(100dvh-19rem)] min-h-[440px] overflow-hidden sm:h-[calc(100dvh-16rem)] lg:h-[calc(100dvh-14.5rem)]">
        <div className={cn('w-full shrink-0 border-line-soft md:block md:w-[280px] md:border-r lg:w-[300px]', active ? 'hidden' : 'block')}>
          <ChannelList
            activeId={active?.id ?? null}
            me={me}
            onSelect={select}
            onNewMessage={() => setNewMessage((n) => n + 1)}
            onCreateChannel={() => setNewChannel((n) => n + 1)}
          />
        </div>
        <div className={cn('min-w-0 flex-1', active ? 'flex' : 'hidden md:flex')}>
          {active ? (
            <Conversation key={active.id} channel={active} me={me} onBack={back} />
          ) : (
            <div className="grid flex-1 place-items-center">
              <EmptyState
                icon={<MessagesSquare className="size-5" />}
                title="No conversations yet"
                description="Create a channel for a topic, or message a teammate directly."
                action={
                  <Button icon={<MessageSquarePlus className="size-4" />} onClick={() => setNewMessage((n) => n + 1)}>
                    New message
                  </Button>
                }
              />
            </div>
          )}
        </div>
      </Panel>

      {newMessage > 0 && <NewMessageDialog key={newMessage} open me={me} onClose={closeNewMessage} onStart={startDm} />}
      {newChannel > 0 && (
        <CreateChannelDialog
          key={newChannel}
          open
          onClose={closeNewChannel}
          onCreated={(id) => {
            setNewChannel(0)
            select(id)
          }}
        />
      )}
    </>
  )
}
