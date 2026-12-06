import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { userManager } from './oidc'

export function Callback() {
  const nav = useNavigate()
  const [error, setError] = useState<string | null>(null)
  const done = useRef(false)
  useEffect(() => {
    if (done.current) return
    done.current = true
    userManager
      .signinRedirectCallback()
      .then((u) => nav((u.state as { returnTo?: string } | undefined)?.returnTo ?? '/', { replace: true }))
      .catch((e: Error) => setError(e.message))
  }, [nav])
  if (error) return <p style={{ padding: 24 }}>Nie udało się zalogować: {error}</p>
  return <p style={{ padding: 24 }}>Logowanie…</p>
}
