import { parseAmount } from '../../lib/money'
import { normalizePhone } from '../../lib/phone'

export interface NewJobForm {
  clientId: string
  newClient: boolean
  client: { name: string; phone: string; email: string; address: string }
  title: string
  address: string
  plannedStart: string
  plannedEnd: string
  agreedPrice: string
  deposit: string
  note: string
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** Client-side checks that mirror the backend rules. Keys: job fields as in the API, `client.*` for a new client. */
export function validateNewJob(f: NewJobForm): Record<string, string> {
  const e: Record<string, string> = {}
  if (f.newClient) {
    if (!f.client.name.trim()) e['client.name'] = 'Wpisz nazwisko lub nazwę klienta'
    if (!normalizePhone(f.client.phone)) e['client.phone'] = 'Podaj polski numer telefonu (9 cyfr)'
    if (f.client.email.trim() && !EMAIL.test(f.client.email.trim())) e['client.email'] = 'Niepoprawny adres e-mail'
  } else if (!f.clientId) {
    e.clientId = 'Wybierz klienta albo dodaj nowego'
  }
  if (!f.title.trim()) e.title = 'Wpisz, co robimy'
  if (f.plannedStart && f.plannedEnd && f.plannedStart > f.plannedEnd) e.plannedEnd = 'Koniec nie może być przed początkiem'
  const price = parseAmount(f.agreedPrice)
  const deposit = parseAmount(f.deposit)
  if (Number.isNaN(price)) e.agreedPrice = 'Podaj kwotę, np. 6 500'
  if (Number.isNaN(deposit)) e.deposit = 'Podaj kwotę, np. 2 000'
  if (!e.agreedPrice && !e.deposit && (deposit ?? 0) > (price ?? 0)) e.deposit = 'Zaliczka nie może być większa niż cena'
  return e
}
