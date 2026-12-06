import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useJobs, useSummary } from '../../api/hooks'
import type { Job } from '../../api/types'
import { useAuth } from '../../auth/AuthProvider'
import { formatPLN } from '../../lib/money'
import { Button, Spinner, ui } from '../../ui/kit'
import { JobCard } from './JobCard'

function Section({ title, jobs, open, onToggle }: { title: string; jobs: Job[]; open: boolean; onToggle?: () => void }) {
  if (jobs.length === 0 && open) return null
  return (
    <>
      <button className={ui.sec} onClick={onToggle} aria-expanded={open} disabled={!onToggle}>
        <span>
          {title} · {jobs.length}
        </span>
        {onToggle && <span aria-hidden="true">{open ? '▾' : '▸'}</span>}
      </button>
      {open && jobs.map((j) => <JobCard key={j.id} job={j} />)}
    </>
  )
}

export function StartPage() {
  const { user, logout } = useAuth()
  const [searchOpen, setSearchOpen] = useState(false)
  const [q, setQ] = useState('')
  const [showDone, setShowDone] = useState(false)
  const query = q.trim()
  const jobs = useJobs(query)
  const summary = useSummary()
  const list = jobs.data?.content ?? []
  const by = (s: Job['status']) => list.filter((j) => j.status === s)
  const name = (user?.profile.given_name as string | undefined) ?? ''

  return (
    <div className="screen">
      <div className={`${ui.row} ${ui.between}`} style={{ alignItems: 'flex-end' }}>
        <div>
          <span className={ui.muted} style={{ fontSize: 15 }}>
            Cześć{name ? `, ${name}` : ''}
          </span>
          <h1 className={ui.title}>Zlecenia</h1>
        </div>
        <div className={ui.row} style={{ gap: 8 }}>
          <button className={ui.icon} aria-label="Szukaj zlecenia" onClick={() => (setSearchOpen((o) => !o), setQ(''))}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-4-4" />
            </svg>
          </button>
          <Link to="/nowe" className={`${ui.btn} ${ui.primary}`} style={{ minHeight: 44 }}>
            + Nowe
          </Link>
        </div>
      </div>

      {searchOpen && (
        <>
          <input className={ui.input} autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nazwisko, ulica, robota…" aria-label="Szukaj zlecenia" />
          {query && <span className={ui.hint}>Szukam we wszystkich zleceniach, także zrobionych.</span>}
        </>
      )}

      {!query && (
        <div className={ui.card} style={{ borderColor: 'var(--accent)', borderWidth: 1.5 }} data-testid="to-collect">
          <span className={ui.muted}>Do odebrania</span>
          <span className={ui.big}>{formatPLN(summary.data?.toCollect)}</span>
          <span className={ui.muted}>
            {summary.data?.clientsCount
              ? `od ${summary.data.clientsCount} ${summary.data.clientsCount === 1 ? 'klienta' : 'klientów'}`
              : 'Nikt nie jest Ci nic winien'}
          </span>
        </div>
      )}

      {jobs.isLoading && <Spinner />}
      {jobs.isError && <p className={ui.error}>Nie udało się pobrać zleceń.</p>}
      {jobs.data && list.length === 0 && (
        <p className={ui.muted}>{query ? 'Nic nie znaleziono.' : 'Nie masz jeszcze zleceń. Dotknij „+ Nowe”.'}</p>
      )}

      {query ? (
        list.map((j) => <JobCard key={j.id} job={j} />)
      ) : (
        <>
          <Section title="W trakcie" jobs={by('IN_PROGRESS')} open />
          <Section title="Zaplanowane" jobs={by('PLANNED')} open />
          <Section title="Zrobione" jobs={by('DONE')} open={showDone} onToggle={() => setShowDone((o) => !o)} />
        </>
      )}
      <Button variant="ghost" onClick={() => void logout()} style={{ marginTop: 12 }}>
        Wyloguj{name ? ` (${name})` : ''}
      </Button>
    </div>
  )
}
