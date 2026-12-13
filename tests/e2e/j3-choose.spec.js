// J3 Choose for the occasion and the audience: find a fitting kalaam by occasion, by subject, or by a remembered line.
import { test, expect } from '@playwright/test'
import { open } from './helpers.js'

test('choose a kalaam for an occasion from home', async ({ page }) => {
  await open(page)
  const occasion = page.locator('h2:has-text("For an occasion") + .chips a').first()
  const name = (await occasion.textContent()).replace(/\d+ kalaam$/, '').trim()
  await occasion.click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(name)
  await expect(page.getByText(/Draft theme/)).toBeVisible() // themes are labelled as drafts
  const first = page.locator('a.row').first()
  const title = (await first.locator('.t').evaluate(el => el.firstChild.textContent)).trim()
  await first.click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(title)
})

test('find a kalaam by a remembered word, with loose spelling', async ({ page }) => {
  await open(page, 'search')
  const box = page.getByRole('searchbox', { name: 'Search' })
  await box.fill('kabr') // spelled loosely; should find qabr
  await expect(page.getByRole('heading', { name: /^Couplets/ })).toBeVisible()
  await expect(page.locator('article.sher').first()).toBeVisible()
  // The theme filter row was cut; only the poet filter remains
  await expect(page.getByRole('button', { name: 'All themes' })).toHaveCount(0)
  await page.getByRole('button', { name: 'Hasan Raza' }).click()
  await expect(page.getByRole('button', { name: 'Hasan Raza' })).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('article.sher .from').first()).toContainText('Hasan')
  await page.locator('article.sher .from a').first().click()
  await expect(page).toHaveURL(/#k-hr-\d+-s\d+$/)
})

test('a mistyped link shows a page with ways on', async ({ page }) => {
  await open(page, 'nonsense')
  await expect(page).toHaveTitle('Not found · Kalam-e-Raza')
  await expect(page.getByRole('link', { name: 'Home' }).last()).toBeVisible()
})

test('Back on a page opened from a shared link goes up, not off the site', async ({ page }) => {
  await open(page, 'k-1-1') // a fresh load, as when a link is opened from a chat
  const back = page.locator('.back:visible') // in the top bar on phones, at the top of the page on desktop
  await expect(back).toHaveText('Ala Hazrat') // labelled with where it goes
  await back.click()
  await expect(page).toHaveURL(/#poet-hb$/)
})
