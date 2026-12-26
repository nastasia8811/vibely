import { expect, test } from '@playwright/test'
import type { Browser } from '@playwright/test'

async function logIn(browser: Browser, username: string) {
  const context = await browser.newContext()
  const page = await context.newPage()

  await page.goto('/login')
  await page.getByLabel('Username or email').fill(username)
  await page.getByLabel('Password', { exact: true }).fill(process.env.SEED_PASSWORD ?? '')
  await page.getByRole('button', { name: 'Log in' }).click()
  await expect(page.getByRole('heading', { name: 'Feed' })).toBeVisible()
  return page
}

test('sends a guest to the login page', async ({ page }) => {
  await page.goto('/favorites')
  await expect(page).toHaveURL('/login')
})

test('shows a new post to a follower without a reload', async ({ browser }) => {
  const text = `Live post ${Date.now()}`
  const [maksym, olena] = await Promise.all([logIn(browser, 'maksym'), logIn(browser, 'olena')])
  await expect(olena.getByRole('article').first()).toBeVisible()

  await maksym.getByLabel('New post').fill(text)
  await maksym.getByRole('button', { name: 'Post', exact: true }).click()

  await expect(olena.getByRole('article').first()).toContainText(text)
})

test('delivers a message without a reload', async ({ browser }) => {
  const text = `Live message ${Date.now()}`
  const [maksym, olena] = await Promise.all([logIn(browser, 'maksym'), logIn(browser, 'olena')])
  await olena.goto('/messages/maksym')
  await expect(olena.getByLabel('Message', { exact: true })).toBeVisible()

  await maksym.goto('/messages/olena')
  await maksym.getByLabel('Message', { exact: true }).fill(text)
  await maksym.getByRole('button', { name: 'Send' }).click()

  await expect(olena.getByText(text)).toBeVisible()
})
