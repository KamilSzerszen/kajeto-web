import { validateNewJob, type NewJobForm } from './validation'

const base: NewJobForm = {
  clientId: 'c1',
  newClient: false,
  client: { name: '', phone: '', email: '', address: '' },
  title: 'Remont łazienki',
  address: '',
  plannedStart: '',
  plannedEnd: '',
  agreedPrice: '',
  deposit: '',
  note: '',
}

describe('validateNewJob', () => {
  it('accepts the minimum: an existing client and a title', () => {
    expect(validateNewJob(base)).toEqual({})
  })
  it('requires a client and a title', () => {
    expect(validateNewJob({ ...base, clientId: '', title: ' ' })).toEqual({
      clientId: expect.any(String),
      title: expect.any(String),
    })
  })
  it('validates a new client: name, phone, e-mail', () => {
    const e = validateNewJob({ ...base, clientId: '', newClient: true, client: { name: '', phone: '123', email: 'x', address: '' } })
    expect(Object.keys(e).sort()).toEqual(['client.email', 'client.name', 'client.phone'])
  })
  it('accepts a new client with a phone written with spaces', () => {
    const f = { ...base, clientId: '', newClient: true, client: { name: 'Jan', phone: '600 123 456', email: '', address: '' } }
    expect(validateNewJob(f)).toEqual({})
  })
  it('rejects a deposit above the price and dates in the wrong order', () => {
    const e = validateNewJob({ ...base, agreedPrice: '1000', deposit: '1 500', plannedStart: '2026-12-20', plannedEnd: '2026-12-10' })
    expect(e.deposit).toBeDefined()
    expect(e.plannedEnd).toBeDefined()
  })
  it('rejects a deposit when there is no price', () => {
    expect(validateNewJob({ ...base, deposit: '100' }).deposit).toBeDefined()
  })
})
