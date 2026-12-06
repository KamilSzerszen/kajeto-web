import { useState } from 'react'
import { useAddShoppingItem, useJobs, useSetBought, useShopping } from '../../api/hooks'
import { Button, Spinner, ui } from '../../ui/kit'

export function ShoppingPage() {
  const [store, setStore] = useState('')
  const [name, setName] = useState('')
  const [newStore, setNewStore] = useState('')
  const [jobId, setJobId] = useState('')
  const all = useShopping('')
  const list = useShopping(store)
  const jobs = useJobs('')
  const add = useAddShoppingItem()
  const bought = useSetBought()

  const stores = [...new Set((all.data?.content ?? []).map((i) => i.store?.trim()).filter((s): s is string => !!s))].sort((a, b) => a.localeCompare(b, 'pl'))
  const jobName = (id?: string) => {
    const j = jobs.data?.content.find((x) => x.id === id)
    return j ? `${j.clientName}, ${j.title}` : undefined
  }
  const activeJobs = (jobs.data?.content ?? []).filter((j) => j.status === 'PLANNED' || j.status === 'IN_PROGRESS')
  const items = list.data?.content ?? []

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) return
    add.mutate(
      { name: name.trim(), store: newStore.trim() || undefined, jobId: jobId || undefined },
      { onSuccess: () => setName('') }, // the store and job stay: you usually add several things in a row
    )
  }

  return (
    <div className="screen">
      <h1 className={ui.title}>Zakupy</h1>

      <form className={ui.card} onSubmit={submit} aria-label="Dopisz do listy">
        <input className={ui.input} placeholder="Co kupić? np. kolano 20 mm" aria-label="Co kupić" value={name} onChange={(e) => setName(e.target.value)} />
        <div className={ui.grid2}>
          <select className={ui.input} aria-label="Dla zlecenia" value={jobId} onChange={(e) => setJobId(e.target.value)}>
            <option value="">Bez zlecenia</option>
            {activeJobs.map((j) => (
              <option key={j.id} value={j.id}>{j.clientName}, {j.title}</option>
            ))}
          </select>
          <>
            <input className={ui.input} list="stores" placeholder="Sklep" aria-label="Sklep" value={newStore} onChange={(e) => setNewStore(e.target.value)} />
            <datalist id="stores">{stores.map((s) => <option key={s} value={s} />)}</datalist>
          </>
        </div>
        <Button variant="primary" type="submit" disabled={!name.trim() || add.isPending}>+ Dopisz do listy</Button>
      </form>

      {stores.length > 0 && (
        <div className={ui.row} style={{ flexWrap: 'wrap' }} role="group" aria-label="Sklep">
          <button className={`${ui.chip} ${store === '' ? ui.chipWarn : ''}`} aria-pressed={store === ''} onClick={() => setStore('')} style={{ minHeight: 40, border: 'none' }}>Wszystkie</button>
          {stores.map((s) => (
            <button key={s} className={`${ui.chip} ${store.toLowerCase() === s.toLowerCase() ? ui.chipWarn : ''}`} aria-pressed={store.toLowerCase() === s.toLowerCase()} onClick={() => setStore(s)} style={{ minHeight: 40, border: 'none' }}>{s}</button>
          ))}
        </div>
      )}

      {list.isLoading && <Spinner />}
      {list.data && items.length === 0 && <p className={ui.muted}>{store ? 'Nic do kupienia w tym sklepie.' : 'Lista jest pusta. Dopisz pierwszą pozycję.'}</p>}
      {items.map((i) => (
        <div key={i.id} className={`${ui.card} ${ui.row}`} style={{ flexDirection: 'row' }} data-testid="shopping-item">
          <button className={ui.check} aria-label={`Kupione: ${i.name}`} onClick={() => bought.mutate({ id: i.id, bought: true, version: i.version })} />
          <div className={ui.grow}>
            <div style={{ fontWeight: 600 }}>{i.name}{i.quantity ? ` · ${i.quantity}${i.unit ? ` ${i.unit}` : ''}` : ''}</div>
            <span className={ui.muted}>{[i.store, jobName(i.jobId)].filter(Boolean).join(' · ')}</span>
          </div>
        </div>
      ))}
    </div>
  )
}
