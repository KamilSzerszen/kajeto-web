import { QueryClientProvider } from '@tanstack/react-query'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { AuthProvider, RequireAuth, useAuth } from './auth/AuthProvider'
import { Callback } from './auth/Callback'
import { queryClient, setGoHome } from './queryClient'
import { Button, Toast } from './ui/kit'

function Home() {
  const { user, logout } = useAuth()
  return (
    <div className="shell">
      <div className="screen">
        <h1>Kajeto</h1>
        <p>Zalogowano jako {user?.profile.preferred_username as string}.</p>
        <Button onClick={() => void logout()}>Wyloguj</Button>
      </div>
      <Toast />
    </div>
  )
}

const router = createBrowserRouter([
  { path: '/auth/callback', element: <Callback /> },
  { path: '*', element: <RequireAuth><Home /></RequireAuth> },
])
setGoHome(() => void router.navigate('/', { replace: true }))

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
    </QueryClientProvider>
  )
}
