import type { JobStatus } from '../../api/types'

export const STATUS_LABEL: Record<JobStatus, string> = {
  PLANNED: 'Zaplanowane',
  IN_PROGRESS: 'W trakcie',
  DONE: 'Zrobione',
  CANCELLED: 'Anulowane',
}

/** Same table as the backend (ADR-0011); the UI only offers what the server will accept. */
export const TRANSITIONS: Record<JobStatus, { to: JobStatus; label: string; primary?: boolean }[]> = {
  PLANNED: [
    { to: 'IN_PROGRESS', label: 'Zaczynam robotę', primary: true },
    { to: 'CANCELLED', label: 'Anuluj zlecenie' },
  ],
  IN_PROGRESS: [
    { to: 'DONE', label: 'Zrobione', primary: true },
    { to: 'PLANNED', label: 'Wstrzymaj' },
    { to: 'CANCELLED', label: 'Anuluj zlecenie' },
  ],
  DONE: [{ to: 'IN_PROGRESS', label: 'Wróć do roboty (poprawki)' }],
  CANCELLED: [{ to: 'PLANNED', label: 'Przywróć' }],
}
