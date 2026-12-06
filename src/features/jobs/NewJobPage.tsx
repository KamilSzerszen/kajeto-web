import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ApiError, plMessage, problemToFieldErrors } from '../../api/errors'
import { useClients, useCreateClient, useCreateJob } from '../../api/hooks'
import { parseAmount } from '../../lib/money'
import { normalizePhone } from '../../lib/phone'
import { Button, Field, ui } from '../../ui/kit'
import { validateNewJob, type NewJobForm } from './validation'

const empty: NewJobForm = {
  clientId: '', newClient: false, client: { name: '', phone: '', email: '', address: '' },
  title: '', address: '', plannedStart: '', plannedEnd: '', agreedPrice: '', deposit: '', note: '',
}

export function NewJobPage() {
  const nav = useNavigate()
  const [f, setF] = useState<NewJobForm>(empty)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [clientQ, setClientQ] = useState('')
  const [picked, setPicked] = useState<{ id: string; name: string; address?: string } | null>(null)
  // If the client was created but the job failed, a retry must reuse that client instead of creating a second one.
  const [createdClient, setCreatedClient] = useState<string | null>(null)
  const clients = useClients(clientQ.trim())
  const createClient = useCreateClient()
  const createJob = useCreateJob()
  const busy = createClient.isPending || createJob.isPending

  const set = <K extends keyof NewJobForm>(k: K, v: NewJobForm[K]) => setF((p) => ({ ...p, [k]: v }))
  const setC = (k: keyof NewJobForm['client'], v: string) => setF((p) => ({ ...p, client: { ...p.client, [k]: v } }))
  const err = (k: string) => (errors[k] ? plMessage(errors[k]) : undefined)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    const local = validateNewJob(f)
    setErrors(local)
    if (Object.keys(local).length) return
    let clientId = f.clientId
    try {
      if (f.newClient) {
        if (createdClient) clientId = createdClient
        else {
          const c = await createClient.mutateAsync({
            name: f.client.name.trim(),
            phone: normalizePhone(f.client.phone)!,
            email: f.client.email.trim() || undefined,
            address: f.client.address.trim() || undefined,
          })
          setCreatedClient(c.id)
          clientId = c.id
        }
      }
    } catch (ex) {
      setErrors(problemToFieldErrors(ex, 'client.'))
      return
    }
    try {
      const job = await createJob.mutateAsync({
        clientId,
        title: f.title.trim(),
        address: f.address.trim() || undefined,
        plannedStart: f.plannedStart || undefined,
        plannedEnd: f.plannedEnd || undefined,
        agreedPrice: parseAmount(f.agreedPrice),
        deposit: parseAmount(f.deposit),
        note: f.note.trim() || undefined,
      })
      nav(`/zlecenie/${job.id}`, { replace: true })
    } catch (ex) {
      if (ex instanceof ApiError && ex.status === 400) setErrors(problemToFieldErrors(ex))
    }
  }

  return (
    <form className="screen" onSubmit={submit} noValidate>
      <div className={ui.row}>
        <button type="button" className={ui.icon} aria-label="Wróć" onClick={() => nav(-1)}>
          ←
        </button>
        <h1 className={ui.title} style={{ fontSize: 26 }}>
          Nowe zlecenie
        </h1>
      </div>
      <p className={ui.muted} style={{ margin: 0 }}>
        Obowiązkowe są tylko klient i co robimy. Resztę dopiszesz później.
      </p>

      <section className={ui.field} aria-label="Klient">
        <span className={ui.label}>Klient *</span>
        {!f.newClient && (
          <>
            {picked ? (
              <div className={`${ui.card} ${ui.row} ${ui.between}`} style={{ flexDirection: 'row' }}>
                <strong>{picked.name}</strong>
                <Button variant="ghost" onClick={() => (setPicked(null), set('clientId', ''))}>
                  Zmień
                </Button>
              </div>
            ) : (
              <>
                <input className={`${ui.input} ${errors.clientId ? ui.invalid : ''}`} placeholder="Szukaj: nazwisko lub telefon" aria-label="Szukaj klienta" value={clientQ} onChange={(e) => setClientQ(e.target.value)} />
                {(clients.data?.content ?? []).slice(0, 5).map((c) => (
                  <button type="button" key={c.id} className={ui.card} onClick={() => (setPicked(c), set('clientId', c.id))}>
                    <strong>{c.name}</strong>
                    <span className={ui.muted}>{[c.phone, c.address].filter(Boolean).join(' · ')}</span>
                  </button>
                ))}
                {clients.data && clients.data.content.length === 0 && <span className={ui.hint}>Brak takiego klienta na liście.</span>}
              </>
            )}
            {err('clientId') && <span className={ui.error} role="alert">{err('clientId')}</span>}
          </>
        )}
        <Button variant="ghost" onClick={() => (set('newClient', !f.newClient), setErrors({}))}>
          {f.newClient ? '← Wybierz z listy' : '+ Nowy klient'}
        </Button>
        {f.newClient && (
          <>
            <Field label="Nazwisko lub nazwa firmy *" placeholder="Nazwisko lub nazwa firmy" value={f.client.name} onChange={(e) => setC('name', e.target.value)} error={err('client.name')} />
            <Field label="Telefon *" inputMode="tel" placeholder="np. 600 100 200" value={f.client.phone} onChange={(e) => setC('phone', e.target.value)} error={err('client.phone')} />
            <Field label="E-mail" inputMode="email" placeholder="np. jan.kowalski@gmail.com" value={f.client.email} onChange={(e) => setC('email', e.target.value)} error={err('client.email')} />
            <Field label="Adres klienta" placeholder="Ulica, numer, miejscowość" value={f.client.address} onChange={(e) => setC('address', e.target.value)} error={err('client.address')} />
          </>
        )}
      </section>

      <Field label="Co robimy? *" placeholder="np. Remont łazienki" value={f.title} onChange={(e) => set('title', e.target.value)} error={err('title')} />
      <Field label="Adres roboty" placeholder={picked?.address || f.client.address || 'Ulica, numer, miejscowość'} hint="Puste = adres klienta" value={f.address} onChange={(e) => set('address', e.target.value)} error={err('address')} />
      <div className={ui.grid2}>
        <Field label="Start" type="date" value={f.plannedStart} onChange={(e) => set('plannedStart', e.target.value)} error={err('plannedStart')} />
        <Field label="Koniec" type="date" value={f.plannedEnd} onChange={(e) => set('plannedEnd', e.target.value)} error={err('plannedEnd')} />
      </div>
      <div className={ui.grid2}>
        <Field label="Cena dla klienta" inputMode="decimal" placeholder="np. 6 500 zł" value={f.agreedPrice} onChange={(e) => set('agreedPrice', e.target.value)} error={err('agreedPrice')} />
        <Field label="Zaliczka" inputMode="decimal" placeholder="np. 2 000 zł" value={f.deposit} onChange={(e) => set('deposit', e.target.value)} error={err('deposit')} />
      </div>
      <Field textarea label="Notatka" placeholder="Ustalenia, kod do domofonu, gdzie zaparkować…" value={f.note} onChange={(e) => set('note', e.target.value)} error={err('note')} />

      <Button variant="accent" block type="submit" disabled={busy}>
        {busy ? 'Zapisuję…' : 'Załóż zlecenie'}
      </Button>
    </form>
  )
}
