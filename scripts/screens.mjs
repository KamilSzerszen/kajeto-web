// Seeds dev-owner with realistic data and takes the 4 screenshots for docs/screens/.
// Needs the backend stack and `npm run dev` running; use on a fresh stack (docker compose down -v).
import { chromium } from '@playwright/test'

const KC = 'http://localhost:8180/realms/kajeto/protocol/openid-connect/token'
const API = 'http://localhost:8080/api/v1'
const tokenRes = await fetch(KC, {
  method: 'POST',
  headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  body: 'grant_type=password&client_id=kajeto-app&username=dev-owner&password=dev-only-password',
})
const token = (await tokenRes.json()).access_token
const post = async (path, body) => {
  const r = await fetch(API + path, { method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
  if (!r.ok) throw new Error(`${path} ${r.status} ${await r.text()}`)
  return r.json()
}
const day = (n) => { const d = new Date(Date.now() + n * 864e5); return d.toISOString().slice(0, 10) }

// start from an empty account (e.g. after e2e runs): delete what dev-owner has
const authed = { Authorization: `Bearer ${token}` }
for (const kind of ['jobs', 'clients']) {
  const page = await (await fetch(`${API}/${kind}?size=100`, { headers: authed })).json()
  for (const x of page.content) await fetch(`${API}/${kind}/${x.id}`, { method: 'DELETE', headers: authed })
}
const items = await (await fetch(`${API}/shopping-items?size=100`, { headers: authed })).json()
for (const x of items.content) await fetch(`${API}/shopping-items/${x.id}`, { method: 'DELETE', headers: authed })

const clients = {}
for (const [k, name, phone, address] of [
  ['kow', 'Jan Kowalski', '600 123 456', 'ul. Słoneczna 12, Rzeszów'],
  ['now', 'Anna Nowak', '601 222 333', 'ul. Lwowska 45/3, Rzeszów'],
  ['wis', 'Piotr Wiśniewski', '602 333 444', 'os. Kmity 8, Rzeszów'],
  ['zie', 'Maria Zielińska', '603 444 555', 'ul. Podwisłocze 7, Rzeszów'],
  ['lew', 'Tomasz Lewandowski', '604 555 666', 'ul. Cicha 3, Tyczyn'],
]) clients[k] = (await post('/clients', { name, phone, address })).id

const job = async (c, title, price, deposit, start, end) => (await post('/jobs', { clientId: clients[c], title, agreedPrice: price, deposit, plannedStart: day(start), plannedEnd: day(end) }))
const status = async (j, st) => post(`/jobs/${j.id}/status`, { status: st, version: j.version })
const kow = await job('kow', 'Remont łazienki', 6500, 2000, -4, 6)
await status(kow, 'IN_PROGRESS')
await post(`/jobs/${kow.id}/payments`, { amount: 1500, paidOn: day(-3), note: 'Przelew' })
await post(`/jobs/${kow.id}/payments`, { amount: 1000, paidOn: day(-1), note: 'Gotówka' })
const now = await job('now', 'Wymiana grzejników', 4800, 1500, -1, 3)
await status(now, 'IN_PROGRESS')
await job('wis', 'Malowanie mieszkania', 9200, 2000, 5, 14)
await job('zie', 'Kuchnia: zabudowa i płytki', 14000, 3000, 12, 30)
const lew = await job('lew', 'Montaż drzwi wewnętrznych', 3200, 0, -20, -15)
await post(`/jobs/${lew.id}/payments`, { amount: 3200, paidOn: day(-14) })
await status(await status(lew, 'IN_PROGRESS'), 'DONE')

for (const [name, quantity, unit, store, j] of [
  ['Klej elastyczny C2TE', 3, 'worki', 'Castorama', kow],
  ['Silikon sanitarny antracyt', 2, 'szt.', 'Castorama', kow],
  ['Fuga antracyt 5 kg', 1, 'szt.', 'Castorama', kow],
  ['Kolano 20 mm', 6, 'szt.', 'Leroy Merlin', now],
  ['Taśma teflonowa', 2, 'szt.', 'Leroy Merlin', now],
  ['Zawory termostatyczne', 4, 'szt.', 'Hurtownia Instal', now],
  ['Taśma malarska', 5, 'szt.', 'Obi', undefined],
]) await post('/shopping-items', { name, quantity, unit, store, jobId: j?.id })

const browser = await chromium.launch()
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, locale: 'pl-PL' })
const page = await ctx.newPage()
await page.goto('http://localhost:5173/')
await page.locator('#username').fill('dev-owner')
await page.locator('#password').fill('dev-only-password')
await page.locator('#kc-login').click()
await page.getByRole('heading', { name: 'Zlecenia' }).waitFor()
await page.getByTestId('job-card').first().waitFor()
await page.waitForTimeout(500)
await page.screenshot({ path: 'docs/screens/1-start.png' })

await page.getByRole('link', { name: '+ Nowe' }).click()
await page.getByRole('button', { name: '+ Nowy klient' }).click()
await page.getByLabel('Nazwisko lub nazwa firmy *').fill('Ewa Kamińska')
await page.getByLabel('Telefon *').fill('605 666 777')
await page.getByLabel('Adres klienta').fill('ul. Reja 21, Rzeszów')
await page.getByLabel('Co robimy? *').fill('Wymiana instalacji elektrycznej')
await page.getByLabel('Start').fill(day(7))
await page.getByLabel('Koniec').fill(day(12))
await page.getByLabel('Cena dla klienta').fill('8 500 zł')
await page.getByLabel('Zaliczka').fill('2 500 zł')
await page.evaluate(() => document.querySelector('.screen').scrollTo(0, 0))
await page.screenshot({ path: 'docs/screens/2-nowe-zlecenie.png' })

await page.goto('http://localhost:5173/')
await page.getByTestId('job-card').filter({ hasText: 'Remont łazienki' }).click()
await page.getByTestId('payment').first().waitFor()
await page.getByTestId('job-title').waitFor()
await page.waitForTimeout(400)
await page.screenshot({ path: 'docs/screens/3-zlecenie.png' })

await page.getByRole('link', { name: 'Zakupy' }).click()
await page.getByTestId('shopping-item').first().waitFor()
await page.waitForTimeout(400)
await page.screenshot({ path: 'docs/screens/4-zakupy.png' })
await browser.close()
console.log('done')
