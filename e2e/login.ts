import type { Page } from '@playwright/test'

export const PASSWORD = 'dev-only-password'

/** Opens the app, signs in at Keycloak and waits for the start screen. */
export async function login(page: Page, username: string) {
  await page.goto('/')
  await page.locator('#username').fill(username)
  await page.locator('#password').fill(PASSWORD)
  await page.locator('#kc-login').click()
  await page.getByRole('heading', { name: 'Zlecenia' }).waitFor()
}
