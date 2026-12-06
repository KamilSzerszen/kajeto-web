import type { User } from 'oidc-client-ts'
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { login, userManager } from './oidc'

interface AuthState {
  user: User | null
  loading: boolean
  logout: () => Promise<void>
}
const Ctx = createContext<AuthState>({ user: null, loading: true, logout: async () => {} })
export const useAuth = () => useContext(Ctx)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let alive = true
    userManager.getUser().then((u) => {
      if (!alive) return
      setUser(u && !u.expired ? u : null)
      setLoading(false)
    })
    const onLoaded = (u: User) => setUser(u)
    const onGone = () => setUser(null)
    userManager.events.addUserLoaded(onLoaded)
    userManager.events.addUserUnloaded(onGone)
    userManager.events.addSilentRenewError(onGone)
    return () => {
      alive = false
      userManager.events.removeUserLoaded(onLoaded)
      userManager.events.removeUserUnloaded(onGone)
      userManager.events.removeSilentRenewError(onGone)
    }
  }, [])

  return (
    <Ctx.Provider value={{ user, loading, logout: () => userManager.signoutRedirect() }}>
      {children}
    </Ctx.Provider>
  )
}

/** No token means a redirect to Keycloak (SSO signs in without a password if the session is alive). */
export function RequireAuth({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth()
  useEffect(() => {
    if (!loading && !user) void login()
  }, [loading, user])
  if (loading || !user) return <p style={{ padding: 24 }}>Logowanie…</p>
  return <>{children}</>
}
