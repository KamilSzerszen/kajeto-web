import { QueryClientProvider } from '@tanstack/react-query'
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom'
import { AuthProvider, RequireAuth } from './auth/AuthProvider'
import { Callback } from './auth/Callback'
import { JobPage } from './features/jobs/JobPage'
import { NewJobPage } from './features/jobs/NewJobPage'
import { StartPage } from './features/jobs/StartPage'
import { ShoppingPage } from './features/shopping/ShoppingPage'
import { queryClient, setGoHome } from './queryClient'
import { Layout } from './ui/Layout'

const router = createBrowserRouter([
  { path: '/auth/callback', element: <Callback /> },
  {
    element: (
      <RequireAuth>
        <Layout />
      </RequireAuth>
    ),
    children: [
      { index: true, element: <StartPage /> },
      { path: 'nowe', element: <NewJobPage /> },
      { path: 'zlecenie/:id', element: <JobPage /> },
      { path: 'zakupy', element: <ShoppingPage /> },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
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
