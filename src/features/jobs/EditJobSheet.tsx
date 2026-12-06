import { useState } from 'react'
import { plMessage, problemToFieldErrors } from '../../api/errors'
import { useUpdateJob } from '../../api/hooks'
import type { Job } from '../../api/types'
import { parseAmount } from '../../lib/money'
import { Button, Field, Sheet, ui } from '../../ui/kit'

export function EditJobSheet({ job, onClose }: { job: Job; onClose: () => void }) {
  const update = useUpdateJob(job.id)
  const [f, setF] = useState({
    title: job.title, address: job.address ?? '', plannedStart: job.plannedStart ?? '', plannedEnd: job.plannedEnd ?? '',
    agreedPrice: job.agreedPrice ? String(job.agreedPrice).replace('.', ',') : '', deposit: job.deposit ? String(job.deposit).replace('.', ',') : '',
    note: job.note ?? '',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const set = (k: keyof typeof f, v: string) => setF((p) => ({ ...p, [k]: v }))
  const err = (k: string) => (errors[k] ? plMessage(errors[k]) : undefined)

  async function save(e: React.FormEvent) {
    e.preventDefault()
    const local: Record<string, string> = {}
    const price = parseAmount(f.agreedPrice)
    const deposit = parseAmount(f.deposit)
    if (!f.title.trim()) local.title = 'Wpisz, co robimy'
    if (Number.isNaN(price)) local.agreedPrice = 'Podaj kwotę, np. 6 500'
    if (Number.isNaN(deposit)) local.deposit = 'Podaj kwotę, np. 2 000'
    if (!local.agreedPrice && !local.deposit && (deposit ?? 0) > (price ?? 0)) local.deposit = 'Zaliczka nie może być większa niż cena'
    if (f.plannedStart && f.plannedEnd && f.plannedStart > f.plannedEnd) local.plannedEnd = 'Koniec nie może być przed początkiem'
    setErrors(local)
    if (Object.keys(local).length) return
    try {
      await update.mutateAsync({
        version: job.version, clientId: job.clientId, title: f.title.trim(), address: f.address.trim() || undefined,
        plannedStart: f.plannedStart || undefined, plannedEnd: f.plannedEnd || undefined,
        agreedPrice: price, deposit, note: f.note.trim() || undefined,
      })
      onClose()
    } catch (ex) {
      const fe = problemToFieldErrors(ex)
      if (Object.keys(fe).length) setErrors(fe)
      else onClose() // 409/404 are handled globally (refetch / back home)
    }
  }

  return (
    <Sheet title="Edytuj zlecenie" onClose={onClose}>
      <form onSubmit={save} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <Field label="Co robimy" value={f.title} onChange={(e) => set('title', e.target.value)} error={err('title')} />
        <Field label="Adres roboty" value={f.address} onChange={(e) => set('address', e.target.value)} error={err('address')} />
        <div className={ui.grid2}>
          <Field label="Start" type="date" value={f.plannedStart} onChange={(e) => set('plannedStart', e.target.value)} error={err('plannedStart')} />
          <Field label="Koniec" type="date" value={f.plannedEnd} onChange={(e) => set('plannedEnd', e.target.value)} error={err('plannedEnd')} />
        </div>
        <div className={ui.grid2}>
          <Field label="Cena dla klienta (zł)" inputMode="decimal" value={f.agreedPrice} onChange={(e) => set('agreedPrice', e.target.value)} error={err('agreedPrice')} />
          <Field label="Zaliczka (zł)" inputMode="decimal" value={f.deposit} onChange={(e) => set('deposit', e.target.value)} error={err('deposit')} />
        </div>
        <Field textarea label="Notatka" value={f.note} onChange={(e) => set('note', e.target.value)} error={err('note')} />
        <div className={ui.grid2}>
          <Button onClick={onClose}>Anuluj</Button>
          <Button variant="primary" type="submit" disabled={update.isPending}>
            Zapisz
          </Button>
        </div>
      </form>
    </Sheet>
  )
}
