import { QueryClient } from '@tanstack/react-query'
import { ApiError } from './api/errors'
import { handleApiError, setGoHome } from './queryClient'

const login = vi.fn()
vi.mock('./auth/oidc', () => ({ login: (...a: unknown[]) => login(...a) }))
const toast = vi.fn()
vi.mock('./ui/toast', () => ({ showToast: (m: string) => toast(m) }))

describe('handleApiError', () => {
  const qc = new QueryClient()
  const invalidate = vi.spyOn(qc, 'invalidateQueries').mockResolvedValue()
  const home = vi.fn()
  beforeEach(() => {
    vi.clearAllMocks()
    setGoHome(home)
  })

  it('401 sends the user to the login', () => {
    handleApiError(new ApiError(401), qc)
    expect(login).toHaveBeenCalledOnce()
  })
  it('409 tells the user and refetches everything', () => {
    handleApiError(new ApiError(409), qc)
    expect(toast).toHaveBeenCalledWith('Ktoś zmienił to w międzyczasie, odświeżam')
    expect(invalidate).toHaveBeenCalledOnce()
  })
  it('404 says "not found" and goes home', () => {
    handleApiError(new ApiError(404), qc)
    expect(toast).toHaveBeenCalledWith('Nie znaleziono')
    expect(home).toHaveBeenCalledOnce()
  })
  it('400 and non-API errors are left to the forms', () => {
    handleApiError(new ApiError(400), qc)
    handleApiError(new Error('boom'), qc)
    expect(login).not.toHaveBeenCalled()
    expect(toast).not.toHaveBeenCalled()
  })
})
