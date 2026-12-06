import { useState } from 'react'
import { plMessage, problemToFieldErrors } from '../../api/errors'
import { useAddPayment, useUpdatePayment } from '../../api/hooks'
import type { Payment, PaymentKind } from '../../api/types'
import { todayISO } from '../../lib/dates'
import { parseAmount } from '../../lib/money'
import { Button, Field, Sheet, ui } from '../../ui/kit'

export function PaymentSheet({ jobId, payment, onClose }: { jobId: string; payment?: Payment; onClose: () => void }) {
  const add = useAddPayment(jobId)
  const update = useUpdatePayment()
  const [amount, setAmount] = useState(payment ? String(payment.amount).replace('.', ',') : '')
  const [paidOn, setPaidOn] = useState(payment?.paidOn ?? todayISO())
  const [kind, setKind] = useState<PaymentKind>(payment?.kind ?? 'PAYMENT')
  const [note, setNote] = useState(payment?.note ?? '')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const err = (k: string) => (errors[k] ? plMessage(errors[k]) : undefined)

  async function save(e: React.FormEvent) {
    e.preventDefault()
    const value = parseAmount(amount)
    const local: Record<string, string> = {}
    if (value === undefined || Number.isNaN(value) || value <= 0) local.amount = 'Wpisz kwotę większą od zera'
    if (paidOn > todayISO()) local.paidOn = 'Data nie może być z przyszłości'
    setErrors(local)
    if (Object.keys(local).length) return
    try {
      const body = { amount: value!, paidOn, kind, note: note.trim() || undefined }
      if (payment) await update.mutateAsync({ id: payment.id, version: payment.version, ...body })
      else await add.mutateAsync(body)
      onClose()
    } catch (ex) {
      const fe = problemToFieldErrors(ex)
      if (Object.keys(fe).length) setErrors(fe)
      else onClose()
    }
  }

  return (
    <Sheet title={payment ? 'Edytuj wpłatę' : 'Nowa wpłata'} onClose={onClose}>
      <form onSubmit={save} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <Field label="Kwota (zł)" inputMode="decimal" autoFocus placeholder="np. 1 000" value={amount} onChange={(e) => setAmount(e.target.value)} error={err('amount')} />
        <Field label="Data wpłaty" type="date" max={todayISO()} value={paidOn} onChange={(e) => setPaidOn(e.target.value)} error={err('paidOn')} />
        <div className={ui.grid2} role="group" aria-label="Rodzaj wpłaty">
          <Button variant={kind === 'PAYMENT' ? 'primary' : undefined} aria-pressed={kind === 'PAYMENT'} onClick={() => setKind('PAYMENT')}>
            Wpłata
          </Button>
          <Button variant={kind === 'ADVANCE' ? 'primary' : undefined} aria-pressed={kind === 'ADVANCE'} onClick={() => setKind('ADVANCE')}>
            Zaliczka
          </Button>
        </div>
        <Field label="Notatka" placeholder="np. przelew" value={note} onChange={(e) => setNote(e.target.value)} error={err('note')} />
        <Button variant="accent" block type="submit" disabled={add.isPending || update.isPending}>
          Zapisz wpłatę
        </Button>
      </form>
    </Sheet>
  )
}
