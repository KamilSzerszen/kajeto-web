import { normalizePhone } from './phone'

describe('normalizePhone (same rule as the backend)', () => {
  it.each([
    ['600 123 456', '+48600123456'],
    ['600-123-456', '+48600123456'],
    ['+48 700 333 444', '+48700333444'],
    ['600123456', '+48600123456'],
  ])('%s -> %s', (input, out) => expect(normalizePhone(input)).toBe(out))

  it.each(['', '48600123456', '12345', '+49600123456', 'abc123456'])('rejects %j', (input) =>
    expect(normalizePhone(input)).toBeNull(),
  )
})
