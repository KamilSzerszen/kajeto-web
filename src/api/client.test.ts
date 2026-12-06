import { ApiError } from './errors'
import { call, serializeQuery } from './client'

describe('serializeQuery', () => {
  it('flattens pageable and repeats sort', () => {
    expect(serializeQuery({ q: 'kowal', pageable: { page: 0, size: 100, sort: ['name,asc', 'createdAt,desc'] } })).toBe(
      'q=kowal&page=0&size=100&sort=name%2Casc&sort=createdAt%2Cdesc',
    )
  })
  it('skips empty values', () => {
    expect(serializeQuery({ q: undefined, store: '', pageable: { size: 20 } })).toBe('size=20')
  })
})

describe('call', () => {
  const res = (status: number) => ({ ok: status < 300, status }) as Response
  it('returns data on 2xx', async () => {
    await expect(call(Promise.resolve({ data: { a: 1 }, response: res(200) }))).resolves.toEqual({ a: 1 })
  })
  it.each([401, 404, 409])('throws ApiError with status %i', async (status) => {
    const p = call(Promise.resolve({ error: { title: 'x' }, response: res(status) }))
    await expect(p).rejects.toBeInstanceOf(ApiError)
    await expect(p).rejects.toMatchObject({ status })
  })
})
