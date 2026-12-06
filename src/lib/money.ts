const fmt2 = new Intl.NumberFormat('pl-PL', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' })
const fmt0 = new Intl.NumberFormat('pl-PL', { maximumFractionDigits: 0, useGrouping: 'always' })

/** 4300 -> "4 300 zł", 2499.5 -> "2 499,50 zł" (space-grouped, decimal comma). */
export function formatPLN(amount: number | undefined | null): string {
  const n = amount ?? 0
  const body = Number.isInteger(n) ? fmt0.format(n) : fmt2.format(n)
  return `${body} zł`.replace(/[  ]/g, ' ')
}

/** "6 500", "6500,50", "6500.5 zł" -> number; empty -> undefined; garbage -> NaN. */
export function parseAmount(input: string): number | undefined {
  const s = input.replace(/zł/gi, '').replace(/[\s ]/g, '').replace(',', '.')
  if (s === '') return undefined
  if (!/^\d+(\.\d{1,2})?$/.test(s)) return NaN
  return Number(s)
}
