/**
 * Same rule as the backend: 9 digits with an optional +48, spaces and hyphens allowed.
 * Returns +48XXXXXXXXX, or null when the number is not valid.
 */
export function normalizePhone(input: string): string | null {
  const s = input.trim().replace(/[\s-]/g, '')
  const m = /^(?:\+48)?(\d{9})$/.exec(s)
  return m ? `+48${m[1]}` : null
}
