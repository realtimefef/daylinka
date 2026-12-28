import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/store/auth'

/**
 * Opens the app (or a page inside it, e.g. '/app/meet'), signing into the local demo
 * workspace first if nobody is signed in. Safe to pass straight to onClick.
 */
export function useDemoEntry() {
  const signInDemo = useAuth((s) => s.signInDemo)
  const user = useAuth((s) => s.user)
  const navigate = useNavigate()
  return (to?: unknown) => {
    if (!user) signInDemo()
    navigate(typeof to === 'string' && to.startsWith('/app') ? to : '/app')
  }
}
