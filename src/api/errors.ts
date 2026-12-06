export interface FieldError {
  field: string
  message: string
}
export interface Problem {
  type?: string
  title?: string
  status?: number
  detail?: string
  errors?: FieldError[]
}

/** An API answer other than 2xx. `problem` is the RFC 7807 body when the server sent one. */
export class ApiError extends Error {
  readonly status: number
  readonly problem: Problem
  constructor(status: number, problem: Problem = {}) {
    super(problem.detail ?? problem.title ?? `HTTP ${status}`)
    this.status = status
    this.problem = problem
  }
}

/** 400 Problem Details -> { fieldName: message }, so errors show under the right input. */
export function problemToFieldErrors(err: unknown, prefix = ''): Record<string, string> {
  if (!(err instanceof ApiError) || err.status !== 400) return {}
  const out: Record<string, string> = {}
  for (const e of err.problem.errors ?? []) out[prefix + e.field] ??= e.message
  return out
}

const PL: Record<string, string> = {
  'must not be blank': 'To pole jest wymagane',
  'must not be null': 'To pole jest wymagane',
  'must be a Polish phone number': 'Podaj polski numer telefonu (9 cyfr)',
  'must be a well-formed email address': 'Niepoprawny adres e-mail',
}
/** Backend messages are in English; the few known ones are translated, others are shown as they are. */
export function plMessage(m: string): string {
  return PL[m] ?? m
}
