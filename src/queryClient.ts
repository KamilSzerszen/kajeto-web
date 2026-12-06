import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query'
import { ApiError } from './api/errors'
import { login } from './auth/oidc'
import { showToast } from './ui/toast'

let goHome: () => void = () => {}
export const setGoHome = (fn: () => void) => (goHome = fn)

/** One place for the errors every screen shares: 401 -> login, 404 -> home, 409 -> refetch. */
export function handleApiError(err: unknown, client: QueryClient) {
  if (!(err instanceof ApiError)) return
  if (err.status === 401) void login()
  else if (err.status === 404) {
    showToast('Nie znaleziono')
    goHome()
  } else if (err.status === 409) {
    showToast('Ktoś zmienił to w międzyczasie, odświeżam')
    void client.invalidateQueries()
  }
}

export const queryClient: QueryClient = new QueryClient({
  queryCache: new QueryCache({ onError: (e) => handleApiError(e, queryClient) }),
  mutationCache: new MutationCache({ onError: (e) => handleApiError(e, queryClient) }),
  defaultOptions: {
    queries: { retry: (n, e) => !(e instanceof ApiError) && n < 2, staleTime: 15_000, refetchOnWindowFocus: true },
  },
})
