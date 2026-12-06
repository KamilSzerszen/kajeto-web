import { expect, test } from '@playwright/test'
import { login } from './login'

test('owner: client + job, two payments, shopping tick; a second owner sees none of it', async ({ browser }) => {
  const stamp = Date.now().toString().slice(-6)
  const clientName = `Kowalski ${stamp}`

  // --- dev-owner ---
  const ctx1 = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'pl-PL' })
  const page = await ctx1.newPage()
  await login(page, 'dev-owner')

  await page.getByRole('link', { name: '+ Nowe' }).click()
  await page.getByRole('button', { name: '+ Nowy klient' }).click()
  await page.getByLabel('Nazwisko lub nazwa firmy *').fill(clientName)
  await page.getByLabel('Telefon *').fill('600 123 456')
  await page.getByLabel('Co robimy? *').fill('Remont łazienki')
  await page.getByLabel('Cena dla klienta').fill('6000')
  await page.getByLabel('Zaliczka').fill('2000')
  await page.getByRole('button', { name: 'Załóż zlecenie' }).click()

  await expect(page.getByTestId('job-title')).toHaveText('Remont łazienki')
  await expect(page.getByTestId('to-pay-amount')).toHaveText('4 000 zł')
  const jobUrl = page.url()

  for (const [amount, expected] of [['1000', '3 000 zł'], ['500,50', '2 499,50 zł']]) {
    await page.getByRole('button', { name: '+ Dodaj wpłatę' }).click()
    await page.getByLabel('Kwota (zł)').fill(amount)
    await page.getByRole('button', { name: 'Zapisz wpłatę' }).click()
    await expect(page.getByTestId('to-pay-amount')).toHaveText(expected)
  }
  await expect(page.getByTestId('payment')).toHaveCount(2)

  await page.getByLabel('Nowa pozycja zakupów').fill('Klej elastyczny C2TE')
  await page.getByRole('button', { name: 'Dopisz', exact: true }).click()
  await expect(page.getByLabel('Kupione: Klej elastyczny C2TE')).toBeVisible()
  await page.getByRole('link', { name: 'Zakupy' }).click()
  const item = page.getByTestId('shopping-item').filter({ hasText: 'Klej elastyczny C2TE' })
  await expect(item).toBeVisible()
  await item.getByRole('button', { name: /Kupione/ }).click()
  await expect(item).toHaveCount(0)

  await page.getByRole('link', { name: 'Zlecenia' }).click()
  await expect(page.getByTestId('job-card').filter({ hasText: clientName })).toContainText('Do zapłaty 2 499,50 zł')

  // --- dev-owner-2: a separate browser context, so no shared session ---
  const ctx2 = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'pl-PL' })
  const other = await ctx2.newPage()
  await login(other, 'dev-owner-2')
  await expect(other.getByText(clientName)).toHaveCount(0)
  await other.goto(jobUrl)
  await expect(other.getByRole('status')).toHaveText('Nie znaleziono')
  await expect(other).toHaveURL('/')

  await ctx1.close()
  await ctx2.close()
})
