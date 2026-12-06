import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useAddShoppingItem, useChangeStatus, useDeleteJob, useDeletePayment, useJob, useJobShopping, usePayments, useSetBought } from '../../api/hooks'
import type { Payment } from '../../api/types'
import { formatDay } from '../../lib/dates'
import { formatPLN } from '../../lib/money'
import { PaymentSheet } from '../payments/PaymentSheet'
import { Button, Chip, Confirm, Spinner, ui } from '../../ui/kit'
import { EditJobSheet } from './EditJobSheet'
import { STATUS_LABEL, TRANSITIONS } from './statuses'

export function JobPage() {
  const { id = '' } = useParams()
  const nav = useNavigate()
  const job = useJob(id)
  const payments = usePayments(id)
  const items = useJobShopping(id)
  const changeStatus = useChangeStatus(id)
  const del = useDeleteJob(id)
  const delPayment = useDeletePayment()
  const setBought = useSetBought()
  const addItem = useAddShoppingItem()
  const [edit, setEdit] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [paymentSheet, setPaymentSheet] = useState<Payment | 'new' | null>(null)
  const [payToDelete, setPayToDelete] = useState<Payment | null>(null)
  const [newItem, setNewItem] = useState('')

  if (job.isLoading) return <div className="screen"><Spinner /></div>
  const j = job.data
  if (!j) return <div className="screen"><p className={ui.muted}>Nie znaleziono zlecenia.</p></div>
  const dates = [j.plannedStart, j.plannedEnd].filter(Boolean).map(formatDay).join(' – ')
  const open = (items.data ?? []).filter((i) => !i.bought)

  return (
    <div className="screen">
      <div className={ui.row}>
        <button className={ui.icon} aria-label="Wróć" onClick={() => nav('/')}>←</button>
        <div className={ui.grow}>
          <span className={ui.muted}>{j.clientName}</span>
          <h1 className={ui.title} style={{ fontSize: 24 }} data-testid="job-title">{j.title}</h1>
        </div>
        <button className={ui.icon} aria-label="Edytuj zlecenie" onClick={() => setEdit(true)}>✎</button>
      </div>

      <div className={ui.row} style={{ flexWrap: 'wrap' }}>
        <Chip tone={j.status === 'DONE' ? 'ok' : j.status === 'IN_PROGRESS' ? 'warn' : undefined}>{STATUS_LABEL[j.status]}</Chip>
        {dates && <span className={ui.muted}>{dates}</span>}
      </div>
      {j.address && <span className={ui.muted}>{j.address}</span>}
      {j.note && <div className={ui.card}>{j.note}</div>}

      <div className={ui.card} style={{ borderColor: j.toPay > 0 ? 'var(--accent)' : 'var(--line)', borderWidth: 1.5 }} data-testid="to-pay">
        <span className={ui.muted}>Do zapłaty</span>
        <span className={ui.big} data-testid="to-pay-amount">{formatPLN(j.toPay)}</span>
        <span className={ui.muted}>z {formatPLN(j.agreedPrice)} · wpłacono {formatPLN(j.paidTotal)}{j.deposit > 0 ? ` (w tym zaliczka ${formatPLN(j.deposit)})` : ''}</span>
        {j.overpaid > 0 && <Chip tone="ok">Nadpłata {formatPLN(j.overpaid)}</Chip>}
      </div>

      <div className={ui.grid2}>
        {TRANSITIONS[j.status].map((t) => (
          <Button key={t.to} variant={t.primary ? 'primary' : undefined} disabled={changeStatus.isPending} onClick={() => changeStatus.mutate({ status: t.to, version: j.version })}>
            {t.label}
          </Button>
        ))}
      </div>

      <div className={`${ui.sec}`}><span>Wpłaty · {payments.data?.length ?? 0}</span></div>
      {(payments.data ?? []).map((p) => (
        <div key={p.id} className={ui.card} data-testid="payment">
          <div className={`${ui.row} ${ui.between}`}>
            <strong>{formatPLN(p.amount)}</strong>
            <span className={ui.muted}>{p.kind === 'ADVANCE' ? 'Zaliczka · ' : ''}{formatDay(p.paidOn)}</span>
          </div>
          {p.note && <span className={ui.muted}>{p.note}</span>}
          <div className={ui.grid2}>
            <Button variant="ghost" onClick={() => setPaymentSheet(p)}>Edytuj</Button>
            <Button variant="ghost" onClick={() => setPayToDelete(p)}>Usuń</Button>
          </div>
        </div>
      ))}
      <Button block onClick={() => setPaymentSheet('new')}>+ Dodaj wpłatę</Button>

      <div className={ui.sec}><span>Zakupy · {open.length}</span></div>
      {open.map((i) => (
        <div key={i.id} className={`${ui.card} ${ui.row}`} style={{ flexDirection: 'row' }}>
          <button className={ui.check} aria-label={`Kupione: ${i.name}`} onClick={() => setBought.mutate({ id: i.id, bought: true, version: i.version })} />
          <div className={ui.grow}>
            <div>{i.name}{i.quantity ? ` · ${i.quantity}${i.unit ? ` ${i.unit}` : ''}` : ''}</div>
            {i.store && <span className={ui.muted}>{i.store}</span>}
          </div>
        </div>
      ))}
      <form className={ui.row} onSubmit={(e) => { e.preventDefault(); if (newItem.trim()) addItem.mutate({ name: newItem.trim(), jobId: id }, { onSuccess: () => setNewItem('') }) }}>
        <input className={ui.input} placeholder="Co kupić do tego zlecenia?" aria-label="Nowa pozycja zakupów" value={newItem} onChange={(e) => setNewItem(e.target.value)} />
        <Button variant="primary" type="submit" disabled={!newItem.trim() || addItem.isPending}>Dopisz</Button>
      </form>

      <Button variant="danger" block onClick={() => setConfirmDelete(true)}>Usuń zlecenie</Button>

      {edit && <EditJobSheet job={j} onClose={() => setEdit(false)} />}
      {paymentSheet && <PaymentSheet jobId={id} payment={paymentSheet === 'new' ? undefined : paymentSheet} onClose={() => setPaymentSheet(null)} />}
      {payToDelete && (
        <Confirm title="Usunąć wpłatę?" text={`${formatPLN(payToDelete.amount)} z ${formatDay(payToDelete.paidOn)} zniknie z rozliczenia.`} confirmLabel="Usuń wpłatę"
          onCancel={() => setPayToDelete(null)} onConfirm={() => delPayment.mutate(payToDelete.id, { onSettled: () => setPayToDelete(null) })} />
      )}
      {confirmDelete && (
        <Confirm title="Usunąć zlecenie?" text="Razem ze zleceniem znikną jego wpłaty i pozycje zakupów. Tego nie da się cofnąć." confirmLabel="Usuń zlecenie"
          onCancel={() => setConfirmDelete(false)} onConfirm={() => del.mutate(undefined, { onSuccess: () => nav('/', { replace: true }), onSettled: () => setConfirmDelete(false) })} />
      )}
    </div>
  )
}
