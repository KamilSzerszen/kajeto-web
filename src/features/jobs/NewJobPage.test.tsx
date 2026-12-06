import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { ApiError } from '../../api/errors'
import { NewJobPage } from './NewJobPage'

const createClient = vi.fn()
const createJob = vi.fn()
vi.mock('../../api/hooks', () => ({
  useClients: () => ({ data: { content: [] } }),
  useCreateClient: () => ({ mutateAsync: createClient, isPending: false }),
  useCreateJob: () => ({ mutateAsync: createJob, isPending: false }),
}))

const setup = () => {
  const user = userEvent.setup()
  render(
    <MemoryRouter>
      <NewJobPage />
    </MemoryRouter>,
  )
  return user
}

describe('NewJobPage', () => {
  beforeEach(() => vi.clearAllMocks())

  it('shows validation errors under the fields and does not call the API', async () => {
    const user = setup()
    await user.click(screen.getByRole('button', { name: '+ Nowy klient' }))
    await user.click(screen.getByRole('button', { name: 'Załóż zlecenie' }))
    expect(await screen.findByText('Wpisz nazwisko lub nazwę klienta')).toBeInTheDocument()
    expect(screen.getByText('Podaj polski numer telefonu (9 cyfr)')).toBeInTheDocument()
    expect(screen.getByText('Wpisz, co robimy')).toBeInTheDocument()
    expect(createClient).not.toHaveBeenCalled()
    expect(createJob).not.toHaveBeenCalled()
  })

  it('sends the phone normalized and maps a backend 400 to the field', async () => {
    createClient.mockResolvedValue({ id: 'c-1' })
    createJob.mockRejectedValue(
      new ApiError(400, { errors: [{ field: 'title', message: 'must not be blank' }] }),
    )
    const user = setup()
    await user.click(screen.getByRole('button', { name: '+ Nowy klient' }))
    await user.type(screen.getByLabelText('Nazwisko lub nazwa firmy *'), 'Jan Kowalski')
    await user.type(screen.getByLabelText('Telefon *'), '600 123 456')
    await user.type(screen.getByLabelText('Co robimy? *'), 'Remont')
    await user.click(screen.getByRole('button', { name: 'Załóż zlecenie' }))

    await waitFor(() => expect(createJob).toHaveBeenCalled())
    expect(createClient).toHaveBeenCalledWith(expect.objectContaining({ name: 'Jan Kowalski', phone: '+48600123456' }))
    expect(createJob).toHaveBeenCalledWith(expect.objectContaining({ clientId: 'c-1', title: 'Remont' }))
    expect(await screen.findByText('To pole jest wymagane')).toBeInTheDocument()
  })

  it('reuses the created client when the job failed and the user retries', async () => {
    createClient.mockResolvedValue({ id: 'c-1' })
    createJob.mockRejectedValueOnce(new ApiError(500)).mockResolvedValue({ id: 'j-1' })
    const user = setup()
    await user.click(screen.getByRole('button', { name: '+ Nowy klient' }))
    await user.type(screen.getByLabelText('Nazwisko lub nazwa firmy *'), 'Jan')
    await user.type(screen.getByLabelText('Telefon *'), '600123456')
    await user.type(screen.getByLabelText('Co robimy? *'), 'Remont')
    await user.click(screen.getByRole('button', { name: 'Załóż zlecenie' }))
    await waitFor(() => expect(createJob).toHaveBeenCalledTimes(1))
    await user.click(screen.getByRole('button', { name: 'Załóż zlecenie' }))
    await waitFor(() => expect(createJob).toHaveBeenCalledTimes(2))
    expect(createClient).toHaveBeenCalledTimes(1)
  })
})
