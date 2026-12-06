import { formatPLN, parseAmount } from './money'

describe('formatPLN', () => {
  it('groups thousands with a space and drops .00', () => {
    expect(formatPLN(4300)).toBe('4 300 zł')
    expect(formatPLN(18300)).toBe('18 300 zł')
    expect(formatPLN(0)).toBe('0 zł')
  })
  it('uses a decimal comma for grosze', () => {
    expect(formatPLN(2499.5)).toBe('2 499,50 zł')
    expect(formatPLN(0.99)).toBe('0,99 zł')
  })
  it('treats missing as zero', () => {
    expect(formatPLN(undefined)).toBe('0 zł')
  })
})

describe('parseAmount', () => {
  it('accepts spaces, comma and a zł suffix', () => {
    expect(parseAmount('6 500')).toBe(6500)
    expect(parseAmount('500,50')).toBe(500.5)
    expect(parseAmount('2000 zł')).toBe(2000)
  })
  it('returns undefined for empty and NaN for garbage or 3 decimals', () => {
    expect(parseAmount('  ')).toBeUndefined()
    expect(parseAmount('abc')).toBeNaN()
    expect(parseAmount('1,234')).toBeNaN()
    expect(parseAmount('-5')).toBeNaN()
  })
})
