import { Link } from 'react-router-dom'
import type { Job } from '../../api/types'
import { formatDay } from '../../lib/dates'
import { formatPLN } from '../../lib/money'
import { Chip, ui } from '../../ui/kit'

export function JobCard({ job }: { job: Job }) {
  const dates = [job.plannedStart, job.plannedEnd].filter(Boolean).map(formatDay).join(' – ')
  return (
    <Link to={`/zlecenie/${job.id}`} className={ui.card} data-testid="job-card">
      <div className={`${ui.row} ${ui.between}`}>
        <strong style={{ fontSize: 17 }}>
          {job.clientName}, {job.title}
        </strong>
        {job.status === 'CANCELLED' && <Chip>Anulowane</Chip>}
      </div>
      {(job.address || dates) && <span className={ui.muted}>{[job.address, dates].filter(Boolean).join(' · ')}</span>}
      <div className={ui.row}>
        {job.toPay > 0 ? <Chip tone="warn">Do zapłaty {formatPLN(job.toPay)}</Chip> : job.agreedPrice > 0 ? <Chip tone="ok">Rozliczone</Chip> : null}
        {job.overpaid > 0 && <Chip tone="ok">Nadpłata {formatPLN(job.overpaid)}</Chip>}
      </div>
    </Link>
  )
}
