const fmt = new Intl.DateTimeFormat('pl-PL', { day: 'numeric', month: 'short' })

/** "2026-12-05" -> "5 gru" (parsed as a local date, no timezone shift). */
export function formatDay(iso: string | undefined | null): string {
  if (!iso) return ''
  const [y, m, d] = iso.split('-').map(Number)
  return fmt.format(new Date(y, m - 1, d)).replace('.', '')
}

export function todayISO(): string {
  const d = new Date()
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}
